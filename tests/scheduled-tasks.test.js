const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createScheduledTasks, normalizeSchedule, nextRun, describe } = require('../src/services/scheduled-tasks');

const hostZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

test('second intervals and daily seconds preserve exact next run times', () => {
  const from = new Date(2026, 10, 15, 12, 0, 1, 250).getTime();
  const interval = normalizeSchedule({ type: 'interval', seconds: 5 });
  assert.deepEqual(interval, { type: 'interval', seconds: 5 });
  assert.equal(nextRun(interval, from).getTime(), from + 5000);
  assert.equal(describe(interval), '每 5 秒');
  const daily = normalizeSchedule({ type: 'daily', time: '12:00:07', days: [] });
  assert.equal(nextRun(daily, from).getTime(), new Date(2026, 10, 15, 12, 0, 7).getTime());
  assert.equal(describe(daily), '每天 12:00:07 · ' + hostZone);
  for (const seconds of [0, 1.5, 604801, NaN]) assert.throws(() => normalizeSchedule({ type: 'interval', seconds }));
  assert.throws(() => normalizeSchedule({ type: 'interval', seconds: 5, minutes: 1 }));
  assert.throws(() => normalizeSchedule({ type: 'daily', time: '12:00:60' }));
});

test('relative once delays use the host save clock and persist an absolute second timestamp', t => {
  const clock = Date.parse('2026-11-15T12:00:00.125Z');
  const root = tmpRoot(), svc = createScheduledTasks({ root, now: () => clock, run: async () => ({ content: '' }) });
  t.after(() => svc.dispose());
  const task = svc.save({ sessionId: 'seconds', prompt: 'after five seconds', schedule: { type: 'once', delaySeconds: 5 } }).tasks[0];
  assert.deepEqual(task.schedule, { type: 'once', at: new Date(clock + 5000).toISOString(), timeZone: hostZone });
  assert.equal(task.nextAt, task.schedule.at);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'schedules.json'), 'utf8')).tasks[0].schedule, task.schedule);
  assert.throws(() => normalizeSchedule({ type: 'once', at: new Date(clock + 5000).toISOString(), delaySeconds: 5 }, clock));
  for (const delaySeconds of [0, 1.5, 604801]) assert.throws(() => normalizeSchedule({ type: 'once', delaySeconds }, clock));
});

test('started scheduler runs a five-second task at its exact due timestamp without startup or poll delay', async t => {
  const clock = Date.parse('2026-11-15T12:00:00.125Z'), calls = [];
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: clock });
  const svc = createScheduledTasks({ root: tmpRoot(), run: async () => { calls.push(Date.now()); return { content: 'done' }; } });
  t.after(() => svc.dispose());
  svc.start();
  svc.save({ sessionId: 'seconds', prompt: 'five seconds', schedule: { type: 'once', delaySeconds: 5 } });
  t.mock.timers.tick(4999); await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, []);
  t.mock.timers.tick(1); await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, [clock + 5000]);
  assert.equal(svc.list().tasks[0].status, 'complete');
  assert.equal(svc.list().tasks[0].enabled, false);
});

test('saving an earlier task rearms the deadline and disposal clears its pending timeout', async t => {
  const clock = Date.parse('2026-11-15T12:00:00Z'), calls = [];
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: clock });
  const svc = createScheduledTasks({ root: tmpRoot(), run: async ({ task }) => { calls.push(task.prompt); return { content: '' }; } });
  t.after(() => svc.dispose()); svc.start();
  svc.save({ sessionId: 'seconds', prompt: 'later', schedule: { type: 'once', delaySeconds: 30 } });
  t.mock.timers.tick(1000);
  svc.save({ sessionId: 'other', prompt: 'earlier', schedule: { type: 'once', delaySeconds: 1 } });
  t.mock.timers.tick(1000); await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['earlier']);
  svc.dispose(); t.mock.timers.tick(30000); await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['earlier']);
});

test('wake retries a due waiting task as soon as the session releases instead of waiting a minute', async t => {
  let clock = Date.parse('2026-11-15T12:00:00Z'), busy = true, calls = 0;
  const svc = createScheduledTasks({ root: tmpRoot(), now: () => clock, run: async () => {
    calls++; if (busy) throw Object.assign(new Error('busy'), { busy: true }); return { content: 'done' };
  } });
  t.after(() => svc.dispose());
  const task = svc.save({ sessionId: 'seconds', prompt: 'five seconds', schedule: { type: 'once', delaySeconds: 5 } }).tasks[0];
  clock += 5000; await svc.tick();
  assert.equal(svc.detail(task.id).status, 'waiting');
  assert.equal(Date.parse(svc.detail(task.id).nextAt), clock + 1000);
  busy = false; await svc.wake();
  assert.equal(calls, 2); assert.equal(svc.detail(task.id).status, 'complete');
  assert.equal(svc.detail(task.id).history.length, 1);
});

test('future one-shot deadlines beyond the native timer limit never overflow to an immediate run', async t => {
  const clock = Date.parse('2026-11-15T12:00:00Z'), calls = [];
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: clock });
  const svc = createScheduledTasks({ root: tmpRoot(), run: async () => { calls.push(Date.now()); return { content: '' }; } });
  t.after(() => svc.dispose()); svc.start();
  svc.save({ sessionId: 'future', prompt: 'next year', schedule: { type: 'once', at: '2027-11-15T12:00:00Z' } });
  t.mock.timers.tick(2147483647); await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, []);
});

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'aelunae-schedules-'));
}

test('normalizeSchedule validates interval bounds', () => {
  assert.deepEqual(normalizeSchedule({ type: 'interval', minutes: 60 }), { type: 'interval', minutes: 60 });
  assert.deepEqual(normalizeSchedule({ type: 'interval', minutes: 1 }), { type: 'interval', minutes: 1 });
  assert.throws(() => normalizeSchedule({ type: 'interval', minutes: 0 }));
  assert.throws(() => normalizeSchedule({ type: 'interval', minutes: 99999 }));
});

test('normalizeSchedule validates daily time and dedupes/sorts days', () => {
  assert.deepEqual(normalizeSchedule({ type: 'daily', time: '09:30', days: [3, 1, 1] }), { type: 'daily', time: '09:30', days: [1, 3], timeZone: hostZone });
  assert.deepEqual(normalizeSchedule({ type: 'daily', time: '09:30', days: [0, 1, 2, 3, 4, 5, 6] }).days, []);
  assert.throws(() => normalizeSchedule({ type: 'daily', time: '9:30' }));
  assert.throws(() => normalizeSchedule({ type: 'daily', time: '25:00' }));
});

test('normalizeSchedule validates once timestamp', () => {
  const result = normalizeSchedule({ type: 'once', at: '2026-01-01T00:00:00.000Z' });
  assert.equal(result.type, 'once');
  assert.throws(() => normalizeSchedule({ type: 'once', at: 'not-a-date' }));
  assert.throws(() => normalizeSchedule({}));
});

test('nextRun for interval schedules from last run or now', () => {
  const schedule = normalizeSchedule({ type: 'interval', minutes: 60 });
  const from = Date.parse('2026-01-01T00:00:00.000Z');
  assert.equal(nextRun(schedule, from, null).getTime(), from + 60 * 60000);
  const lastAt = new Date(from - 30 * 60000).toISOString();
  assert.equal(nextRun(schedule, from, lastAt).getTime(), from + 30 * 60000);
});

test('nextRun for once schedules returns null after the time has passed', () => {
  const schedule = normalizeSchedule({ type: 'once', at: '2026-01-01T00:00:00.000Z' });
  assert.equal(nextRun(schedule, Date.parse('2025-12-31T00:00:00.000Z')).toISOString(), '2026-01-01T00:00:00.000Z');
  assert.equal(nextRun(schedule, Date.parse('2026-01-02T00:00:00.000Z')), null);
});

test('nextRun for daily schedules respects weekday filters', () => {
  const schedule = normalizeSchedule({ type: 'daily', time: '09:00', days: [1] });
  const base = new Date(2026, 0, 1, 10, 0, 0);
  const next = nextRun(schedule, base.getTime());
  assert.equal(next.getDay(), 1);
  assert.ok(next.getTime() > base.getTime());
});

test('describe produces readable Chinese summaries', () => {
  assert.equal(describe(normalizeSchedule({ type: 'interval', minutes: 120 })), '每 2 小时');
  assert.equal(describe(normalizeSchedule({ type: 'interval', minutes: 90 })), '每 90 分钟');
  assert.ok(describe(normalizeSchedule({ type: 'daily', time: '09:00', days: [] })).includes('每天'));
  assert.ok(describe(normalizeSchedule({ type: 'daily', time: '09:00', days: [1, 2] })).includes('每周'));
});

test('save persists a task and computes nextAt', async () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const svc = createScheduledTasks({ root, run: async () => ({ content: 'ok' }), now: () => now });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '每天汇总', schedule: { type: 'interval', minutes: 60 } });
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].enabled, true);
  assert.equal(new Date(tasks[0].nextAt).getTime(), now + 60 * 60000);
  svc.dispose();
});

test('reload recovers interrupted tasks and reloads persisted state', async () => {
  const root = tmpRoot();
  const now = Date.parse('2026-01-01T00:00:00.000Z');
  const file = path.join(root, 'schedules.json');
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ tasks: [{ id: 'a1', sessionId: 'session-a', title: '测试', prompt: '测试', project: '', execution: 'plan',
    schedule: { type: 'interval', minutes: 60 }, enabled: true, status: 'running', history: [{ id: 'h1', status: 'running', startedAt: new Date(now).toISOString() }] }] }));
  const svc = createScheduledTasks({ root, run: async () => ({ content: 'ok' }), now: () => now });
  const { tasks } = svc.list();
  assert.equal(tasks[0].status, 'interrupted');
  svc.dispose();
});

test('corrupt state file is renamed aside instead of crashing', () => {
  const root = tmpRoot();
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, 'schedules.json'), 'not json');
  const svc = createScheduledTasks({ root, run: async () => ({ content: 'ok' }) });
  assert.deepEqual(svc.list().tasks, []);
  svc.dispose();
});

test('tick runs a due task and advances its nextAt', async () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const calls = [];
  const svc = createScheduledTasks({ root, run: async ({ task }) => { calls.push(task.id); return { content: 'done', activities: [] }; }, now: () => now });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '每小时', schedule: { type: 'interval', minutes: 60 } });
  now += 61 * 60000;
  await svc.tick();
  assert.equal(calls.length, 1);
  const after = svc.list().tasks[0];
  assert.equal(after.status, 'complete');
  assert.equal(after.runs, 1);
  assert.equal(new Date(after.nextAt).getTime(), now + 60 * 60000);
  svc.dispose();
});

test('tick does nothing when no task is due', async () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const calls = [];
  const svc = createScheduledTasks({ root, run: async () => { calls.push(1); return { content: '' }; }, now: () => now });
  svc.save({ sessionId: 'session-a', prompt: '每小时', schedule: { type: 'interval', minutes: 60 } });
  await svc.tick();
  assert.equal(calls.length, 0);
  svc.dispose();
});

test('a once task disables itself after running', async () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const svc = createScheduledTasks({ root, run: async () => ({ content: 'done' }), now: () => now });
  svc.save({ sessionId: 'session-a', prompt: '单次', schedule: { type: 'once', at: new Date(now + 60000).toISOString() } });
  now += 2 * 60000;
  await svc.tick();
  const after = svc.list().tasks[0];
  assert.equal(after.status, 'complete');
  assert.equal(after.enabled, false);
  assert.equal(after.nextAt, null);
  svc.dispose();
});

test('busy agent transitions task to waiting and retries later without consuming history', async () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const svc = createScheduledTasks({ root, run: async () => { throw Object.assign(new Error('忙'), { busy: true }); }, now: () => now });
  svc.save({ sessionId: 'session-a', prompt: '忙碌测试', schedule: { type: 'interval', minutes: 60 } });
  now += 61 * 60000;
  await svc.tick();
  const after = svc.list().tasks[0];
  assert.equal(after.status, 'waiting');
  assert.equal(after.runs, 0);
  assert.equal(new Date(after.nextAt).getTime(), now + 1000);
  svc.dispose();
});

test('run failure marks task failed and keeps history entry', async () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const svc = createScheduledTasks({ root, run: async () => { throw new Error('坏了'); }, now: () => now });
  svc.save({ sessionId: 'session-a', prompt: '会失败', schedule: { type: 'interval', minutes: 60 } });
  now += 61 * 60000;
  await svc.tick();
  const after = svc.list().tasks[0];
  assert.equal(after.status, 'failed');
  assert.equal(after.runs, 1);
  assert.equal(after.error, '坏了');
  svc.dispose();
});

test('runNow executes immediately regardless of schedule', async () => {
  const root = tmpRoot();
  const calls = [];
  const svc = createScheduledTasks({ root, run: async ({ task }) => { calls.push(task.id); return { content: 'ok' }; } });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '手动触发', schedule: { type: 'interval', minutes: 500 } });
  await new Promise(resolve => { svc.runNow(tasks[0].id); setTimeout(resolve, 20); });
  assert.equal(calls.length, 1);
  svc.dispose();
});

test('runNow refuses when another task is already active', async () => {
  const root = tmpRoot();
  let release;
  const svc = createScheduledTasks({ root, run: () => new Promise(resolve => { release = resolve; }) });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '长任务', schedule: { type: 'interval', minutes: 500 } });
  svc.runNow(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.throws(() => svc.runNow(tasks[0].id), /该会话已有定时任务在执行/);
  release?.({ content: 'done' });
  svc.dispose();
});

test('cancel aborts an active run', async () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: ({ signal }) => new Promise((resolve, reject) => { signal.addEventListener('abort', () => reject(signal.reason)); }) });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '可取消', schedule: { type: 'interval', minutes: 500 } });
  svc.runNow(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  svc.cancel(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  const after = svc.list().tasks[0];
  assert.equal(after.status, 'cancelled');
  svc.dispose();
});

test('cancel on an inactive task throws', () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }) });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '闲置', schedule: { type: 'interval', minutes: 60 } });
  assert.throws(() => svc.cancel(tasks[0].id), /任务未在执行/);
  svc.dispose();
});

test('approval flow resolves via answer', async () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async ({ ask }) => { const result = await ask({ type: 'approval', tool: 'terminal' }); return { content: result.approved ? 'yes' : 'no' }; } });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '需要审批', schedule: { type: 'interval', minutes: 500 } });
  svc.runNow(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  const pending = svc.list().approvals;
  assert.equal(pending.length, 1);
  svc.answer(pending[0].id, { approved: true });
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(svc.list().tasks[0].lastResult, 'yes');
  svc.dispose();
});

test('approval auto-denies after the timeout elapses', async () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, approvalTimeout: 20, run: async ({ ask }) => { const result = await ask({ type: 'approval', tool: 'terminal' }); return { content: result.approved ? 'yes' : 'no' }; } });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '超时审批', schedule: { type: 'interval', minutes: 500 } });
  svc.runNow(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.equal(svc.list().tasks[0].lastResult, 'no');
  svc.dispose();
});

test('changing the composer mode releases permitted scheduled approvals but keeps questions pending', async t => {
  const svc = createScheduledTasks({ root: tmpRoot(), run: async ({ task, ask }) => {
    const value = await ask(task.prompt === 'question' ? { type: 'question', tool: 'ask_user', question: 'Which folder?' } : { type: 'approval', tool: 'files', arguments: { action: 'write', path: 'output.txt' } });
    return { content: value.approved ? 'approved' : value.text };
  } });
  t.after(() => svc.dispose());
  const approval = svc.save({ sessionId: 'one', prompt: 'approval', schedule: { type: 'interval', minutes: 1 } }).tasks[0];
  const question = svc.save({ sessionId: 'two', prompt: 'question', schedule: { type: 'interval', minutes: 1 } }).tasks.find(task => task.prompt === 'question');
  svc.runNow(approval.id); svc.runNow(question.id);
  assert.equal(svc.list().approvals.length, 2);
  svc.applyMode('ask');
  assert.equal(svc.list().approvals.length, 2);
  svc.applyMode('all'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(svc.list('one').tasks[0].lastResult, 'approved');
  assert.equal(svc.list().approvals.length, 1);
  assert.equal(svc.list().approvals[0].taskId, question.id);
  svc.answer(svc.list().approvals[0].id, { text: 'chosen-folder' });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(svc.list('two').tasks[0].lastResult, 'chosen-folder');
});

test('answer on an unknown approval id throws', () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }) });
  assert.throws(() => svc.answer('missing', { approved: true }), /审批已过期/);
  svc.dispose();
});

test('remove deletes a task and refuses while active', async () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: ({ signal }) => new Promise((resolve, reject) => { signal.addEventListener('abort', () => reject(signal.reason)); }) });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '删除测试', schedule: { type: 'interval', minutes: 500 } });
  svc.runNow(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.throws(() => svc.remove(tasks[0].id), /任务执行中/);
  svc.cancel(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  const { tasks: after } = svc.remove(tasks[0].id);
  assert.equal(after.length, 0);
  svc.dispose();
});

test('enable toggle recomputes nextAt and refuses stale once schedules', () => {
  const root = tmpRoot();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }), now: () => now });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '切换', schedule: { type: 'once', at: new Date(now + 60000).toISOString() } });
  svc.enable(tasks[0].id, false);
  assert.equal(svc.list().tasks[0].enabled, false);
  now += 2 * 60000;
  assert.throws(() => svc.enable(tasks[0].id, true), /已过期/);
  svc.dispose();
});

test('save rejects a once schedule already in the past', () => {
  const root = tmpRoot();
  const now = Date.parse('2026-01-01T00:00:00.000Z');
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }), now: () => now });
  assert.throws(() => svc.save({ sessionId: 'session-a', prompt: '过期', schedule: { type: 'once', at: new Date(now - 60000).toISOString() } }), /需晚于当前时间/);
  svc.dispose();
});

test('save ignores task project paths because the session owns its workspace', () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }) });
  const saved = svc.save({ sessionId: 'session-a', prompt: '目录测试', project: path.join(root, 'missing'), schedule: { type: 'interval', minutes: 60 } });
  assert.equal(saved.tasks[0].project, undefined);
  svc.dispose();
});

test('detail returns the full task including history', async () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async () => ({ content: 'full detail' }) });
  const { tasks } = svc.save({ sessionId: 'session-a', prompt: '详情', schedule: { type: 'interval', minutes: 500 } });
  svc.runNow(tasks[0].id);
  await new Promise(resolve => setTimeout(resolve, 10));
  const detail = svc.detail(tasks[0].id);
  assert.equal(detail.history[0].content, 'full detail');
  svc.dispose();
});

test('detail throws for an unknown id', () => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }) });
  assert.throws(() => svc.detail('nope'), /定时任务不存在/);
  svc.dispose();
});

test('a failed start checkpoint leaves no phantom run and retries a due task when storage recovers', async t => {
  const root = tmpRoot(), file = path.join(root, 'schedules.json'), blocked = file + '.tmp';
  let clock = Date.parse('2026-11-15T12:00:00Z'), calls = 0;
  const svc = createScheduledTasks({ root, now: () => clock, run: async () => { calls++; return { content: 'done' }; } });
  t.after(() => {
    svc.dispose();
    if (fs.existsSync(blocked)) fs.rmdirSync(blocked);
    fs.unlinkSync(file); fs.rmdirSync(root);
  });
  const task = svc.save({ sessionId: 'owner', prompt: 'check', schedule: { type: 'once', delaySeconds: 5 } }).tasks[0];
  fs.mkdirSync(blocked);
  assert.throws(() => svc.runNow(task.id));
  assert.equal(svc.list().tasks[0].running, false);
  assert.deepEqual(svc.detail(task.id).history, []);
  clock += 5000;
  await svc.tick();
  const failed = svc.list().tasks[0];
  assert.equal(calls, 0);
  assert.equal(failed.running, false);
  assert.ok(failed.error);
  assert.ok(Date.parse(failed.nextAt) > clock);
  assert.deepEqual(svc.detail(task.id).history, []);
  fs.rmdirSync(blocked);
  clock = Date.parse(failed.nextAt);
  await svc.tick();
  assert.equal(calls, 1);
  assert.deepEqual(svc.detail(task.id).history.map(run => run.status), ['complete']);
  assert.equal(svc.list().tasks[0].enabled, false);
});

test('window schedules keep a fixed local-time grid and stop at the end', () => {
  const schedule = normalizeSchedule({ type: 'window', start: '12:00', end: '22:00', minutes: 45, days: [1, 1, 3] });
  assert.deepEqual(schedule, { type: 'window', start: '12:00', end: '22:00', minutes: 45, days: [1, 3], timeZone: hostZone });
  const monday = new Date(2026, 10, 16, 12, 1);
  assert.equal(nextRun(schedule, monday).getTime(), new Date(2026, 10, 16, 12, 45).getTime());
  assert.equal(nextRun(schedule, new Date(2026, 10, 16, 21, 50)).getTime(), new Date(2026, 10, 18, 12, 0).getTime());
  assert.match(describe(schedule), /12:00.*22:00/);
  assert.throws(() => normalizeSchedule({ type: 'window', start: '12:00', end: '12:00', minutes: 60 }));
});

test('overnight window weekdays belong to the start date and include midnight slots', () => {
  const schedule = normalizeSchedule({ type: 'window', start: '22:00', end: '02:00', minutes: 60, days: [1] });
  assert.equal(nextRun(schedule, new Date(2026, 10, 17, 0, 1)).getTime(), new Date(2026, 10, 17, 1, 0).getTime());
  assert.equal(nextRun(schedule, new Date(2026, 10, 17, 2, 0)).getTime(), new Date(2026, 10, 23, 22, 0).getTime());
});

test('window schedules skip missing local slots and never catch up past the wall-clock end on DST days', t => {
  const root = tmpRoot();
  const file = path.join(root, 'schedules.json');
  t.after(() => { if (fs.existsSync(file)) fs.unlinkSync(file); fs.rmdirSync(root); });
  const { execFileSync } = require('node:child_process');
  const code = `
    const assert = require('node:assert/strict');
    const { createScheduledTasks, normalizeSchedule, nextRun } = require(process.argv[1]);
    const window = (start, end, minutes) => normalizeSchedule({ type: 'window', start, end, minutes });
    const next = (schedule, after) => nextRun(schedule, Date.parse(after))?.toISOString();
    assert.equal(next(window('02:30', '03:15', 30), '2026-03-29T00:59:59Z'), '2026-03-29T01:00:00.000Z');
    assert.equal(next(window('02:10', '02:50', 20), '2026-03-29T00:00:00Z'), '2026-03-30T00:10:00.000Z');
    assert.equal(next(window('01:20', '03:20', 30), '2026-03-29T00:50:00Z'), '2026-03-29T01:20:00.000Z');
    assert.equal(next(window('02:15', '02:45', 15), '2026-10-25T00:45:00Z'), '2026-10-26T01:15:00.000Z');
    (async () => {
      let clock = Date.parse('2026-03-29T00:49:00Z'), runs = 0;
      const svc = createScheduledTasks({ root: process.argv[2], now: () => clock, run: async () => { runs++; } });
      try {
        const task = svc.save({ sessionId: 'dst', prompt: 'poll', schedule: window('01:50', '02:30', 10) }).tasks[0];
        assert.equal(task.nextAt, '2026-03-29T00:50:00.000Z');
        clock = Date.parse('2026-03-29T01:05:00Z');
        await svc.tick();
        assert.equal(runs, 0);
        assert.equal(svc.detail(task.id).nextAt, '2026-03-29T23:50:00.000Z');
        clock = Date.parse('2026-03-29T00:59:59Z');
        svc.save({ sessionId: 'post-jump', prompt: 'poll', schedule: window('02:30', '03:15', 30) });
        clock = Date.parse('2026-03-29T01:00:00Z');
        await svc.tick();
        assert.equal(runs, 1);
      } finally { svc.dispose(); }
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `;
  execFileSync(process.execPath, ['-e', code, require.resolve('../src/services/scheduled-tasks'), root], {
    env: { ...process.env, TZ: 'Europe/Vienna' }, stdio: ['ignore', 'pipe', 'pipe'], timeout: 10000,
  });
});

test('tasks require session ownership, filter lists and never silently bind legacy tasks', t => {
  const root = tmpRoot();
  const svc = createScheduledTasks({ root, run: async () => ({ content: '' }) });
  t.after(() => svc.dispose());
  assert.throws(() => svc.save({ prompt: 'orphan', schedule: { type: 'interval', minutes: 5 } }), /会话/);
  assert.throws(() => svc.save({ sessionId: 123, prompt: 'bad owner', schedule: { type: 'interval', minutes: 5 } }), /会话/);
  svc.save({ sessionId: 'one', prompt: 'one', schedule: { type: 'interval', minutes: 5 } });
  svc.save({ sessionId: 'two', prompt: 'two', schedule: { type: 'interval', minutes: 5 } });
  assert.deepEqual(svc.list('one').tasks.map(task => task.sessionId), ['one']);
  assert.equal(svc.list('unknown').tasks.length, 0);
  const legacyRoot = tmpRoot();
  fs.writeFileSync(path.join(legacyRoot, 'schedules.json'), JSON.stringify({ tasks: [{ id: 'old', sessionId: '  ', prompt: 'old', title: 'old', enabled: true, schedule: { type: 'interval', minutes: 5 } }] }));
  const legacy = createScheduledTasks({ root: legacyRoot, run: async () => assert.fail('unbound task must not execute') });
  t.after(() => legacy.dispose());
  assert.equal(legacy.list().tasks[0].enabled, false);
  assert.equal(legacy.list().tasks[0].status, 'needs_binding');
  assert.throws(() => legacy.enable('old', true), /会话/);
  assert.throws(() => legacy.runNow('old'), /会话/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(legacyRoot, 'schedules.json'), 'utf8')).tasks[0].enabled, false);
});

test('different sessions execute concurrently while a shared session queues its tasks', async t => {
  const root = tmpRoot(), releases = [], calls = [], changes = [];
  let clock = new Date(2026, 10, 16, 12, 0).getTime();
  const svc = createScheduledTasks({ root, now: () => clock, onChange: () => changes.push(true), run: args => { calls.push(args); return new Promise(resolve => releases.push(resolve)); } });
  t.after(() => svc.dispose());
  const first = svc.save({ sessionId: 'one', prompt: 'first', schedule: { type: 'interval', minutes: 1 } }).tasks[0];
  const second = svc.save({ sessionId: 'one', prompt: 'second', schedule: { type: 'interval', minutes: 1 } }).tasks.find(task => task.prompt === 'second');
  svc.save({ sessionId: 'two', prompt: 'parallel', schedule: { type: 'interval', minutes: 1 } });
  clock += 60001;
  const pending = svc.tick();
  assert.equal(calls.length, 2);
  assert.deepEqual(new Set(calls.map(call => call.task.sessionId)), new Set(['one', 'two']));
  assert.equal(calls[0].entry.id, calls[0].runId);
  assert.equal(calls[0].sessionId, 'one');
  assert.throws(() => svc.runNow(second.id), /该会话已有定时任务在执行/);
  releases.splice(0).forEach(release => release({ content: 'done' }));
  await pending;
  const next = svc.tick();
  assert.equal(calls.length, 3);
  assert.equal(calls[2].task.id, second.id);
  releases.splice(0).forEach(release => release({ content: 'done' }));
  await next;
  assert.ok(changes.length >= 7);
  assert.equal(svc.detail(first.id).status, 'complete');
});

test('missed window runs never catch up outside the permitted window', async t => {
  const root = tmpRoot(), calls = [];
  let clock = new Date(2026, 10, 16, 11, 0).getTime();
  const svc = createScheduledTasks({ root, now: () => clock, run: async args => { calls.push(args); return { content: 'done' }; } });
  t.after(() => svc.dispose());
  svc.save({ sessionId: 'one', prompt: 'window', schedule: { type: 'window', start: '12:00', end: '22:00', minutes: 60 } });
  clock = new Date(2026, 10, 16, 23, 0).getTime();
  await svc.tick();
  assert.equal(calls.length, 0);
  assert.equal(new Date(svc.list().tasks[0].nextAt).getTime(), new Date(2026, 10, 17, 12, 0).getTime());
  clock = new Date(2026, 10, 17, 12, 30).getTime();
  await svc.tick();
  assert.equal(calls.length, 1);
  assert.equal(new Date(svc.list().tasks[0].nextAt).getTime(), new Date(2026, 10, 17, 13, 0).getTime());
});

test('busy window tasks retry on the next valid window instead of outside its end', async t => {
  const root = tmpRoot();
  let clock = new Date(2026, 10, 16, 11, 0).getTime();
  const svc = createScheduledTasks({ root, now: () => clock, run: async () => { throw Object.assign(new Error('session is busy'), { busy: true }); } });
  t.after(() => svc.dispose());
  svc.save({ sessionId: 'one', prompt: 'window', schedule: { type: 'window', start: '12:00', end: '22:00', minutes: 60 } });
  clock = new Date(2026, 10, 16, 22, 0, 59, 500).getTime();
  await svc.tick();
  const task = svc.list().tasks[0];
  assert.equal(task.status, 'waiting');
  assert.equal(task.runs, 0);
  assert.equal(new Date(task.nextAt).getTime(), new Date(2026, 10, 17, 12, 0).getTime());
});

test('scheduler caps concurrent sessions and exposes approvals only to their owner', async t => {
  const root = tmpRoot(), calls = [], releases = [];
  let clock = new Date(2026, 10, 16, 11, 0).getTime();
  const svc = createScheduledTasks({ root, maxConcurrent: 2, now: () => clock, run: args => { calls.push(args); return new Promise(resolve => releases.push(resolve)); } });
  t.after(() => svc.dispose());
  for (const sessionId of ['one', 'two', 'three']) svc.save({ sessionId, prompt: sessionId, schedule: { type: 'interval', minutes: 1 } });
  clock += 60001;
  const tick = svc.tick();
  assert.equal(calls.length, 2);
  assert.throws(() => svc.runNow(svc.list('three').tasks[0].id), /并发已满/);
  const approval = calls[0].ask({ type: 'approval', tool: 'terminal' });
  assert.equal(svc.list('one').approvals.length, 1);
  assert.equal(svc.list('two').approvals.length, 0);
  svc.answer(svc.list('one').approvals[0].id, { approved: false });
  assert.equal((await approval).approved, false);
  releases.forEach(release => release({ content: 'done' }));
  await tick;
});

test('disabling a running task preserves cancellation even when its runner later resolves', async t => {
  const root = tmpRoot();
  let release;
  const svc = createScheduledTasks({ root, run: () => new Promise(resolve => { release = resolve; }) });
  t.after(() => svc.dispose());
  const task = svc.save({ sessionId: 'one', prompt: 'slow', schedule: { type: 'interval', minutes: 1 } }).tasks[0];
  svc.runNow(task.id);
  svc.enable(task.id, false);
  release({ content: 'resolved after cancellation' });
  await new Promise(resolve => setImmediate(resolve));
  const detail = svc.detail(task.id);
  assert.equal(detail.status, 'cancelled');
  assert.equal(detail.history[0].status, 'cancelled');
  assert.equal(detail.history[0].content, undefined);
  assert.equal(detail.enabled, false);
  assert.equal(detail.nextAt, null);
});

test('cancellation wins over a late busy error and cannot reschedule a disabled task', async t => {
  const root = tmpRoot();
  let rejectRun, clock = new Date(2026, 10, 16, 12, 0).getTime();
  const svc = createScheduledTasks({ root, now: () => clock, run: () => new Promise((_resolve, reject) => { rejectRun = reject; }) });
  t.after(() => svc.dispose());
  const task = svc.save({ sessionId: 'one', prompt: 'contention', schedule: { type: 'interval', minutes: 1 } }).tasks[0];
  clock += 60001; const pending = svc.tick();
  svc.enable(task.id, false);
  rejectRun(Object.assign(new Error('project is busy'), { busy: true }));
  await pending;
  const detail = svc.detail(task.id);
  assert.equal(detail.status, 'cancelled');
  assert.equal(detail.history[0].status, 'cancelled');
  assert.equal(detail.nextAt, null);
  assert.equal(detail.enabled, false);
});

test('weekly spring gap skips one occurrence, not the entire schedule', () => {
  const after = Date.parse('2026-03-22T22:57Z');
  for (const spec of [
    { type: 'daily', time: '02:30' },
    { type: 'window', start: '02:30', end: '02:55', minutes: 10 },
  ]) {
    const schedule = normalizeSchedule({ ...spec, days: [0], timeZone: 'Europe/Vienna' });
    assert.equal(nextRun(schedule, after)?.toISOString(), '2026-04-05T00:30:00.000Z');
  }
});

test('explicit offsets reject impossible calendar dates just like local dates', () => {
  for (const suffix of ['Z', '+08:00', '-0530', '']) {
    assert.throws(() => normalizeSchedule({ type: 'once', at: '2026-02-29T10:15:00' + suffix }), /执行时间/);
  }
  assert.equal(normalizeSchedule({ type: 'once', at: '2028-02-29T10:15:00+08:00' }).at, '2028-02-29T02:15:00.000Z');
});

test('editing a waiting task clears the old occurrence and cannot run the replacement early', async t => {
  let clock = Date.parse('2026-12-01T10:00Z');
  const calls = [];
  const svc = createScheduledTasks({ root: tmpRoot(), now: () => clock, run: async ({ entry }) => {
    calls.push(entry.scheduledFor);
    if (calls.length === 1) throw Object.assign(new Error('busy'), { busy: true });
  } });
  t.after(() => svc.dispose());
  const task = svc.save({ sessionId: 'edit', prompt: 'old', schedule: { type: 'interval', seconds: 1 } }).tasks[0];
  clock += 1000; await svc.tick();
  assert.equal(svc.detail(task.id).status, 'waiting');
  const updated = svc.save({ id: task.id, prompt: 'new', schedule: { type: 'once', delaySeconds: 30 } }).tasks[0];
  await svc.wake();
  assert.equal(calls.length, 1);
  clock += 30000; await svc.tick();
  assert.deepEqual(calls, [task.nextAt, updated.nextAt]);
  assert.equal(svc.detail(task.id).enabled, false);
});

test('failed writes cannot create, replace, enable or remove tasks in the live queue', async t => {
  const root = tmpRoot(), blocked = path.join(root, 'schedules.json.tmp');
  let clock = Date.parse('2026-12-01T10:00Z'), runs = 0;
  const svc = createScheduledTasks({ root, now: () => clock, run: async () => { runs++; } });
  t.after(() => { svc.dispose(); fs.rmSync(root, { recursive: true, force: true }); });
  const input = { sessionId: 'storage', prompt: 'original', schedule: { type: 'interval', seconds: 1 } };
  const { id } = svc.save({ ...input, enabled: false }).tasks[0];
  fs.mkdirSync(blocked);
  assert.throws(() => svc.save({ ...input, sessionId: 'new' }));
  assert.equal(svc.list().tasks.length, 1);
  assert.throws(() => svc.save({ ...input, id, prompt: 'not committed' }));
  assert.equal(svc.detail(id).prompt, 'original');
  assert.throws(() => svc.enable(id, true));
  assert.equal(svc.detail(id).enabled, false);
  assert.throws(() => svc.remove(id));
  assert.equal(svc.detail(id).id, id);
  fs.rmdirSync(blocked);
  clock += 2000; await svc.tick();
  assert.equal(runs, 0);
});
