'use strict';
const { setTimeout: delay } = require('node:timers/promises');

// HTTP retries and interrupted response bodies spend the same per-round budget.
// Check connectivity only after a failed request. An offline OS can still reach
// local models, and an online OS is no guarantee the endpoint is available.
async function waitForRetry(provider, error, signal, state, limit, retryAfter = 0) {
  const { retryBaseMs, retryMaxMs } = state.settings;
  if (!error.retryable || state.used >= limit || retryAfter > retryMaxMs) {
    if (retryAfter) error.retryAfterMs = retryAfter;
    throw error;
  }
  const backoff = Math.min(retryMaxMs, retryBaseMs * 2 ** state.used);
  const waitMs = Math.max(retryAfter, Math.floor(backoff * (0.5 + Math.random() * 0.5)));
  state.used++;
  provider.onRetry?.({ attempt: state.used, limit, waitMs, status: error.status });
  await delay(waitMs, undefined, { signal });
  if (error.status || !state.isOnline || /^https?:\/\/(?:localhost|127\.[\d.]+|\[::1\])(?=[:/]|$)/i.test(provider.baseUrl)) return;
  const deadline = Date.now() + 60000;
  let nextNotice = 0;
  while (Date.now() < deadline && state.isOnline() === false) {
    if (Date.now() >= nextNotice) {
      state.activity('网络已断开，正在等待恢复，可随时停止');
      nextNotice = Date.now() + 15000;
    }
    await delay(1000, undefined, { signal });
  }
  if (nextNotice) state.activity('正在重新连接模型服务');
}

// Delay only the ambiguous opening of a continuation. Some gateways replay
// the entire answer across several deltas before returning fresh tokens.
function withoutReplay(previous, append) {
  let pending = '', matching = Boolean(previous);
  const suffix = previous.slice(-512);
  const push = (delta, done = false) => {
    if (!matching) return append(delta);
    pending += delta;
    if (!done && pending.length < previous.length && previous.startsWith(pending)) return;
    // A resumed answer may replay only its last sentence, split across frames.
    if (!done && pending.length < suffix.length && suffix.indexOf(pending) >= 0) return;
    matching = false;
    let skip = pending.startsWith(previous) ? previous.length : 0;
    if (!skip) {
      for (let n = Math.min(suffix.length, pending.length); n >= 8; n--) {
        if (pending.startsWith(suffix.slice(-n))) { skip = n; break; }
      }
    }
    if (skip < pending.length) append(pending.slice(skip));
    pending = '';
  };
  return { push, finish() { if (pending) push('', true); } };
}

async function recoverChat({ send, settings, signal, provider, activity, isOnline, append, reset }) {
  const state = { settings, used: 0, activity, isOnline };
  const model = { ...provider, retryState: state };
  let visible = '';
  for (;;) {
    signal.throwIfAborted();
    const output = withoutReplay(visible, delta => { visible += delta; append(delta); });
    try {
      const result = await send(model, output.push, visible);
      output.finish();
      return state.used && visible ? { ...result, content: visible } : result;
    } catch (error) {
      signal.throwIfAborted();
      if (error.code !== 'PROVIDER_STREAM_INCOMPLETE' &&
          !(error.code === 'PROVIDER_STREAM_IDLE' && (visible || isOnline?.() === false))) throw error;
      reset();
      if (state.used >= settings.retries) throw error;
      activity(visible ? '连接中断，已保留回复，正在尝试续写' : '连接中断，正在尝试恢复');
      await waitForRetry(model, Object.assign(error, { retryable: true }), signal, state, settings.retries);
      activity(visible ? '正在接着上次的内容生成回复' : '正在重新请求模型');
    }
  }
}

module.exports = { waitForRetry, recoverChat };
