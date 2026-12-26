'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { dialogue } = require('../src/lunadeus/dialogue');
const { attention } = require('../src/lunadeus/attention');
const { chooseSession } = require('../src/lunadeus/desktop');
const { openMemory } = require('../src/lunadeus/memory');
function dir(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'luna-public-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test('delegated work acknowledges immediately, accepts normal chat, and completes through a separate event', async (t) => {
  const root = dir(t),
    events = [],
    memory = openMemory(root),
    waiting = attention({ get: () => ({ main: true, asr: true, gate: true, tts: true }), idle: () => 0, send: (...value) => events.push(value) });
  let calls = 0;
  const chat = dialogue({
    get: () => ({ main: true, asr: true, gate: true, tts: true, identity: { name: 'Lunadeus' } }),
    attention: waiting,
    gate: () => assert.fail('Text input must not load the voice model'),
    memory,
    models: {
      chat: async () => (calls++ === 0 ? '{"action":"work","topic":"工程"}' : '{"action":"reply","text":"可以，继续说。"}'),
    },
    delegate: async () => ({ accepted: true, taskId: 'task-1', sessionId: 'session-1', answer: '我先开始处理。' }),
    notify: (...value) => events.push(value),
    idle: () => 0,
  });
  assert.equal(await chat.run('帮我做一个项目'), '我先开始处理。');
  assert.equal(await chat.run('你还在吗？'), '可以，继续说。');
  chat.taskEvent({ taskId: 'task-1', kind: 'complete', result: { answer: '项目完成。' } });
  assert.equal(events.at(-1)[0], 'task-complete');
  assert.match(events.at(-1)[1].text, /项目完成/);
});

test('step-by-step teaching stays with the main model instead of dispatching work', async (t) => {
  const root = dir(t),
    memory = openMemory(root),
    waiting = attention({ get: () => ({ main: true, asr: true, gate: true }), idle: () => 0, send() {} });
  let delegated = false;
  let calls = 0;
  const chat = dialogue({
    get: () => ({ main: true, asr: true, gate: true }),
    attention: waiting,
    gate: () => assert.fail('Text input must not load the voice model'),
    memory,
    models: { chat: async () => (calls++ === 0 ? '{"action":"reason"}' : '第一步先确认项目入口。') },
    delegate: async () => {
      delegated = true;
      return { accepted: true, taskId: 'unexpected' };
    },
    notify() {},
  });
  const answer = await chat.run('手把手教我怎么整理这个项目');
  assert.equal(delegated, false);
  assert.equal(answer, '第一步先确认项目入口。');
});

test('old non-Latin memories survive compression and can be queried after a restart', async (t) => {
  const root = dir(t),
    m = openMemory(root);
  const topics = ['हैदराबाद', 'مسقط', '函館市', 'Смоленск', '강릉', 'กรุงเทพ'];
  for (const [id, term] of topics.entries()) {
    await m.remember(term + ' #LUNA' + id, 'saved', async () => term);
    for (let i = 0; i < 12; i++) await m.remember('ordinary item ' + i, 'saved', async () => 'general notes');
  }
  const restarted = openMemory(root);
  for (const [id, term] of topics.entries())
    assert.match(JSON.stringify(restarted.build('Reference', term + '?')), new RegExp('#LUNA' + id));
});

test('international follow-ups reuse the available session without overriding a fresh request', () => {
  const s = { id: 'previous', lunadeus: { time: Date.now(), topic: 'report' }, messages: [] };
  for (const text of [
    'Keep going',
    '続けて',
    'Продолжай',
    '계속해줘',
    'تابع',
    'Tiếp tục',
    'Continúa',
    'Mach weiter',
  ]) {
    assert.equal(chooseSession([s], { text }, () => false).selected, s, text);
    assert.equal(chooseSession([s], { text, fresh: true }, () => false).selected, null, text);
  }
});

test('a failed reminder leaves one actionable error and cannot implicitly retry or choose', async () => {
  let now = 0;
  const events = [];
  const a = attention({
    now: () => now,
    idle: () => 0,
    get: () => ({ waitSeconds: 60, notifyTo: 'authorized', offerPhone: true }),
    send: (...event) => events.push(event),
    remote: async () => {
      throw Error('渠道离线');
    },
  });
  const question = a.ask('选择', ['甲', '乙']);
  now = 61000;
  await a.tick();
  await a.tick();
  assert.equal(a.current(), question);
  assert.deepEqual(events.slice(1), [
    ['reminder', { phone: true, away: false, sent: false, error: '提醒未送达，渠道离线' }],
  ]);
});
