'use strict';
// Prompt-sizing heuristic only; displayed usage must come from provider-reported fields.
function estimateTokens(value) {
  if (typeof value === 'string') return value.startsWith('data:image/') ? 1500 : Math.ceil(value.length / 2);
  if (Array.isArray(value)) return value.reduce((total, item) => total + estimateTokens(item), 0);
  if (value && typeof value === 'object') return Object.entries(value).reduce((total, [key, item]) => total + Math.ceil(key.length / 2) + estimateTokens(item), 0);
  return 2;
}
const contextHeadroom = window => Math.min(2048, window * .05);
const contextRequestTooLarge = () => Object.assign(new Error('The current request, system rules or unresolved tool arguments exceed the context window. Reduce attachments or choose a larger context model; task history is preserved.'), { code: 'CONTEXT_REQUEST_TOO_LARGE' });
module.exports = { estimateTokens, contextHeadroom, contextRequestTooLarge };
