'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { compactTranscript, estimateTokens, modelMessages, contextLimit } = require('../src/services/agent-core');
const { sessionDigest, packHistory } = require('../src/services/context-digest');

const user = content => ({ role: 'user', content });
const assistant = content => ({ role: 'assistant', content });
const rules = { role: 'system', content: 'rules' };
const call = (id, text) => [
  { role: 'assistant', content: '', tool_calls: [{ id, type: 'function', function: { name: 'files', arguments: JSON.stringify({ action: 'read', path: id }) } }] },
  { role: 'tool', tool_call_id: id, content: text },
];

test('bounded history is parseable, includes both ends and omits native reasoning and pixels', () => {
  const messages = [
    user('KEEP-START' + 'x'.repeat(50000) + 'KEEP-END'),
    ...Array.from({ length: 1000 }, () => assistant('old '.repeat(100))),
    user([{ type: 'text', text: 'Recent' }, { type: 'image_url', image_url: { url: 'SECRET-PIXELS' } }]),
    { ...assistant('Last answer'), providerResponse: { content: 'SECRET-NATIVE' }, reasoning_content: 'SECRET-THOUGHT' },
  ];
  const result = packHistory(messages, 1600);
  assert.ok(result.length <= 1600);
  assert.match(JSON.parse(result)[0].content, /KEEP-START[\s\S]+KEEP-END/);
  assert.match(result, /Recent.*Last answer/);
  assert.doesNotMatch(result, /SECRET/);
});

test('manual inheritance retains original intent and most recent constraints without modifying history', () => {
  const messages = [user('最早目标'), ...Array.from({ length: 200 }, () => assistant('中间'.repeat(2000))),
    user('当前要求' + 'a'.repeat(10000) + '不能改路径'), assistant('已写完，待测试')];
  const before = structuredClone(messages);
  for (const cap of [4000, 30000]) {
    const value = sessionDigest(messages, cap);
    assert.ok(value.length <= cap);
    assert.match(value, /最早目标[\s\S]*当前要求[\s\S]*不能改路径[\s\S]*已写完，待测试/);
  }
  assert.deepEqual(messages, before);
});

test('large saved execution payloads shrink before the next desktop turn and retain evidence', () => {
  const blocks = Array.from({ length: 24 }, (_, index) => ({
    kind: 'tool', name: 'files', callId: String(index),
    arguments: { action: 'write', path: 'src/' + index + '.js', content: 'abcdef'.repeat(3500) },
    result: '{"written":true}',
  }));
  const history = [{ ...assistant('done'), blocks }];
  const [packed] = modelMessages(history, {}, 'desktop');
  assert.match(packed.content, /src\/0.js.*src\/23.js/);
  assert.match(packed.content, /written/);
  assert.ok(estimateTokens(packed) < estimateTokens(history) / 20);
  assert.equal(blocks[0].arguments.content.length, 21000);
});

test('a large jump over the high-water mark still takes the free path when pruning is enough', async () => {
  const transcript = [rules, user('Keep going'), ...call('old', 'x'.repeat(30000) + 'last line'), ...call('recent', 'y'.repeat(7000))];
  const provider = { contextWindow: 64000, maxInputTokens: 12000, chatController: { stream() { throw new Error('unexpected'); } } };
  const events = [];
  const result = await compactTranscript(transcript, provider, null, [], AbortSignal.timeout(1000), e => events.push(e));
  assert.match(result[3].content, /last line.*\n\[Older output pruned/);
  assert.equal(result.at(-1).content, transcript.at(-1).content);
  assert.ok(estimateTokens(result) <= contextLimit(provider) * .6);
  assert.equal(events.length, 1);
});

test('offline fallback keeps progress, the first instruction and refusals through repeated compaction', async () => {
  let calls = 0;
  const model = { contextWindow: 32000, chatController: { stream() { calls++; throw new Error('offline'); } } };
  const transcript = [rules, user('Preserve folder A'), ...call('refused', '{"denied":true,"reason":"do not touch A"}'),
    ...Array.from({ length: 10 }, (_, i) => user('Step ' + i)), assistant('Tests passed except case 17'), user('Continue')];
  const compact = list => compactTranscript(list, model, null, [], AbortSignal.timeout(1000), () => {}, { force: true });
  const first = await compact(transcript);
  const second = await compact(first);
  assert.equal(calls, 1);
  assert.deepEqual(first, second);
  assert.match(JSON.stringify(second), /Preserve folder A/);
  assert.match(JSON.stringify(second), /Tests passed except case 17/);
  assert.match(JSON.stringify(second), /do not touch A/);
  assert.deepEqual(second.at(-1), user('Continue'));
});

test('short follow-ups preserve their exact preceding question and answer', async () => {
  const recent = [user('候选项？'), assistant('A. 绿色\nB. 紫色'), user('选第二个')];
  const transcript = [rules, user('old '.repeat(12000)), assistant('past'), ...recent];
  const model = { contextWindow: 16000, chatController: { stream: async () => ({ content: 'Earlier discussion.' }) } };
  const compacted = await compactTranscript(transcript, model, null, [], AbortSignal.timeout(1000), () => {});
  assert.deepEqual(compacted.slice(-3), recent);
  assert.ok(estimateTokens(compacted) < estimateTokens(transcript) / 10);
});

test('fixed tool schema overhead must not corrupt small structured diagnostics', async () => {
  const provider = { contextWindow: 16000 };
  const diagnostics = JSON.stringify({ validation: { complete: true, message: 'x'.repeat(360) } });
  const transcript = [rules, user('debug'), ...call('one', diagnostics), ...call('two', diagnostics)];
  const result = await compactTranscript(transcript, provider, null, ['x'.repeat(19000)], AbortSignal.timeout(1000), () => {});
  for (const tool of result.filter(m => m.role === 'tool')) assert.equal(tool.content, diagnostics);
});

test('the latest image and coordinate mapping survive history compaction together', async () => {
  const provider = { contextWindow: 32000, maxInputTokens: 12000,
    chatController: { stream: async () => ({ content: 'Earlier discussion.' }) } };
  const receipt = JSON.stringify({ source: 'screenshot', next: 'hint '.repeat(270), imageId: 'current',
    coordinateMapping: { physicalOrigin: { x: 100, y: 50 }, physicalPerImagePixel: { x: 2, y: 2 } } });
  const image = user([{ type: 'text', text: 'Desktop observation returned by the preceding tools' },
    { type: 'image_url', image_url: { url: 'data:image/png;base64,AA==' } }]);
  const transcript = [rules, user('past '.repeat(7000)), assistant('done'), user('Check window'), ...call('focus', receipt), image];
  const tools = ['x'.repeat(15000)];
  const result = await compactTranscript(transcript, provider, null, tools, AbortSignal.timeout(1000), () => {});
  assert.deepEqual(result.at(-1), image);
  assert.equal(result.at(-2).content, receipt);
  assert.ok(estimateTokens(result) + estimateTokens(tools) <= contextLimit(provider));
});
