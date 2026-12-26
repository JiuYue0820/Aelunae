'use strict';

// A versioned, offline snapshot of first-party list prices, per million tokens.
// No credits, discounts, taxes, hosted tools, or custom account terms are inferred.
const checkedOn = '2026-11-28';
const exchange = {
  usdToCny: 6.6770, date: '2026-11-20',
  source: 'https://www.federalreserve.gov/releases/h10/20261123/',
};
const book = new Map();
const openai = model => `https://developers.openai.com/api/docs/models/${model}`;
const claude = 'https://platform.claude.com/docs/en/about-claude/pricing';
const deepseek = 'https://api-docs.deepseek.com/zh-cn/quick_start/pricing/';
function add(family, ids, currency, source, bands, options = {}) {
  const rates = { currency, source, checkedOn, bands, ...options };
  for (const id of ids) book.set(`${family}:${id}`, rates);
}
const band = (id, input, cacheRead, output, cacheWriteShort, cacheWriteLong) => ({
  id, input, cacheRead, output,
  ...(cacheWriteShort == null ? {} : { cacheWriteShort }),
  ...(cacheWriteLong == null ? {} : { cacheWriteLong }),
});
function gpt6(id, input, cacheRead, output) {
  // The model pages document the >272K threshold and multipliers. The Standard
  // pricing table lists the 30m and 12h rates before the long-context adjustment.
  // https://developers.openai.com/api/docs/pricing
  add('openai', [id], 'USD', openai(id), [band('standard', input, cacheRead, output, input * 1.25, input * 2.5),
    band('long', input * 2, cacheRead * 2, output * 1.5, input * 2.5, input * 5)], { threshold: 272_000 });
}
const gpt = (ids, input, cacheRead, output, source = openai(ids[0])) => add('openai', ids, 'USD', source, [band('standard', input, cacheRead, output)]);
gpt6('gpt-6.2-astra', 8, .40, 40);
gpt6('gpt-6.2-sol', 2, .10, 10);
gpt6('gpt-6.1-sol', 2, .10, 10);
gpt6('gpt-6.1-terra', 1, .05, 5);
gpt(['gpt-5.4-mini', 'gpt-5.4-mini-2026-03-17'], .75, .075, 4.50);
gpt(['gpt-5-mini', 'gpt-5-mini-2025-08-07'], .25, .025, 2);
// The 2024-08-06 standard price is explicit in the OpenAI caching release.
const openaiCaching = 'https://openai.com/index/api-prompt-caching/';
gpt(['gpt-4o', 'gpt-4o-2024-08-06'], 2.50, 1.25, 10, openaiCaching);
gpt(['gpt-4o-mini', 'gpt-4o-mini-2024-07-18'], .15, .075, .60, openaiCaching);
// Anthropic defines 5-minute and 1-hour writes as 1.25x and 2x the input price:
// https://github.com/anthropics/skills/blob/main/skills/claude-api/shared/prompt-caching.md
add('anthropic', ['claude-haiku-4-5', 'claude-haiku-4-5-20251001'], 'USD', claude, [band('standard', 1, .10, 5, 1.25, 2)]);
add('anthropic', ['claude-haiku-5-5'], 'USD', claude, [band('standard', .10, .01, .50, .125, .20), band('long', .50, .05, 2.50, .625, 1)], { threshold: 100_000 });
// Sonnet 4.6 has standard pricing across the whole 1M context:
// https://claude.com/resources/articles/1m-context-ga
add('anthropic', ['claude-sonnet-4-6'], 'USD', claude, [band('standard', 3, .30, 15, 3.75, 6)]);
add('anthropic', ['claude-sonnet-5-5'], 'USD', claude, [band('standard', 2, .10, 10, 2.50, 4)]);
// Billing-window and account details aren't returned with a completion. Show
// the mainland CNY off-peak/peak range instead of guessing holiday boundaries.
add('deepseek', ['deepseek-flash', 'deepseek-v4.1-flash-1017', 'deepseek-v4-flash', 'deepseek-v4-flash-vision-exp'], 'CNY', deepseek,
  [band('offPeak', 1, .02, 4), band('peak', 2, .04, 8)]);
add('deepseek', ['deepseek-v4-pro', 'deepseek-v4-pro-0813'], 'CNY', deepseek,
  [band('offPeak', 4.5, .15, 13.5), band('peak', 9, .30, 27)]);

const official = {
  'api.openai.com': ['openai', { 'openai-chat-completions': ['/v1'], 'openai-responses': ['/v1'] }],
  'api.anthropic.com': ['anthropic', { 'anthropic-messages': ['/v1'] }],
  'api.deepseek.com': ['deepseek', { 'openai-chat-completions': ['', '/v1'], 'openai-responses': ['', '/v1'], 'anthropic-messages': ['/anthropic', '/anthropic/v1'] }],
};
function providerIdentity(provider) {
  if (['local-file', 'ollama', 'demo'].includes(provider.kind)) return { family: 'local' };
  let url;
  try { url = new URL(provider.baseUrl); } catch { return { family: 'unlisted' }; }
  const entry = Object.hasOwn(official, url.hostname) && official[url.hostname];
  const format = provider.apiFormat || 'openai-chat-completions';
  const safe = url.protocol === 'https:' && !url.port && !url.username && !url.password && !url.search && !url.hash;
  return { family: safe && entry && entry[1][format]?.includes?.(url.pathname.replace(/\/+$/, '')) ? entry[0] : 'unlisted', origin: url.host };
}
const rateFor = (family, model) => book.get(`${family}:${model.toLowerCase()}`) || null;
module.exports = { providerIdentity, rateFor, exchange };
