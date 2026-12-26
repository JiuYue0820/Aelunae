const { randomUUID } = require('node:crypto');
const reasoning = require('../reasoning');
const modelModes = require('../model-modes');
const formats = require('../provider-formats');
const { mergeUsage } = require('./model-usage');
const { streamProtocol } = require('./llm-protocols');
const { providerIdentity } = require('./model-pricing');
const { estimateTokens, contextHeadroom, contextRequestTooLarge } = require('./token-estimate');
const DEFAULT_CONTEXT_WINDOW = 32768;
const MAX_CONTEXT_WINDOW = 2000000;
function positiveTokenCount(value) {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value.trim()))) return undefined;
  const count = Number(value);
  return Number.isSafeInteger(count) && count > 0 ? count : undefined;
}
function modelTokenLimits(contextWindow, maxInputTokens, maxOutputTokens) {
  const context = positiveTokenCount(contextWindow), input = positiveTokenCount(maxInputTokens), output = positiveTokenCount(maxOutputTokens);
  return {
    ...(context && { contextWindow: context }),
    ...(input && { maxInputTokens: input }),
    ...(output && { maxOutputTokens: output }),
  };
}
function normalizeProvider(input = {}) {
  input = require('../model-capabilities').applyCapabilities(input);
  if (input.apiFormat && !formats.some(format => format.id === input.apiFormat)) throw new Error('暂不支持此 LLM 接口格式');
  const configuredContext = Number(input.contextWindow);
  const contextWindow = Math.max(1024, Math.min(MAX_CONTEXT_WINDOW, Number.isFinite(configuredContext) && configuredContext ? Math.floor(configuredContext) : DEFAULT_CONTEXT_WINDOW));
  const maxInputTokens = positiveTokenCount(input.maxInputTokens);
  if (input.maxInputTokens != null && input.maxInputTokens !== '' && !maxInputTokens) throw new Error('最大输入 Token 必须为正整数');
  if (maxInputTokens > contextWindow) throw new Error('最大输入 Token 不能超过上下文上限');
  const p = {
    id: String(input.id || randomUUID()), kind: ['demo', 'ollama', 'local-file'].includes(input.kind) ? input.kind : 'openai',
    ...(input.groupId ? { groupId: String(input.groupId) } : {}),
    apiFormat: ['ollama', 'local-file', 'demo'].includes(input.kind) ? 'openai-chat-completions' : input.apiFormat || 'openai-chat-completions',
    name: String(input.name || '').trim(), baseUrl: String(input.baseUrl || '').trim().replace(/\/+$/, ''),
    modelId: String(input.modelId || '').trim(), displayName: String(input.displayName || '').trim(),
    contextWindow,
    ...(input.maxOutputTokens ? { maxOutputTokens: Number(input.maxOutputTokens) } : {}),
    ...(maxInputTokens && { maxInputTokens }),
    ...(input.limitsMode ? { limitsMode: input.limitsMode } : {}),
    ...reasoning.normalize(input),
    vision: Boolean(input.vision),
    localModelPath: String(input.localModelPath || '').trim(),
    localExecutable: String(input.localExecutable || 'llama-server').trim(),
  };
  p.thinkingAlphaEnabled = input.thinkingAlphaEnabled === true && modelModes.supportsAlpha(p);
  if (p.kind === 'ollama' && !p.baseUrl) p.baseUrl = 'http://127.0.0.1:11434/v1';
  if (p.kind === 'local-file' && !p.baseUrl) p.baseUrl = 'http://127.0.0.1:8080/v1';
  if (p.kind !== 'demo') endpoint(p, 'models');
  return p;
}
function endpoint(provider, route) {
  let url;
  try { url = new URL(provider.baseUrl.replace(/\/+$/, '')); } catch { throw new Error('请填写有效的 Base URL，例如 https://api.openai.com/v1'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error('Base URL 仅支持不含凭据或查询参数的 HTTP / HTTPS 地址');
  return new URL(url.href.replace(/\/+$/, '') + '/' + route);
}
const progressByBody = new WeakMap();
function watchProgress(response, touch, stop, idle, signal, streaming) {
  if (!response.body) { stop(); return response; }
  const events = streaming && !response.headers.get('content-type')?.includes('application/json');
  const reader = response.body.getReader();
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    stop(); reader.releaseLock();
  };
  const body = new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (released) return;
        signal?.throwIfAborted(); idle.throwIfAborted();
        if (done) { release(); controller.close(); return; }
        if (!events) touch();
        controller.enqueue(value);
      } catch (error) {
        if (released) return;
        release();
        const interrupted = streaming ? Object.assign(new Error('模型响应传输中断，已保留收到的内容。', { cause: error }), { code: 'PROVIDER_STREAM_INCOMPLETE' }) : error;
        controller.error(signal?.reason ?? idle.reason ?? interrupted);
      }
    },
    cancel(reason) {
      if (released) return;
      const closing = reader.cancel(reason);
      release();
      return closing;
    },
  });
  const wrapped = new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
  if (events) progressByBody.set(wrapped.body, () => { if (!released) touch(); });
  return wrapped;
}
async function request(provider, route, { streaming = false, onResponse, retryLimit, ...options } = {}) {
  const runtime = require('../runtime-settings').normalize(provider.runtime);
  const auth = provider.apiFormat === 'anthropic-messages' ? { 'anthropic-version': '2023-06-01', ...(provider.apiKey ? { 'x-api-key': provider.apiKey } : {}) }
    : provider.apiFormat === 'gemini' ? (provider.apiKey ? { 'x-goog-api-key': provider.apiKey } : {})
    : (provider.apiKey ? { Authorization: `Bearer ${provider.apiKey}` } : {});
  const state = provider.retryState || { used: 0, settings: runtime };
  for (let attempt = 0; ; attempt++) {
    options.signal?.throwIfAborted();
    // Request governance runs outside the transport catch/retry path, so a
    // budget refusal cannot itself be retried as a connection failure.
    provider.onAttempt?.({ attempt });
    let error, retryAfter = 0;
    const idle = new AbortController();
    const idleError = streaming
      ? Object.assign(new Error('模型长时间没有返回新内容，已停止本次请求。'), { code: 'PROVIDER_STREAM_IDLE' })
      : new DOMException('Model request made no progress within the request deadline', 'TimeoutError');
    let timer;
    const stop = () => clearTimeout(timer);
    const touch = () => { stop(); timer = setTimeout(() => idle.abort(idleError), runtime.requestTimeoutMs); timer.unref?.(); };
    touch();
    try {
      const response = await fetch(endpoint(provider, route), {
        ...options, redirect: 'error',
        headers: { 'Content-Type': 'application/json', ...auth, ...options.headers },
        signal: options.signal ? AbortSignal.any([options.signal, idle.signal]) : idle.signal,
      });
      if (response.ok) { onResponse?.(); touch(); return watchProgress(response, touch, stop, idle.signal, options.signal, streaming); }
      // A 413 (or a provider's equivalent "context too long" rejection) is not a
      // transport failure: it means the request must be compacted before retrying.
      // Keep the provider's own message because it is the only clue about the limit.
      let detail = '';
      if ([400, 413, 422].includes(response.status)) {
        try { detail = (await response.text()).slice(0, 600); } catch { /* body optional */ }
      }
      const oversized = response.status === 413 || /context_length_exceeded|maximum context length|context window (?:is )?exceeded|prompt is too long|input tokens? exceed|too many input tokens|上下文长度超出/i.test(detail);
      if (response.status !== 413) detail = ''; // Non-size errors can echo private input.
      error = Object.assign(new Error(`模型服务返回 HTTP ${response.status}${response.status === 401 ? '，请检查 API Key' : response.status === 404 ? '，请检查 Base URL 和模型 ID' : ''}${detail ? '：' + detail : ''}`), { status: response.status, code: oversized ? 'PROVIDER_CONTEXT_TOO_LARGE' : 'PROVIDER_HTTP_ERROR', detail, retryable: [408, 429, 500, 502, 503, 504].includes(response.status) });
      const header = response.headers.get('retry-after');
      if (header) retryAfter = /^\d+(?:\.\d+)?$/.test(header) ? Number(header) * 1000 : Math.max(0, Date.parse(header) - Date.now()) || 0;
      await response.body?.cancel().catch(() => {});
      stop();
      options.signal?.throwIfAborted();
    } catch (cause) {
      stop();
      options.signal?.throwIfAborted();
      // Retrying a silent generation repeats the same long wait. HTTP errors
      // and transient connection failures still use configured backoff.
      if (streaming && idle.signal.aborted) throw idleError;
      if (!['TypeError', 'TimeoutError'].includes(cause.name)) throw cause;
      // fetch() reports "fetch failed"; the actionable reason (ENOTFOUND, ECONNREFUSED, TLS) lives on cause.cause.
      const root = cause.cause || cause, reason = cause.name === 'TimeoutError' ? 'timeout' : root.code || root.message || cause.message;
      let host = ''; try { host = endpoint(provider, route).host; } catch { /* validated before fetch */ }
      const detail = [host, reason].filter(Boolean).join(': ');
      error = Object.assign(new Error('模型连接暂时失败：' + detail, { cause }), { retryable: true, code: 'PROVIDER_CONNECTION_ERROR', detail });
    }
    const limit = retryLimit ?? runtime.retries;
    await require('./chat-recovery').waitForRetry(provider, error, options.signal, state, limit, retryAfter);
  }
}
async function testProvider(provider) {
  if (provider.kind === 'demo') return { ok: true, models: [], message: '演示模式已就绪' };
  try {
    const data = await (await request(provider, 'models')).json();
    if (provider.apiFormat === 'gemini') {
      if (!Array.isArray(data.models)) throw new Error('服务没有返回 Gemini 模型列表');
      const models = data.models.filter(model => typeof model?.name === 'string' && (!model.supportedGenerationMethods || model.supportedGenerationMethods.includes('generateContent')));
      const metadata = Object.fromEntries(models.map(model => [model.name.replace(/^models\//, ''),
        // The Models API reports generation limits separately. Use the input limit as the
        // existing conservative context fallback rather than adding both advertised maxima.
        modelTokenLimits(model.inputTokenLimit, model.inputTokenLimit, model.outputTokenLimit)]));
      return { ok: true, models: Object.keys(metadata).sort(), metadata, message: '连接成功' };
    }
    if (!Array.isArray(data.data)) throw new Error('服务没有返回 OpenAI 兼容的模型列表');
    const metadata = Object.fromEntries(data.data.filter(x => typeof x?.id === 'string').map(x => [x.id, {
      ...modelTokenLimits(x.context_window ?? x.context_length ?? x.max_model_len, x.max_input_tokens, x.max_output_tokens),
      vision: Array.isArray(x.modalities) ? x.modalities.includes('image') : undefined,
      reasoningDetected: Object.hasOwn(x, 'reasoning_efforts'),
      reasoningLevels: Array.isArray(x.reasoning_efforts) ? reasoning.options(x.reasoning_efforts) : undefined,
    }]));
    return { ok: true, models: Object.keys(metadata).sort(), metadata, message: '连接成功' };
  } catch (error) { return { ok: false, models: [], message: error.message }; }
}
// The adapter reports model output and terminal events; SSE comments, empty
// deltas and keepalives cannot move the inactivity deadline forward.
async function readStream(body, onEvent, signal) {
  if (!body) return false;
  const reader = typeof body.getReader === 'function' ? body.getReader() : null;
  const iterator = reader ? null : (body[Symbol.asyncIterator]?.() ?? body[Symbol.iterator]());
  const decoder = new TextDecoder(), touch = progressByBody.get(body);
  let buffer = '', data = [], atEof = false, complete = false, graceElapsed = false, graceTimer, pendingRead;
  const end = Symbol('end');
  const consume = line => {
    signal?.throwIfAborted();
    if (line.startsWith('data:')) { data.push(line.slice(5).trimStart()); return; }
    if (line || !data.length) return;
    const packet = data.join('\n').trim(); data = [];
    if (!packet) return;
    let parsed;
    if (packet !== '[DONE]') {
      try { parsed = JSON.parse(packet); } catch (error) {
        if (!atEof) throw error;
        throw Object.assign(new Error('模型响应在数据帧中途结束。', { cause: error }), { code: 'PROVIDER_STREAM_INCOMPLETE' });
      }
    }
    const status = packet === '[DONE]' ? 'complete' : onEvent(parsed);
    signal?.throwIfAborted();
    if (status === 'complete') complete = true;
    else if (status === 'finishing' && !graceTimer) {
      touch?.();
      // Some compatible APIs omit [DONE] or keep the connection alive. Their
      // trailing usage event still has a brief chance to arrive.
      graceTimer = setTimeout(() => { graceElapsed = true; pendingRead?.resolve(end); }, 250);
    } else if (status === 'progress') touch?.();
  };
  const abort = () => pendingRead?.reject(signal.reason);
  signal?.addEventListener('abort', abort, { once: true });
  const read = () => reader ? reader.read() : iterator.next();
  try {
    while (!complete) {
      signal?.throwIfAborted();
      if (graceElapsed) return true;
      // One interruptible read at a time. Repeated races against a shared
      // pending abort promise retain a handler for every completed read.
      const next = await (signal || graceTimer ? new Promise((resolve, reject) => {
        pendingRead = { resolve, reject };
        Promise.resolve(read()).then(resolve, reject);
      }) : read());
      pendingRead = null;
      signal?.throwIfAborted();
      if (next === end) return true;
      if (next.done) break;
      buffer += decoder.decode(next.value, { stream: true });
      let offset = 0, index;
      while (!complete && (index = buffer.indexOf('\n', offset)) >= 0) {
        consume(buffer.slice(offset, index).replace(/\r$/, '')); offset = index + 1;
      }
      if (offset) buffer = buffer.slice(offset);
    }
    if (!complete) {
      atEof = true;
      buffer += decoder.decode();
      if (buffer.trim()) consume(buffer.replace(/\r$/, ''));
      consume('');
    }
    return complete || Boolean(graceTimer);
  } catch (error) {
    signal?.throwIfAborted();
    if (graceTimer && error.code === 'PROVIDER_STREAM_INCOMPLETE') return true;
    throw error;
  } finally {
    pendingRead = null;
    clearTimeout(graceTimer);
    signal?.removeEventListener('abort', abort);
    // Do not wait for a peer (or an iterator blocked inside next()) to close.
    try { Promise.resolve(reader ? reader.cancel(signal?.reason) : iterator.return?.()).catch(() => {}); } catch { /* cleanup is best effort */ }
    reader?.releaseLock();
  }
}
function assertModelResponseAllowed(finishReason) {
  if (['content_filter', 'blocked', 'refusal', 'error', 'aborted', 'insufficient_system_resource'].includes(finishReason))
    throw Object.assign(new Error('The provider blocked or interrupted this response. Completed work is preserved.'), { code: 'MODEL_RESPONSE_BLOCKED' });
}
function validateToolCalls(result) {
  if (result.finishReason === 'length') return result;
  const invalid = (position, reason) => {
    // A blocked response must never become eligible for a correction request.
    assertModelResponseAllowed(result.finishReason);
    throw Object.assign(new Error('模型返回的工具参数不完整，本次工具调用已跳过。'), {
      code: 'MODEL_TOOL_CALL_INVALID', toolIssue: { position, reason },
    });
  };
  if (result.finishReason === 'tool_calls' && !result.toolCalls.length) invalid(1, 'missing call');
  const ids = new Set();
  for (const [index, call] of result.toolCalls.entries()) {
    const position = index + 1;
    if (typeof call.id !== 'string' || !call.id.trim() || ids.has(call.id)) invalid(position, 'missing or duplicate call ID');
    if (typeof call.function?.name !== 'string' || !call.function.name.trim()) invalid(position, 'missing tool name');
    let args;
    try {
      args = JSON.parse(call.function.arguments);
    } catch {
      invalid(position, 'incomplete or invalid JSON');
    }
    if (!args || typeof args !== 'object' || Array.isArray(args)) invalid(position, 'arguments are not a JSON object');
    ids.add(call.id);
  }
  return result;
}
function streamChat(provider, messages, options = {}) {
  return provider.chatController ? provider.chatController.stream(provider, messages, options, streamChatDirect) : streamChatDirect(provider, messages, options);
}
async function streamChatDirect(provider, messages, options) {
  const report = provider.onModelUsage;
  if (!report) return readChat(provider, messages, options);
  // Observe the transport once, not every streaming usage fragment. Requests
  // rejected before a successful HTTP response give us no usage to attribute.
  let accepted = false, completed = false;
  const observation = { usage: null };
  const tracking = {
    onResponse: () => { accepted = true; },
    observe: ({ model, serviceTier, usage }) => {
      if (typeof model === 'string' && model.trim()) observation.model = model;
      if (typeof serviceTier === 'string') observation.serviceTier = serviceTier;
      if (usage && typeof usage === 'object' && !Array.isArray(usage)) observation.usage = mergeUsage(observation.usage, usage);
    },
  };
  try {
    const result = await readChat(provider, messages, options, tracking);
    completed = true;
    return result;
  } finally {
    if (accepted) {
      try { report({ ...observation, completed }); }
      catch (error) { console.warn('Unable to record session model usage:', error.message); }
    }
  }
}
async function readChat(provider, messages, { signal, onToken = () => {}, onUsage = () => {}, onReasoning = () => {}, onToolDelta = () => {}, tools, maxTokens, deepSeekMax = false, retryLimit }, tracking = {}) {
  signal?.throwIfAborted();
  const guard = callback => (...args) => { signal?.throwIfAborted(); const result = callback(...args); signal?.throwIfAborted(); return result; };
  onToken = guard(onToken); onUsage = guard(onUsage); onReasoning = guard(onReasoning); onToolDelta = guard(onToolDelta);
  maxTokens ||= provider.maxOutputTokens;
  const customWindow = provider.limitsMode === 'custom' && positiveTokenCount(provider.contextWindow);
  if (customWindow && positiveTokenCount(maxTokens)) {
    // A catalog completion cap may exceed the locally configured window.
    const available = Math.floor(customWindow - contextHeadroom(customWindow) - estimateTokens(messages) - estimateTokens(tools || []));
    if (available < 1) throw contextRequestTooLarge();
    maxTokens = Math.min(maxTokens, available);
  }
  if (provider.apiFormat && provider.apiFormat !== 'openai-chat-completions') return validateToolCalls(await streamProtocol(provider, messages, { signal, onToken, onUsage, onReasoning, onToolDelta, tools, maxTokens, observe: tracking.observe }, { request: (model, route, init) => request(model, route, { ...init, streaming: true, retryLimit, onResponse: tracking.onResponse }), readStream: (body, callback) => readStream(body, callback, signal) }));
  const alpha = deepSeekMax && modelModes.supportsAlpha(provider);
  const calls = new Map(); let content = '', reasoningContent = '', finishReason;
  const consumeMessage = message => {
    const reasoning = message?.reasoning_content ?? (alpha ? undefined : message?.reasoning);
    let progress = false;
    if (typeof reasoning === 'string' && reasoning) { progress = true; reasoningContent += reasoning; onReasoning(reasoning); }
    if (typeof message?.content === 'string' && message.content) { progress = true; content += message.content; onToken(message.content); }
    for (const [position, delta] of (message?.tool_calls || []).entries()) {
      const index = delta.index ?? position;
      const call = calls.get(index) || { id: '', type: 'function', function: { name: '', arguments: '' } };
      if (!delta.id && !delta.function?.name && !delta.function?.arguments) continue;
      progress = true;
      if (delta.id) call.id = delta.id;
      if (delta.function?.name) call.function.name += delta.function.name;
      if (delta.function?.arguments) call.function.arguments += delta.function.arguments;
      if (call.function.arguments.length > 200000 || calls.size > 32) throw new Error('模型工具调用超过大小限制');
      calls.set(index, call);
      onToolDelta(call);
    }
    return progress;
  };
  const body = { model: provider.modelId, messages, stream: true, stream_options: { include_usage: true } };
  // Request the actual service tier for estimation without changing the project's default.
  if (tracking.observe && providerIdentity(provider).family === 'openai') body.service_tier = 'auto';
  if (maxTokens) body[/^(?:gpt-5|gpt-6|o[134])(?:[.-]|$)/.test(provider.modelId) && new URL(provider.baseUrl).hostname === 'api.openai.com' ? 'max_completion_tokens' : 'max_tokens'] = maxTokens;
  if (tools?.length) { body.tools = tools; body.tool_choice = 'auto'; }
  const effort = alpha ? 'max' : reasoning.normalize(provider).reasoningLevel;
  if (effort) body.reasoning_effort = effort;
  if (reasoning.isDeepSeek(provider)) {
    if (effort) body.thinking = { type: effort === 'none' ? 'disabled' : 'enabled' };
    if (effort === 'none') delete body.reasoning_effort;
    body.messages = messages.map(message => message.role === 'assistant' ? { ...message, reasoning_content: message.reasoning_content || '' } : message);
  }
  const observeUsage = data => tracking.observe?.({ model: data.model, serviceTier: data.service_tier, usage: data.usage });
  const response = await request(provider, 'chat/completions', { method: 'POST', signal, streaming: true, onResponse: tracking.onResponse, retryLimit, body: JSON.stringify(body) });
  if (response.headers.get('content-type')?.includes('application/json')) {
    const data = await response.json();
    observeUsage(data);
    if (data.error) throw new Error('模型服务返回错误');
    if (data.usage) onUsage(data.usage);
    const choice = data.choices?.[0];
    if (alpha) assertModelResponseAllowed(choice?.finish_reason);
    consumeMessage(choice?.message);
    return validateToolCalls({ content, reasoning: reasoningContent, toolCalls: [...calls.values()], finishReason: choice?.finish_reason });
  }
  const done = await readStream(response.body, data => {
    observeUsage(data);
    if (data.error) throw new Error('模型服务在流式响应中返回错误');
    if (data.usage) onUsage(data.usage);
    const choice = data.choices?.[0];
    if (alpha) assertModelResponseAllowed(choice?.finish_reason);
    const progress = consumeMessage(choice?.delta);
    if (choice?.finish_reason) finishReason = choice.finish_reason;
    return finishReason ? data.usage && !tracking.observe ? 'complete' : 'finishing' : progress ? 'progress' : undefined;
  }, signal);
  if (!finishReason && !done) throw Object.assign(new Error('Provider stream ended before a completion marker; partial output is preserved.'), { code: 'PROVIDER_STREAM_INCOMPLETE' });
  return validateToolCalls({ content, reasoning: reasoningContent, toolCalls: [...calls.values()], finishReason });
}
module.exports = { normalizeProvider, endpoint, testProvider, streamChat, readStream, request, assertModelResponseAllowed };
