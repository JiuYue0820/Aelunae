const test = require('node:test');
const assert = require('node:assert/strict');
const { createSessionScheduleRunner, mergeScheduleMessages, bindScheduleInput, isOrphanedSchedule, waitForScheduleProject } = require('../src/services/session-schedule-runtime');

function fixture(overrides = {}) {
  const state = { sessions: [{ id: 'one', title: 'One', providerId: 'session-model', mode: 'code', messages: [{ id: 'u1', role: 'user', content: 'Only use the report in this session.' }] }, { id: 'two', messages: [] }], settings: {} };
  const locks = new Map(), emitted = [], remembered = [], calls = []; let saved = 0;
  const run = createSessionScheduleRunner({
    getState: () => state, save: () => saved++, isBusy: id => locks.has(id),
    beginRun: id => { const entry = { key: id, controller: new AbortController() }; locks.set(id, entry); return entry; },
    endRun: entry => locks.delete(entry.key), projectFor: async session => 'workspace/' + session.id,
    execute: async input => { calls.push(input); return { content: 'Report summary', activities: [] }; },
    emitResult: payload => emitted.push(payload), remember: payload => remembered.push(payload), ...overrides,
  });
  return { state, locks, emitted, remembered, calls, run, saved: () => saved };
}
const task = () => ({ id: 'task', title: 'Daily report', sessionId: 'one', prompt: 'Summarize the report', enabled: true });
const input = extra => ({ task: task(), runId: 'run', signal: new AbortController().signal, ...extra });

test('scheduled runs use their owning session context and write one summary back there', async () => {
  const f = fixture(); await f.run(input());
  const call = f.calls[0], message = f.state.sessions[0].messages.at(-1);
  assert.equal(call.session.id, 'one'); assert.equal(call.project, 'workspace/one');
  assert.equal(call.session.providerId, 'session-model'); assert.equal(call.session.mode, 'code');
  assert.match(call.messages[0].content, /report in this session/);
  assert.match(call.messages.at(-1).content, /Summarize the report/);
  assert.match(call.instructions, /do not create|不得.*定时/i);
  assert.equal(message.role, 'assistant'); assert.equal(message.scheduleTaskId, 'task'); assert.equal(message.scheduleRunId, 'run');
  assert.match(message.content, /Report summary/); assert.equal(f.state.sessions[1].messages.length, 0);
  assert.equal(f.saved(), 1); assert.deepEqual(f.emitted[0], { sessionId: 'one', message });
  assert.equal(f.remembered.length, 0); assert.equal(f.state.sessions[0].messages.at(-2).id, 'u1');
  assert.equal(f.state.sessions[0].messages.at(-1).content, message.content); assert.equal(f.locks.size, 0);
});

test('scheduled children start while the parent reply is active without releasing its lock', async () => {
  const f = fixture(); f.locks.set('session:one', {});
  await f.run(input());
  assert.equal(f.calls.length, 1); assert.equal(f.emitted.length, 1);
  assert.equal(f.calls[0].owner.key, 'schedule:task');
  assert.equal(f.calls[0].owner.sessionId, 'one');
  assert.equal(f.calls[0].owner.scheduleTaskId, 'task');
  assert.equal(f.locks.has('session:one'), true);
  await f.run(input({ task: { ...task(), sessionId: 'two' } }));
  assert.equal(f.state.sessions[1].messages.at(-1).scheduleTaskId, 'task');
});

test('deleted sessions disable their tasks and do not execute in another session', async () => {
  const f = fixture(), scheduled = { ...task(), sessionId: 'missing' };
  await assert.rejects(f.run(input({ task: scheduled })), /会话.*不存在/);
  assert.equal(scheduled.enabled, false); assert.equal(f.calls.length, 0); assert.equal(f.emitted.length, 0);
});

test('failure and cancellation are visible in their conversation and release its lock', async () => {
  for (const cancelled of [false, true]) {
    const controller = new AbortController();
    const f = fixture({ execute: async () => { if (cancelled) controller.abort(new Error('stopped')); throw new Error('provider unavailable'); } });
    await assert.rejects(f.run(input({ signal: controller.signal })));
    const message = f.state.sessions[0].messages.at(-1);
    assert.equal(message.scheduleStatus, cancelled ? 'cancelled' : 'failed');
    assert.match(message.content, cancelled ? /取消/ : /执行失败/); assert.equal(f.locks.size, 0); assert.equal(f.remembered.length, 0);
  }
});

test('a session deleted during execution does not resurrect after the result arrives', async () => {
  let resolve; const pending = new Promise(done => resolve = done);
  const f = fixture({ execute: async () => pending }); const running = f.run(input());
  await new Promise(done => setImmediate(done)); f.state.sessions = f.state.sessions.filter(session => session.id !== 'one');
  resolve({ content: 'late' }); await running;
  assert.equal(f.state.sessions.length, 1); assert.equal(f.emitted.length, 0); assert.equal(f.saved(), 0);
});

test('a successful late provider reply after cancellation does not become a completed result', async () => {
  let resolve; const pending = new Promise(done => resolve = done), controller = new AbortController();
  const f = fixture({ execute: async () => pending }); const running = f.run(input({ signal: controller.signal }));
  await new Promise(done => setImmediate(done)); controller.abort(new Error('cancelled')); resolve({ content: 'late success' });
  await assert.rejects(running);
  assert.equal(f.state.sessions[0].messages.at(-1).scheduleStatus, 'cancelled');
  assert.doesNotMatch(f.state.sessions[0].messages.at(-1).content, /late success/); assert.equal(f.locks.size, 0);
});

test('a completed run targets the latest session object after renderer snapshots replace it', async () => {
  let resolve; const pending = new Promise(done => resolve = done);
  const f = fixture({ execute: async () => pending }); const running = f.run(input());
  await new Promise(done => setImmediate(done)); const original = f.state.sessions[0];
  f.state.sessions[0] = { ...original, messages: [...original.messages, { id: 'newer', role: 'user', content: 'Preserve this draft too' }] };
  resolve({ content: 'done' }); await running;
  assert.equal(original.messages.length, 1); assert.equal(f.state.sessions[0].messages.at(-2).id, 'newer');
  assert.equal(f.state.sessions[0].messages.at(-1).scheduleRunId, 'run');
  assert.equal(f.remembered.length, 0);
  assert.deepEqual(f.state.sessions[0].messages.map(message => message.id), ['u1', 'newer', 'schedule-run']);
});

test('a lost renderer notification does not turn a persisted scheduled result into a failed run', async () => {
  const f = fixture({ emitResult: () => { throw new Error('renderer closed during delivery'); } });
  const result = await f.run(input());
  assert.equal(result.content, 'Report summary');
  assert.equal(f.state.sessions[0].messages.at(-1).scheduleStatus, 'complete');
  assert.equal(f.saved(), 1);
  assert.equal(f.remembered.length, 0);
  assert.equal(f.locks.size, 0);
});

test('read-only scheduled work does not claim the project write lock', async () => {
  let claims = 0;
  const f = fixture({ claimProject: () => { claims++; throw new Error('project busy'); } });
  await f.run(input());
  assert.equal(claims, 0); assert.equal(f.emitted.length, 1);
});

test('scheduled writers acquire the project lock lazily and contention stays retryable', async () => {
  const f = fixture({ claimProject: () => { throw Object.assign(new Error('project busy'), { busy: true }); }, execute: async ({ acquireProject }) => { await acquireProject(); throw new Error('must not mutate'); } });
  await assert.rejects(f.run(input()), error => error.busy === true);
  assert.equal(f.locks.size, 0); assert.equal(f.emitted.length, 0); assert.equal(f.saved(), 0);
});

test('stale renderer snapshots preserve only missing server-owned schedule results', () => {
  const result = { id: 'result', role: 'assistant', content: 'summary', scheduleTaskId: 'task', time: '2026-11-15T12:00:00Z' };
  const saved = [{ id: 'deleted', role: 'user', content: 'Deleted ordinary message' }, result];
  assert.deepEqual(mergeScheduleMessages([{ id: 'new', role: 'user', content: 'new' }], saved).map(message => message.id), ['result', 'new']);
  assert.equal(mergeScheduleMessages([result], saved).length, 1);
  assert.deepEqual(mergeScheduleMessages([], [{ id: 'normal', role: 'assistant', content: 'old' }]), []);
});

test('a schedule result tied with a newly saved user message stays after that turn boundary', () => {
  const time = '2026-12-11T09:00:00.000Z';
  const result = { id: 'result', role: 'assistant', content: 'late result', scheduleTaskId: 'task', time };
  const user = { id: 'user', role: 'user', content: 'current request', time };
  assert.deepEqual(mergeScheduleMessages([user], [result]).map(message => message.id), ['user', 'result']);
});

test('deleting a session also cancels manually running tasks which were already paused', () => {
  assert.equal(isOrphanedSchedule({ sessionId: 'gone', enabled: false, running: true }, [{ id: 'kept' }]), true);
  assert.equal(isOrphanedSchedule({ sessionId: 'gone', enabled: false, running: false }, []), false);
  assert.equal(isOrphanedSchedule({ sessionId: 'kept', enabled: true, running: true }, [{ id: 'kept' }]), false);
  assert.equal(isOrphanedSchedule({ enabled: false, status: 'needs_binding' }, []), false);
});

test('legacy unowned schedules require explicit user binding and cannot move an owned task', () => {
  const legacy = { id: 'old', status: 'needs_binding' }, owned = { id: 'owned', sessionId: 'one' };
  assert.deepEqual(bindScheduleInput({ id: 'old', sessionId: 'one' }, 'one', () => legacy), { id: 'old', sessionId: 'one' });
  assert.throws(() => bindScheduleInput({ id: 'old' }, 'one', () => legacy), /明确.*会话/);
  assert.throws(() => bindScheduleInput({ id: 'owned', sessionId: 'two' }, 'two', () => owned), /不属于/);
  assert.deepEqual(bindScheduleInput({ id: 'owned' }, 'one', () => owned), { id: 'owned', sessionId: 'one' });
  assert.deepEqual(bindScheduleInput({ prompt: 'new' }, 'one', () => { throw new Error('must not look up a new task'); }), { prompt: 'new', sessionId: 'one' });
});

test('scheduled results stay in their own conversation without character capture', async () => {
  const f = fixture({ beginRun: key => ({ key, controller: new AbortController(), memoryEpoch: 17 }) });
  await f.run(input()); assert.equal(f.remembered.length, 0);
});

test('scheduled project locking waits without replaying work and aborts promptly', async () => {
  let blocked = true, claims = 0, notices = 0;
  const controller = new AbortController();
  const waiting = waitForScheduleProject(() => { claims++; if (blocked) throw Object.assign(new Error('busy'), { busy: true }); return 'locked'; }, controller.signal, () => notices++);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(claims, 1); blocked = false; assert.equal(await waiting, 'locked'); assert.equal(notices, 1);
  const cancelled = new AbortController();
  const pending = waitForScheduleProject(() => { throw Object.assign(new Error('busy'), { busy: true }); }, cancelled.signal);
  cancelled.abort(new Error('stop')); await assert.rejects(pending, /stop|abort/i);
  await assert.rejects(waitForScheduleProject(() => { throw new Error('unexpected'); }, controller.signal), /unexpected/);
});

test('scheduled child context stays fixed while waiting for a project writer', async () => {
  let releaseProject, captured;
  const projectWait = new Promise(resolve => { releaseProject = resolve; });
  const f = fixture({
    projectFor: async () => { await projectWait; return 'workspace/one'; },
    execute: async call => { captured = call.messages; return { content: 'done' }; },
  });
  const pending = f.run(input());

  f.state.sessions[0].messages[0].content = 'Edited while waiting';
  f.state.sessions[0].messages.push({ id: 'other-schedule', role: 'assistant', content: 'Unrelated result', scheduleTaskId: 'other-task' });
  releaseProject();
  await pending;

  assert.deepEqual(captured.map(message => message.id), ['u1', 'schedule-input-run']);
  assert.equal(captured[0].content, 'Only use the report in this session.');
});
