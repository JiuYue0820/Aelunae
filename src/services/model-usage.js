'use strict';
const { providerIdentity, rateFor, exchange } = require('./model-pricing');

const count = (...values) => values.find(value => Number.isSafeInteger(value) && value >= 0) ?? null;
const sum = (a, b) => a == null || b == null ? null : count(a + b);
function normalizeUsage(raw = {}, format) {
  raw ||= {};
  const details = raw.input_tokens_details || raw.prompt_tokens_details || {};
  let input = count(raw.prompt_tokens, raw.input_tokens, raw.promptTokenCount);
  let output = count(raw.completion_tokens, raw.output_tokens);
  let cacheRead = count(raw.prompt_cache_hit_tokens, raw.cache_read_input_tokens, details.cached_tokens, raw.cachedContentTokenCount);
  let cacheWrite = count(raw.cache_creation_input_tokens, details.cache_write_tokens);
  const short = count(raw.cache_creation?.ephemeral_5m_input_tokens, details.cache_write_tokens_details?.ttl_30m_tokens);
  const long = count(raw.cache_creation?.ephemeral_1h_input_tokens, details.cache_write_tokens_details?.ttl_12h_tokens);
  const split = sum(short, long);
  if (cacheWrite == null) cacheWrite = split;
  if (format === 'anthropic-messages') {
    // Native Messages excludes cache reads and writes from input_tokens. Only
    // publish inclusive prompt usage when every reported category is available.
    input = count(raw.prompt_tokens, sum(sum(count(raw.input_tokens), cacheRead), cacheWrite));
  } else if (format === 'gemini') {
    // promptTokenCount already describes the request; tool-use count is detail,
    // not an extra amount to add. Thinking is included only when both parts exist.
    if (output == null) {
      const candidates = count(raw.candidatesTokenCount), thoughts = count(raw.thoughtsTokenCount);
      if (candidates != null && thoughts != null) output = sum(candidates, thoughts);
    }
  }
  if (input == null && format !== 'anthropic-messages') input = sum(cacheRead, count(raw.prompt_cache_miss_tokens));
  if (cacheRead == null && input != null && count(raw.prompt_cache_miss_tokens) != null) {
    cacheRead = count(input - raw.prompt_cache_miss_tokens);
  }
  const combined = sum(input, output);
  const reportedTotal = count(raw.total_tokens, raw.totalTokenCount);
  const total = reportedTotal ?? combined;
  const read = cacheRead ?? 0, write = cacheWrite ?? 0;
  const ordinary = input == null ? null : count(input - read - write);
  const consistentWrites = split == null ? (short ?? 0) + (long ?? 0) <= write : split === write;
  const complete = ordinary != null && output != null && combined === total && consistentWrites &&
    (count(raw.prompt_cache_miss_tokens) == null || raw.prompt_cache_miss_tokens === ordinary);
  const audio = Boolean(count(details.audio_tokens) || count(raw.output_tokens_details?.audio_tokens, raw.completion_tokens_details?.audio_tokens));
  return { input, output, total, reportedTotal, cacheRead, cacheWrite, ordinary, short, long, complete, audio, hasData: [input, output, total, cacheRead, cacheWrite].some(value => value != null) };
}

function price(rates, tokens, event, family, format) {
  if (!rates || !tokens.complete || tokens.audio || !event.completed) return null;
  const tier = event.serviceTier ?? event.usage?.service_tier;
  // Missing/auto tiers do not resolve provider/project settings. DeepSeek's
  // mainland rates use billing times, not a service tier in the response.
  if (tier !== 'default' && tier !== 'standard' && !(family === 'deepseek' && tier == null)) return null;
  if (![null, undefined, 'standard'].includes(event.usage?.speed) || ![null, undefined, 'global'].includes(event.usage?.inference_geo)) return null;
  // Native Messages reports uncached input separately. An input_tokens value of
  // zero does not imply that the request had no cached input.
  const canHaveCachedInput = tokens.input > 0 || format === 'anthropic-messages';
  if (canHaveCachedInput && tokens.cacheRead == null) return null;
  const bands = rates.threshold ? [rates.bands[Number(tokens.input > rates.threshold)]] : rates.bands;
  const fx = rates.currency === 'USD' ? exchange.usdToCny : 1;
  const read = tokens.cacheRead ?? 0, write = tokens.cacheWrite ?? 0;
  const short = tokens.short ?? 0, long = tokens.long ?? 0;
  const unspecified = write - short - long;
  const quotes = [];
  for (const rate of bands) {
    // Missing is not zero when the two categories are billed differently.
    if (canHaveCachedInput && rate.cacheWriteShort != null && tokens.cacheWrite == null) return null;
    if (read > 0 && rate.cacheRead == null || (short || unspecified) > 0 && rate.cacheWriteShort == null || long > 0 && rate.cacheWriteLong == null) return null;
    if (format === 'openai-chat-completions' && long > 0 || format === 'openai-responses' && unspecified > 0) return null;
    const base = tokens.ordinary * rate.input + read * (rate.cacheRead ?? 0) + tokens.output * rate.output +
      short * (rate.cacheWriteShort ?? 0) + long * (rate.cacheWriteLong ?? 0);
    // Chat Completions supports only 30m writes. Claude may omit the TTL
    // split, in which case return its documented 5m–1h price range.
    const writeRates = unspecified > 0 && format === 'anthropic-messages' ? [rate.cacheWriteShort, rate.cacheWriteLong] : [rate.cacheWriteShort ?? 0];
    for (const writeRate of writeRates) quotes.push((base + unspecified * writeRate) * fx / 1_000_000);
  }
  return { min: Math.min(...quotes), max: Math.max(...quotes) };
}

// One immutable aggregate per endpoint/model, no prompts, keys or raw responses.
// Requests are priced before aggregation so a long-context tier is per request.
function recordModelUsage(snapshot, provider, event) {
  const modelId = value => typeof value === 'string' ? value.trim().slice(0, 200) : '';
  const model = modelId(event.model) || modelId(provider.modelId);
  if (!model) return snapshot;
  const { family, origin } = providerIdentity(provider);
  const key = JSON.stringify([family, family === 'unlisted' || family === 'local' ? provider.groupId || provider.id || origin : '', model]);
  const rates = rateFor(family, model);
  const format = provider.apiFormat || 'openai-chat-completions';
  const tokens = normalizeUsage(event.usage, format);
  const estimate = price(rates, tokens, event, family, format);
  const models = Array.isArray(snapshot?.models) ? [...snapshot.models] : [];
  const index = models.findIndex(row => row.key === key), previous = models[index];
  const previousCalls = previous?.calls || 0, calls = previousCalls + 1;
  const values = { input: tokens.input, output: tokens.output, cacheRead: tokens.cacheRead, cacheWrite: tokens.cacheWrite, total: tokens.total };
  const known = {}, accumulated = {};
  for (const [field, value] of Object.entries(values)) {
    let priorKnown = previous?.known?.[field];
    if (!Number.isSafeInteger(priorKnown) || priorKnown < 0 || priorKnown > previousCalls) {
      priorKnown = field === 'total' && Number.isSafeInteger(previous?.reportedTotalCalls)
        ? previous.reportedTotalCalls
        : previousCalls === 1 && previous?.tokens?.[field] != null ? 1 : 0;
    }
    known[field] = priorKnown + Number(value != null);
    const prior = previous?.tokens?.[field];
    accumulated[field] = known[field] !== calls || value == null
      ? null
      : previousCalls === 0 ? value : prior == null ? null : sum(prior, value);
  }
  const row = { key, model, family, origin: origin ?? null, rates, calls,
    priced: (previous?.priced || 0) + Number(Boolean(estimate)),
    missing: (previous?.missing || 0) + Number(!tokens.hasData),
    partial: (previous?.partial || 0) + Number(tokens.hasData && (!event.completed || !tokens.complete || tokens.reportedTotal == null)),
    fallback: (previous?.fallback || 0) + Number(!modelId(event.model)),
    reportedTotalCalls: (previous?.reportedTotalCalls || 0) + Number(tokens.reportedTotal != null),
    known, tokens: accumulated, cost: previous?.cost || null };
  if (estimate) row.cost = { min: (row.cost?.min || 0) + estimate.min, max: (row.cost?.max || 0) + estimate.max };
  if (index < 0) models.push(row); else models[index] = row;
  return { revision: (snapshot?.revision || 0) + 1, models, exchange };
}

// Cumulative provider fragments replace only fields they actually report.
// Two levels cover OpenAI cache-write TTL details and native Claude usage.
function mergeUsage(previous, update, depth = 2) {
  const next = { ...previous };
  for (const [key, value] of Object.entries(update)) {
    if (value == null || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    next[key] = depth && typeof value === 'object' && !Array.isArray(value) ? mergeUsage(next[key], value, depth - 1) : value;
  }
  return next;
}
module.exports = { mergeUsage, normalizeUsage, recordModelUsage };
