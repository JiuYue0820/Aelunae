'use strict';

const { supportsAlpha } = require('../model-modes');
const { estimateTokens } = require('./token-estimate');
const { assertModelResponseAllowed } = require('./providers');
const PREFIX = 'We need';
const PROBES = 3;
const PROBE_TOKENS = 48;
const GUIDE = 'Start reasoning_content with the exact words "We need". Think briefly about the current task, build on completed tool results, and answer in the requested language. When calling tools, put plans in reasoning, not in the user-facing answer.';
const EXAMPLE = 'We need to identify the requested outcome, check the available evidence, and take the next concrete step.';
const EXAMPLE_REQUEST = 'Show one brief example of the reasoning style. The actual task follows the example.';
const EXAMPLE_LABEL = 'Reasoning style example only: ';
const RETRY_LABEL = 'Correction for the next reasoning: start exactly with "We need" followed by a space. Example: ';
const TOOL_CUE = 'We need to use the tool result to continue from the last completed step.';
const ALPHA_ROUTING_TOKENS = estimateTokens([
  { role: 'system', content: '\n\n' + GUIDE },
  { role: 'user', content: EXAMPLE_REQUEST },
  { role: 'assistant', content: RETRY_LABEL + EXAMPLE, reasoning_content: EXAMPLE },
  { content: '\n\n' + TOOL_CUE },
]);
const explicitPrefix = /^we need(?![\p{L}\p{N}\p{M}\p{Pc}])/iu;
const incompletePrefix = text => PREFIX.toLowerCase().startsWith(text.trimStart().toLowerCase());
const mismatch = () => Object.assign(new Error('DeepSeek 的思考没有以 We need 开头。'), { code: 'DEEPSEEK_ALPHA_PREFIX' });

function gate(publish) {
  let pending = '', accepted = false;
  const finish = () => {
    if (accepted) return;
    if (!explicitPrefix.test(pending.trimStart())) throw mismatch();
    accepted = true;
    publish(pending);
    pending = '';
  };
  return {
    get accepted() { return accepted; },
    finish,
    feed(delta) {
      if (accepted) return publish(delta);
      pending += delta;
      // An exact partial prefix at the end of a chunk may still become "We needed".
      if (incompletePrefix(pending)) {
        if (pending.length > 64) throw mismatch();
        return;
      }
      finish();
    },
  };
}

function guideReasoning(messages, retrying, isContextMessage) {
  const taskIndex = messages.findLastIndex(message => message.role === 'user' && !isContextMessage?.(message));
  const exchange = messages.findLastIndex((message, index) => index > taskIndex && message.role === 'assistant');
  const guided = messages.slice();
  const first = guided[0];
  if (first?.role === 'system' && typeof first.content === 'string') guided[0] = { ...first, content: first.content + '\n\n' + GUIDE };

  // Lichadai/dsh-we-need-plugin places its example just before the task. Use a
  // small Aelunae example on the wire only, so retries and compaction never accumulate it.
  // Some requests do not retain prior reasoning; keep the example in text too.
  if (exchange >= 0 && guided[exchange].tool_calls?.length) {
    // Keep the provider's original reasoning and the call/result group intact.
    const message = guided[exchange];
    guided[exchange] = { ...message, content: message.content?.trim() ? message.content + '\n\n' + TOOL_CUE : TOOL_CUE };
  }
  if (taskIndex >= 0) {
    const example = { role: 'assistant', content: (retrying ? RETRY_LABEL : EXAMPLE_LABEL) + EXAMPLE, reasoning_content: EXAMPLE };
    // Keep a user/assistant exchange even on a fresh chat or after an old answer.
    const before = guided[taskIndex - 1];
    const seed = before?.role === 'user' ? [example] : [{ role: 'user', content: EXAMPLE_REQUEST }, example];
    guided.splice(taskIndex, 0, ...seed);
  }
  if (guided[0]?.role !== 'system') guided.unshift({ role: 'system', content: GUIDE });
  return guided;
}

function createAlphaRouter(streamChat) {
  const accepted = new Set();
  async function prepare(provider, { signal, onAlphaStatus = () => {} } = {}) {
    signal?.throwIfAborted();
    if (!supportsAlpha(provider)) throw Object.assign(new Error('此模型连接不支持 Thinking-Alpha，请使用 DeepSeek 官方 Chat Completions 接口。'), { code: 'DEEPSEEK_ALPHA_UNAVAILABLE' });
    const key = JSON.stringify([provider.id, provider.baseUrl, provider.modelId]);
    if (accepted.has(key)) return;
    const max = { ...provider, reasoningLevel: 'max' };
    for (let attempt = 1; attempt <= PROBES; attempt++) {
      signal?.throwIfAborted();
      onAlphaStatus('Alpha：在空上下文探测 We need（' + attempt + '/' + PROBES + '）');
      const response = await streamChat(max, [{ role: 'user', content: 'Start your English reasoning with the exact words "We need", then decide how to acknowledge this test. Think in one short sentence and answer OK.' }], { signal, maxTokens: PROBE_TOKENS, deepSeekMax: true, retryLimit: 0 });
      signal?.throwIfAborted();
      assertModelResponseAllowed(response.finishReason);
      if (explicitPrefix.test((response.reasoning || '').trimStart())) { accepted.add(key); return; }
    }
    throw Object.assign(new Error('Alpha 未能在 3 次短探测内得到 We need 开头。未发送会话历史；可以切回 Max 后重试。'), { code: 'DEEPSEEK_ALPHA_PROBE' });
  }
  async function streamAlpha(provider, messages, options = {}) {
    const { signal, isContextMessage, onAlphaStatus = () => {}, onReasoning = () => {}, onToken = () => {}, onToolDelta = () => {} } = options;
    await prepare(provider, options);
    const max = { ...provider, reasoningLevel: 'max' };
    // The run signal stops retries on cancellation or at the task deadline.
    for (let attempt = 1; ; attempt++) {
      signal?.throwIfAborted();
      const prefix = gate(onReasoning);
      const pendingTokens = [], pendingCalls = new Set();
      // A tool preamble can arrive before tool_calls. Only hold the ambiguous
      // opening; ordinary answer text still streams after verification.
      let maybePreamble = Boolean(options.tools?.length), checkingOpening = maybePreamble, opening = '';
      const flushTokens = () => { for (const delta of pendingTokens.splice(0)) onToken(delta); };
      const flushCalls = () => { for (const call of pendingCalls) onToolDelta(call); pendingCalls.clear(); };
      try {
        const result = await streamChat(max, guideReasoning(messages, attempt > 1, isContextMessage), {
          ...options, deepSeekMax: true,
          onReasoning(delta) {
            const wasAccepted = prefix.accepted;
            prefix.feed(delta);
            if (!wasAccepted && prefix.accepted) {
              if (!maybePreamble) flushTokens();
              flushCalls();
            }
          },
          onToken(delta) {
            if (checkingOpening) {
              opening = (opening + delta).trimStart();
              if (!incompletePrefix(opening)) {
                checkingOpening = false;
                maybePreamble = explicitPrefix.test(opening);
                opening = '';
              }
            }
            if (!prefix.accepted || maybePreamble) pendingTokens.push(delta);
            else {
              if (pendingTokens.length) flushTokens();
              onToken(delta);
            }
          },
          onToolDelta(call) {
            if (prefix.accepted) onToolDelta(call);
            else pendingCalls.add(call);
          },
        });
        signal?.throwIfAborted();
        assertModelResponseAllowed(result.finishReason);
        prefix.finish();
        flushCalls();
        signal?.throwIfAborted();
        if (maybePreamble && result.toolCalls.length) return { ...result, content: '' };
        flushTokens();
        signal?.throwIfAborted();
        return result;
      } catch (error) {
        signal?.throwIfAborted();
        if (error?.code !== 'DEEPSEEK_ALPHA_PREFIX' || prefix.accepted) throw error;
        onAlphaStatus(`Alpha：思考开头不匹配，正在重试（第 ${attempt + 1} 次请求）`);
      }
    }
  }
  streamAlpha.prepare = prepare;
  return streamAlpha;
}

module.exports = { createAlphaRouter, ALPHA_ROUTING_TOKENS };
