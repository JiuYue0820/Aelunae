'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { recordDailyUsage, readUsageHistory } = require('../src/services/usage-history');

const chat = { id: 'chat', kind: 'openai', name: 'Fixture Chat', baseUrl: 'https://api.openai.com/v1', modelId: 'configured-model' };
const messages = { id: 'messages', apiFormat: 'anthropic-messages', baseUrl: 'https://api.anthropic.com/v1', modelId: 'anthropic-model' };
const local = (day, hour = 12, minute = 0) => new Date(2026, 2, day, hour, minute);
const record = (history, provider, usage, now, model) => recordDailyUsage(history, { ...provider, apiKey: 'never-store-this' }, { model, usage, completed: true }, now);

test('aggregates reported usage per day and actual model, without double-counting caches', () => {
  const day = local(8);
  const first = record(undefined, chat, { prompt_tokens: 100, completion_tokens: 20, prompt_tokens_details: { cached_tokens: 45 } }, day, 'chat-release');
  const second = record(first, chat, { prompt_tokens: 50, completion_tokens: 0, prompt_tokens_details: { cached_tokens: 0 } }, day, 'chat-release');
  const history = record(second, messages, { input_tokens: 30, output_tokens: 14, cache_read_input_tokens: 60, cache_creation_input_tokens: 10 }, day);
  const snapshot = readUsageHistory(history, day);
  const point = snapshot.days.at(-1);
  assert.equal(point.date, '2026-03-08');
  assert.equal(point.calls, 3);
  assert.deepEqual(point.tokens, { input: 250, output: 34, cacheRead: 105, cacheWrite: 10 });
  assert.deepEqual(point.reported, { input: 3, output: 3, cacheRead: 3, cacheWrite: 1 });
  assert.deepEqual(point.models.map(row => [row.model, row.provider, row.calls, row.fallback, row.tokens.input]), [['chat-release', 'Fixture Chat', 2, 0, 150], ['anthropic-model', 'api.anthropic.com', 1, 1, 100]]);
  assert.deepEqual(snapshot.totals[7].tokens, point.tokens);
  assert.equal(first.days['2026-03-08'][0].calls, 1, 'previous snapshots are not mutated');
  assert.doesNotMatch(JSON.stringify(history), /never-store-this|prompt_tokens|sessionId/);
});

test('keeps unreported fields separate from explicit zero and counts mixed coverage', () => {
  const day = local(8);
  let history = record(undefined, chat, null, day);
  history = record(history, chat, { prompt_tokens: 5, completion_tokens: 0 }, day);
  history = record(history, chat, { prompt_tokens_details: { cached_tokens: 0 } }, day);
  const point = readUsageHistory(history, day).days.at(-1);
  assert.equal(point.calls, 3);
  assert.deepEqual(point.tokens, { input: 5, output: 0, cacheRead: 0, cacheWrite: null });
  assert.deepEqual(point.reported, { input: 1, output: 1, cacheRead: 1, cacheWrite: 0 });
  assert.equal(point.models[0].fallback, 3);
});

test('uses local calendar dates around midnight, separates empty days from prehistory, and bounds retained history', () => {
  const usage = { prompt_tokens: 1, completion_tokens: 2 };
  let history = record(undefined, chat, usage, local(-24));
  history = record(history, chat, usage, local(3, 23, 59));
  history = record(history, chat, usage, local(4, 0, 1));
  const now = local(10);
  history = record(history, chat, usage, now);
  const snapshot = readUsageHistory(history, now);
  const day = value => snapshot.days.find(point => point.date === value);
  assert.equal(snapshot.days.length, 30);
  assert.equal(snapshot.days[0].date, '2026-02-09');
  assert.equal(snapshot.days.at(-1).date, '2026-03-10');
  assert.equal(day('2026-03-03').calls, 1);
  assert.equal(day('2026-03-04').calls, 1);
  assert.equal(day('2026-03-05').calls, 0);
  assert.equal(day('2026-03-05').tracked, true);
  assert.equal(snapshot.totals[7].calls, 2);
  assert.equal(snapshot.totals[30].calls, 3);
  assert.equal(Object.keys(history.days).length, 3);
  const brandNew = record(undefined, chat, usage, now);
  assert.equal(readUsageHistory(brandNew, now).days.at(-2).tracked, false);
  assert.equal(readUsageHistory(undefined, now).totals[30].calls, 0);
});

test('does not merge the same model across different configured providers', () => {
  const day = local(10), usage = { prompt_tokens: 7 };
  let history = record(undefined, chat, usage, day, 'shared-model');
  history = record(history, { ...chat, id: 'other', name: 'Other service' }, usage, day, 'shared-model');
  assert.deepEqual(readUsageHistory(history, day).days.at(-1).models.map(row => row.provider), ['Fixture Chat', 'Other service']);
});
