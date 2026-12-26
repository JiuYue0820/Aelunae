'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { recordModelUsage, normalizeUsage } = require('../src/services/model-usage');
const { streamChat } = require('../src/services/providers');

const openai = { baseUrl: 'https://api.openai.com/v1', modelId: 'gpt-4o-mini' };
const claude = { baseUrl: 'https://api.anthropic.com/v1', apiFormat: 'anthropic-messages', modelId: 'claude-haiku-4-5' };
const deepseek = { baseUrl: 'https://api.deepseek.com', modelId: 'deepseek-flash' };
const request = (usage, extra = {}) => ({ usage, completed: true, serviceTier: 'default', ...extra });
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);

function track(provider, ...events) {
  return events.reduce((snapshot, event) => recordModelUsage(snapshot, provider, event), null);
}

test('uses response model IDs, buckets different models separately and charges cached input only once', () => {
  const first = { prompt_tokens: 1_000_000, completion_tokens: 200_000, prompt_tokens_details: { cached_tokens: 400_000 } };
  const snapshot = track(openai, request(first, { model: 'gpt-4o-mini-2024-07-18' }), request(first, { model: 'gpt-4o-2024-08-06' }));
  assert.equal(snapshot.revision, 2);
  assert.equal(snapshot.models.length, 2);
  const row = snapshot.models.find(item => item.model === 'gpt-4o-mini-2024-07-18');
  assert.equal(row.tokens.total, 1_200_000);
  assert.equal(row.tokens.cacheRead, 400_000);
  near(row.cost.min, (.6 * .15 + .4 * .075 + .2 * .60) * 6.677);
  assert.equal(row.cost.min, row.cost.max);
});

test('Claude cache creation is part of input and the cache TTL buckets have different prices', () => {
  const usage = { input_tokens: 200_000, output_tokens: 100_000, cache_read_input_tokens: 300_000, cache_creation_input_tokens: 500_000, cache_creation: { ephemeral_5m_input_tokens: 200_000, ephemeral_1h_input_tokens: 300_000 } };
  const row = track(claude, request(usage)).models[0];
  assert.equal(row.tokens.input, 1_000_000);
  assert.equal(row.tokens.output, 100_000);
  assert.equal(row.tokens.cacheWrite, 500_000);
  near(row.cost.min, (.2 * 1 + .3 * .1 + .2 * 1.25 + .3 * 2 + .1 * 5) * 6.677);
  const normalized = normalizeUsage({ ...usage, input_tokens: 1_000_000, prompt_tokens: 1_000_000, completion_tokens: 100_000 }, 'anthropic-messages');
  assert.equal(normalized.input, 1_000_000, 'adapter totals must not add cache again');
});

test('the official DeepSeek CNY estimate shows both off-peak and peak rather than assuming the billing period', () => {
  const snapshot = track(deepseek, request({ prompt_tokens: 1_000_000, completion_tokens: 100_000, prompt_cache_hit_tokens: 500_000, prompt_cache_miss_tokens: 500_000 }, { model: 'DeepSeek-V4.1-Flash-1017' }));
  const [row] = snapshot.models;
  near(row.cost.min, .5 * 1 + .5 * .02 + .1 * 4);
  near(row.cost.max, row.cost.min * 2);
  assert.equal(row.rates.currency, 'CNY');
});

test('a tier based on prompt size applies to each request, not to the combined usage', () => {
  const provider = { ...claude, modelId: 'claude-haiku-5-5' };
  const usage = { prompt_tokens: 80_000, completion_tokens: 1_000, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const row = track(provider, request(usage), request(usage), request({ ...usage, prompt_tokens: 120_000 })).models[0];
  near(row.cost.min, ((.16 * .10 + .002 * .50) + (.12 * .50 + .001 * 2.50)) * 6.677);
});

test('unmatched endpoints, incomplete data and nonstandard tiers are not priced at zero', () => {
  const [proxy] = track({ ...openai, baseUrl: 'https://api.openai.com.proxy.invalid/v1' }, request({ prompt_tokens: 30, completion_tokens: 5 })).models;
  assert.equal(proxy.cost, null);
  assert.equal(proxy.tokens.total, 35);
  assert.equal(proxy.priced, 0);
  const counted = [
    request({ total_tokens: 17 }),
    request({ prompt_tokens: 100, completion_tokens: 5, total_tokens: 105, prompt_tokens_details: { cached_tokens: 0 } }, { serviceTier: 'priority' }),
    request({ prompt_tokens: 100, completion_tokens: 5, total_tokens: 105, prompt_tokens_details: { cached_tokens: 0 } }),
  ];
  assert.equal(track(openai, ...counted).models[0].tokens.total, 227);
  const [row] = track(openai, request(null), request({ prompt_tokens: 11 }, { completed: false }), ...counted).models;
  assert.equal(row.calls, 5);
  assert.equal(row.missing, 1);
  assert.equal(row.partial, 2);
  assert.equal(row.priced, 1);
  assert.equal(row.tokens.total, null, 'a subtotal must not be presented as the full total');
  assert.equal(row.known.total, 3);
  assert.equal(row.reportedTotalCalls, 3);
  const derived = track(openai, request({ prompt_tokens: 100, completion_tokens: 5 })).models[0];
  assert.equal(derived.tokens.total, 105);
  assert.equal(derived.reportedTotalCalls, 0);
  assert.equal(derived.partial, 1);
  assert.equal(track(openai, request({ prompt_tokens: 0, completion_tokens: 0 })).models[0].cost.min, 0, 'explicit zero is distinct from missing');
  assert.equal(normalizeUsage({ prompt_tokens: 'corrupt', completion_tokens: NaN }, 'openai-chat-completions').total, null);
});

test('one transport call reports one terminal snapshot, with the response model and the real usage callback unchanged', async t => {
  const server = http.createServer(async (req, res) => {
    const chunks = []; for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks));
    res.setHeader('Content-Type', 'text/event-stream');
    const send = data => res.write(`data: ${JSON.stringify(data)}\n\n`);
    if (body.model === 'interrupted') {
      send({ model: 'actual-interrupted', usage: { prompt_tokens: 40 } });
      return res.end();
    }
    send({ model: 'actual-release', choices: [{ delta: { content: 'ok' } }] });
    send({ usage: { prompt_tokens: 40, prompt_tokens_details: { cached_tokens: 15 } }, choices: [{ finish_reason: 'stop' }] });
    send({ usage: { completion_tokens: 5, prompt_tokens_details: { cache_write_tokens: 7 } }, service_tier: 'default', choices: [] });
    res.end('data: [DONE]\n\n');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); t.after(() => server.close());
  const snapshots = [], live = [];
  const provider = { baseUrl: `http://127.0.0.1:${server.address().port}/v1`, modelId: 'request-alias', onModelUsage: value => snapshots.push(value) };
  const messages = [{ role: 'user', content: 'Test' }];
  await streamChat(provider, messages, { onUsage: value => live.push(value) });
  assert.deepEqual(live.map(value => value.prompt_tokens), [40, undefined]);
  assert.deepEqual(snapshots.map(({ usage, model, completed, serviceTier }) => ({ usage, model, completed, serviceTier })), [{ usage: { prompt_tokens: 40, completion_tokens: 5, prompt_tokens_details: { cached_tokens: 15, cache_write_tokens: 7 } }, model: 'actual-release', completed: true, serviceTier: 'default' }]);
  await assert.rejects(streamChat({ ...provider, modelId: 'interrupted' }, messages), { code: 'PROVIDER_STREAM_INCOMPLETE' });
  assert.equal(snapshots.length, 2);
  assert.equal(snapshots[1].completed, false);
  assert.equal(snapshots[1].model, 'actual-interrupted');
});

test('official Responses returns its selected tier and the original usage fields reach the session ledger', async t => {
  const usage = { input_tokens: 2048, output_tokens: 128, input_tokens_details: { cached_tokens: 1024 } };
  const bodies = [], observations = [];
  t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
    const payload = JSON.parse(body);
    bodies.push(payload);
    const reply = { model: 'gpt-5.4-mini-2026-03-17', status: 'completed', output: [], usage };
    if (payload.service_tier === 'auto') reply.service_tier = 'default';
    return Response.json(reply);
  });
  const provider = { ...openai, apiFormat: 'openai-responses', onModelUsage: event => observations.push(event) };
  await streamChat(provider, [{ role: 'user', content: 'Meter this request.' }]);
  assert.equal(bodies[0].service_tier, 'auto');
  assert.equal(observations.length, 1);
  assert.deepEqual(observations[0].usage, usage);
  const [row] = track(provider, observations[0]).models;
  assert.equal(row.model, 'gpt-5.4-mini-2026-03-17');
  near(row.cost.min, (1024 * .75 + 1024 * .075 + 128 * 4.5) * 6.677 / 1e6);
});

test('uses confirmed GPT-6 long-context rates and bills each Responses cache lifetime separately', () => {
  // OpenAI documents the >272K threshold and both Standard write prices.
  // https://developers.openai.com/api/docs/models/gpt-6.2-sol
  const provider = { ...openai, apiFormat: 'openai-responses', modelId: 'gpt-6.2-sol' };
  const details = { cached_tokens: 50_000, cache_write_tokens: 150_000, cache_write_tokens_details: { ttl_30m_tokens: 100_000, ttl_12h_tokens: 50_000 } };
  const usage = { input_tokens: 300_000, output_tokens: 20_000, input_tokens_details: details };
  const [row] = track(provider, request(usage)).models;
  assert.deepEqual(row.tokens, { input: 300_000, output: 20_000, total: 320_000, cacheRead: 50_000, cacheWrite: 150_000 });
  near(row.cost.min, (.1 * 4 + .05 * .2 + .10 * 5 + .05 * 10 + .02 * 15) * 6.677);
  assert.equal(row.cost.min, row.cost.max);
  const boundary = track(provider, request({ ...usage, input_tokens: 272_000 })).models[0];
  near(boundary.cost.min, (.072 * 2 + .05 * .1 + .10 * 2.5 + .05 * 5 + .02 * 10) * 6.677);
  const chatProvider = { ...openai, modelId: 'gpt-6.1-terra' };
  const chatUsage = { prompt_tokens: 75_000, completion_tokens: 10_000, prompt_tokens_details: { cached_tokens: 25_000, cache_write_tokens: 30_000 } };
  const [chat] = track(chatProvider, request(chatUsage)).models;
  near(chat.cost.min, (.02 * 1 + .025 * .05 + .03 * 1.25 + .01 * 5) * 6.677);
  assert.equal(chat.cost.min, chat.cost.max);
});

test('retains reported GPT-6 usage but does not estimate with an unresolved service tier or write lifetime', () => {
  const provider = { ...openai, apiFormat: 'openai-responses', modelId: 'gpt-6.2-sol' };
  const noSplit = { input_tokens: 10_000, output_tokens: 100, input_tokens_details: { cached_tokens: 3000, cache_write_tokens: 4000 } };
  const [row] = track(provider, request(noSplit)).models;
  assert.equal(row.tokens.cacheWrite, 4000);
  assert.equal(row.cost, null);
  const noWrite = { ...noSplit, input_tokens_details: { cached_tokens: 0 } };
  assert.equal(track(provider, request(noWrite)).models[0].cost, null);
  const zeroWrite = { ...noWrite, input_tokens_details: { cached_tokens: 0, cache_write_tokens_details: { ttl_30m_tokens: 0, ttl_12h_tokens: 0 } } };
  assert.ok(track(provider, request(zeroWrite)).models[0].cost, 'an explicitly empty split establishes zero cache writes');
  assert.equal(track(provider, request(zeroWrite, { serviceTier: undefined })).models[0].cost, null, 'an absent tier may use project settings');
  const inconsistent = { ...noSplit, input_tokens_details: { ...noSplit.input_tokens_details, cache_write_tokens_details: { ttl_30m_tokens: 3000, ttl_12h_tokens: 0 } } };
  assert.equal(track(provider, request(inconsistent)).models[0].partial, 1);
});

test('unknown snapshots and incomplete cache splits retain tokens but do not claim an official price match', () => {
  const usage = { prompt_tokens: 2048, completion_tokens: 8 };
  const [row] = track(openai, request(usage)).models;
  assert.equal(row.tokens.total, 2056);
  assert.equal(row.cost, null);
  assert.ok(track(openai, request({ ...usage, prompt_tokens_details: { cached_tokens: 0 } })).models[0].cost);
  assert.equal(track(openai, request(usage, { model: 'gpt-4o-2024-11-20' })).models[0].rates, null, 'unknown snapshot does not inherit alias pricing');
});

test('unsupported service options, unofficial paths and contradictory token totals do not claim a list-price match', () => {
  const usage = { input_tokens: 25, output_tokens: 12, cache_read_input_tokens: 5, cache_creation_input_tokens: 0 };
  assert.equal(track(claude, request({ ...usage, speed: 'fast' })).models[0].cost, null);
  assert.equal(track(claude, request({ input_tokens: 0, output_tokens: 10 })).models[0].cost, null, 'native input_tokens exclude unreported cached input');
  assert.equal(track(claude, request({ ...usage, inference_geo: 'us' })).models[0].cost, null);
  const unresolved = request({ prompt_tokens: 30, completion_tokens: 5, prompt_tokens_details: { cached_tokens: 0 } }, { serviceTier: 'auto' });
  assert.equal(track(openai, unresolved).models[0].cost, null, 'auto may select a nonstandard tier');
  assert.equal(track({ ...openai, baseUrl: 'https://api.openai.com/private' }, request({ prompt_tokens: 100, completion_tokens: 8 })).models[0].cost, null);
  const row = track(openai, request({ prompt_tokens: 10, completion_tokens: 5, total_tokens: 12 })).models[0];
  assert.equal(row.cost, null);
  assert.equal(row.partial, 1);
});
