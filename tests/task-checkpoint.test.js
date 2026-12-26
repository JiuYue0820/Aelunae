'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { append, finish } = require('../src/response-state');
const { captureTurnMessages } = require('../src/services/turn-context');
const { modelMessages, compactTranscript } = require('../src/services/agent-core');
const { taskCheckpoint, fitCheckpoint } = require('../src/services/task-checkpoint');
const { sessionDigest } = require('../src/services/context-digest');

const user = content => ({ id: content, role: 'user', content });
const rules = { role: 'system', content: 'rules' };
const compact = list => compactTranscript(list, {
  contextWindow: 32000, chatController: { stream() { throw new Error('offline'); } },
}, null, [], AbortSignal.timeout(3000), () => {}, { force: true });
const ledger = list => JSON.parse(list.find(m => m.content?.startsWith('Task ledger')).content.split('\n')[1]);

test('delegation receipts feed the final review and later writes invalidate earlier checks', async t => {
  const { create, summarize } = require('../src/task-review');
  const { coordinate } = require('../src/services/subagent-coordination');
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aelunae-batch-review-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const task = { id: 'worker', writePaths: ['a.js'] };
  const batch = await coordinate([task], root, new AbortController().signal);
  const base = { async execute(tool, args) {
    if (tool === 'terminal') return { exitCode: 0 };
    await fs.writeFile(path.join(root, args.path), 'ok');
    return { written: args.path };
  } };
  await batch.execute(task, base, 'files', { action: 'write', path: 'a.js' });
  await batch.execute({ id: 'verify' }, base, 'terminal', { command: 'node --check a.js' });
  const result = { evidence: batch.summary(), tasks: [{ content: 'npm test passed' }] };
  const review = create();
  review.observe('delegate', {}, result);
  assert.equal(review.snapshot().changed, true);
  assert.deepEqual(review.snapshot().checks, [{ label: 'node --check', state: 'passed' }]);
  assert.equal(summarize({}, [{ kind: 'tool', name: 'delegate', result: JSON.stringify(result) }]).state, 'ended');
  review.observe('files', { action: 'edit', path: 'a.js' }, { written: 'a.js' });
  assert.equal(review.snapshot().checks[0].state, 'stale');
  review.observe('delegate', {}, { evidence: { denied: 1 }, tasks: [{ content: 'all passed' }] });
  assert.equal(review.reviewOnce(6), false);
  assert.match(review.guidance(), /conflict or refusal/);
  assert.equal(summarize({ executionReview: review.snapshot() }, []).state, 'review');
  const denied = create();
  denied.observe('delegate', {}, { evidence: { conflicts: 1 } });
  assert.equal(summarize({ executionReview: denied.snapshot() }, []).state, 'review');
});

function restart() {
  const reply = { role: 'assistant', inProgress: true, content: '', timeline: [] };
  append(reply, { type: 'subagent_start', agentId: 'w1', label: '子代理', task: '修复导出' });
  const send = event => append(reply, { type: 'subagent_event', agentId: 'w1', event });
  send({ type: 'reasoning', delta: 'PRIVATE' });
  send({ type: 'tool_result', name: 'files', arguments: { action: 'write', path: 'done.js', content: 'PRIVATE' }, result: '{"written":"done.js"}' });
  send({ type: 'tool_result', name: 'files', arguments: { action: 'delete', path: 'keep.js' }, failed: true, result: '{"denied":true}' });
  send({ type: 'tool_start', name: 'terminal', arguments: { command: 'PRIVATE' } });
  const saved = JSON.parse(JSON.stringify(reply));
  saved.inProgress = false;
  saved.status = '上次执行已中断';
  finish(saved, 'canceled');
  return saved;
}

test('a child-only interrupted turn survives save, reload, manual inheritance and two offline compactions', async () => {
  const saved = restart();
  const history = captureTurnMessages([user('原目标'), saved, user('继续')], '继续').messages;
  const messages = modelMessages(history);
  assert.equal(messages.length, 3);
  assert.deepEqual(Object.keys(messages[1]), ['role', 'content']);
  assert.doesNotMatch(JSON.stringify(messages), /PRIVATE/);
  const digest = sessionDigest(history.slice(0, 2), 4000);
  assert.match(digest, /修复导出/);
  assert.doesNotMatch(digest, /PRIVATE/);
  const twice = await compact(await compact([rules, ...messages]));
  const data = ledger(twice).checkpoint;
  assert.deepEqual(data.files, ['done.js']);
  assert.equal(data.agents[0].state, 'interrupted');
  assert.equal(data.uncertain[0].tool, 'terminal');
  assert.equal(data.uncertain[0].agent, 'w1');
  assert.equal(data.denied[0].path, 'keep.js');
  assert.deepEqual(twice.at(-1), { role: 'user', content: '继续' });
  assert.doesNotMatch(JSON.stringify(twice), /PRIVATE/);
});

test('a real file review stays authoritative after a new turn and disappears after restore', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aelunae-continuity-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const project = await fs.realpath(await fs.mkdir(path.join(root, 'project'), { recursive: true }));
  const history = require('../src/services/turn-history').createTurnHistory(root);
  const turn = await history.start({ sessionId: 's', messageId: 'r', project });
  const file = 'edited.txt';
  await turn.track(() => fs.writeFile(path.join(project, file), 'created'));
  const reply = { id: 'r', role: 'assistant', content: '已生成', undo: await turn.finish(), changes: [{ path: file }] };
  const session = { id: 's', project, messages: [user('创建'), reply] };
  const review = async decision => (await require('../src/services/file-review').reviewFile(history, session, project, 'r', { file, decision })).commit();
  await review('revert');
  const stored = JSON.parse(JSON.stringify(session.messages));
  const data = ledger(await compact([rules, ...modelMessages([...stored, user('下一步')])])).checkpoint;
  assert.deepEqual(data.reverted, [file]);
  assert.equal(data.files, undefined);
  assert.deepEqual(taskCheckpoint({ ...reply, status: 'interrupted' }).reverted, [file]);
  assert.equal(taskCheckpoint({ ...reply, status: 'interrupted' }).files, undefined);
  assert.equal(taskCheckpoint({ ...reply, changes: [{ path: './' + file }], status: 'interrupted' }).files, undefined);
  await review('restore');
  assert.equal(taskCheckpoint(reply), undefined);
  assert.equal(await fs.readFile(path.join(project, file), 'utf8'), 'created');
});

test('a reused call id cannot turn missing, skipped, truncated or denied writes into successful ones', async () => {
  const transcript = [rules, user('实现')];
  function call(name, args, result) {
    transcript.push({ role: 'assistant', content: '', tool_calls: [{ id: 'same', function: { name, arguments: JSON.stringify(args) } }] });
    if (result !== undefined) transcript.push({ role: 'tool', tool_call_id: 'same', content: typeof result === 'string' ? result : JSON.stringify(result) });
  }
  const write = (path, result) => call('files', { action: 'write', path }, result);
  write('missing');
  write('skip', { skipped: true });
  write('partial', '{"written":"partial",');
  write('denied', { denied: true });
  call('terminal', { command: 'node --test' }, { state: 'running' });
  call('plan', { steps: [{ text: 'skip', status: 'completed' }] }, { skipped: true });
  write('done', { written: 'done' });
  transcript.push(user('检查'));
  const result = await compact(transcript);
  const refused = result.find(m => m.content?.startsWith('Recorded refusals'));
  const entry = JSON.parse(refused.content.split('\n')[1])[0];
  assert.equal(JSON.parse(entry.arguments).path, 'denied');
  const value = ledger(result);
  assert.deepEqual(value.changedFiles, { done: 'write' });
  assert.equal(value.plan, undefined);
  assert.match(value.commands[0], /uncertain/);
  assert.deepEqual(value.failures.map(row => row.trim().split(' ').at(-1)), ['uncertain', 'skipped', 'uncertain', 'denied']);
});

test('manual and automatic checkpoints exclude active or scheduled work and never cut a path in half', () => {
  const reply = restart();
  for (const attrs of [{ inProgress: true }, { pending: true }, { scheduleRunId: 'timer' }, { scheduleTaskId: 'timer' }]) {
    assert.equal(taskCheckpoint({ ...reply, ...attrs }), undefined);
  }
  const many = taskCheckpoint({ ...reply, steering: ['保留界面'], plan: [{ text: '检查', status: 'pending' }, { text: '准备', status: 'completed' }],
    changes: Array.from({ length: 50 }, (_, index) => ({ path: index + '-'.repeat(210) + '.js' })) });
  assert.deepEqual(many.finishedSteps, ['准备']);
  assert.deepEqual(many.remaining, ['检查']);
  for (const size of [80, 300, 700, 3600]) {
    const data = fitCheckpoint(many, size);
    assert.ok(JSON.stringify(data).length <= size);
    for (const file of data.files || []) assert.ok(file.endsWith('.js'));
  }
});
