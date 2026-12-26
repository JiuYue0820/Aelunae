const fs = require('node:fs'), path = require('node:path');
const { randomUUID } = require('node:crypto');
const MINUTE = 60000, DAY = 86400000, HISTORY = 20, BUSY_RETRY = 1000, MAX_TIMER = 2147483647, TASK_RETENTION = 30 * DAY;
const validTime = value => /^([01]\d|2[0-3]):([0-5]\d)$/.test(String(value || '').trim());
const dayFilter = value => { const days = [...new Set((Array.isArray(value) ? value : []).map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort(); return days.length === 7 ? [] : days; };
const timeMinutes = value => value.split(':').reduce((hours, minutes) => Number(hours) * 60 + Number(minutes));
const sessionOwner = value => typeof value === 'string' && value.trim().length <= 200 ? value.trim() : '';
const localMinutes = date => date.getHours() * 60 + date.getMinutes();
const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const zoneFormatters = new Map();
function normalizeTimeZone(value, fallback = localTimeZone()) {
  const zone = String(value || fallback).trim();
  try { new Intl.DateTimeFormat('en', { timeZone: zone }).format(0); }
  catch { throw new Error('请填写有效的 IANA 时区，例如 Asia/Shanghai'); }
  return zone;
}
function zonedParts(epoch, timeZone) {
  let formatter = zoneFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB-u-hc-h23', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    zoneFormatters.set(timeZone, formatter);
  }
  const parts = Object.fromEntries(formatter.formatToParts(new Date(epoch)).filter(part => part.type !== 'literal').map(part => [part.type, Number(part.value)]));
  return { year: parts.year, month: parts.month, day: parts.day, hour: parts.hour, minute: parts.minute, second: parts.second };
}
function wallEpoch(parts) {
  const date = new Date(0);
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  date.setUTCHours(parts.hour || 0, parts.minute || 0, parts.second || 0, 0);
  return date.getTime();
}
function sameWallTime(a, b) { return a.year === b.year && a.month === b.month && a.day === b.day && a.hour === b.hour && a.minute === b.minute && a.second === b.second; }
function wallTimeInstants(parts, timeZone) {
  const base = wallEpoch(parts), offsets = new Set();
  // Sample both sides of DST transitions. Ambiguous wall times resolve to the earlier occurrence.
  for (let hours = -36; hours <= 36; hours += 6) {
    const sample = base + hours * 60 * MINUTE, observed = zonedParts(sample, timeZone);
    offsets.add(wallEpoch(observed) - sample);
  }
  const milliseconds = Number(parts.millisecond || 0);
  return [...offsets].map(offset => base - offset + milliseconds)
    .filter(epoch => sameWallTime(zonedParts(epoch, timeZone), parts))
    .sort((a, b) => a - b);
}
function parseWallDateTime(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(String(value || '').trim());
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]), hour: Number(match[4]), minute: Number(match[5]), second: Number(match[6] || 0), millisecond: Number((match[7] || '').padEnd(3, '0') || 0) };
  const check = new Date(wallEpoch(parts));
  if (check.getUTCFullYear() !== parts.year || check.getUTCMonth() + 1 !== parts.month || check.getUTCDate() !== parts.day || parts.hour > 23 || parts.minute > 59 || parts.second > 59) return null;
  return parts;
}
function addWallDays(parts, days) {
  const date = new Date(wallEpoch({ ...parts, hour: 0, minute: 0, second: 0 }));
  date.setUTCDate(date.getUTCDate() + days);
  return { ...parts, year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}
function weekDay(parts) { return new Date(wallEpoch({ ...parts, hour: 0, minute: 0, second: 0 })).getUTCDay(); }
const timeZoneSuffix = schedule => schedule.timeZone ? ` · ${schedule.timeZone}` : '';
// Compare clock fields in the schedule's pinned IANA zone, including overnight windows.
function inWindow(schedule, at) {
  const date = schedule.timeZone ? zonedParts(new Date(at).getTime(), schedule.timeZone) : new Date(at);
  const minute = date.hour === undefined ? localMinutes(date) : date.hour * 60 + date.minute;
  const start = timeMinutes(schedule.start), end = timeMinutes(schedule.end), overnight = end < start;
  const afterMidnight = overnight && minute <= end;
  if (!afterMidnight && !(minute >= start && (overnight || minute <= end))) return false;
  const weekday = date.hour === undefined ? date.getDay() : weekDay(date);
  const day = (weekday + (afterMidnight ? 6 : 0)) % 7;
  return !schedule.days.length || schedule.days.includes(day);
}
function normalizeSchedule(input = {}, now = Date.now(), previousTimeZone) {
  if (input.type === 'interval') {
    if (input.seconds !== undefined) {
      const seconds = Number(input.seconds);
      if (input.minutes !== undefined || !Number.isInteger(seconds) || seconds < 1 || seconds > 604800) throw new Error('秒级间隔需为 1 秒到 7 天的整数，不能同时填写分钟');
      return { type: 'interval', seconds };
    }
    const minutes = Math.round(Number(input.minutes));
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 7 * 24 * 60) throw new Error('间隔需在 1 分钟到 7 天之间');
    return { type: 'interval', minutes };
  }
  if (input.type === 'daily') {
    const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(String(input.time || '').trim());
    if (!match) throw new Error('请填写 HH:MM 或 HH:MM:SS 格式的执行时间');
    return { type: 'daily', time: match[0], days: dayFilter(input.days), timeZone: normalizeTimeZone(input.timeZone, previousTimeZone || localTimeZone()) };
  }
  if (input.type === 'window') {
    if (!validTime(input.start) || !validTime(input.end)) throw new Error('时间窗起止时间需为 HH:MM');
    const start = String(input.start).trim(), end = String(input.end).trim();
    if (start === end) throw new Error('时间窗起止时间不能相同');
    const minutes = Math.round(Number(input.minutes));
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) throw new Error('时间窗间隔需在 1 分钟到 24 小时之间');
    return { type: 'window', start, end, minutes, days: dayFilter(input.days), timeZone: normalizeTimeZone(input.timeZone, previousTimeZone || localTimeZone()) };
  }
  if (input.type === 'once') {
    const timeZone = normalizeTimeZone(input.timeZone, previousTimeZone || localTimeZone());
    let at;
    if (input.delaySeconds !== undefined) {
      const seconds = Number(input.delaySeconds);
      if (input.at !== undefined || !Number.isInteger(seconds) || seconds < 1 || seconds > 604800) throw new Error('延迟需为 1 秒到 7 天的整数，不能同时填写日期');
      at = new Date(Number(now) + seconds * 1000);
    } else {
      const raw = input.at instanceof Date ? input.at.toISOString() : String(input.at || '').trim();
      const suffix = /(?:Z|[+-]\d{2}:?\d{2})$/i.exec(raw);
      if (suffix) {
        // Date alone silently rolls February 29 (non-leap year) into March.
        if (!parseWallDateTime(raw.slice(0, suffix.index))) throw new Error('请填写有效的执行时间');
        at = new Date(raw);
      } else {
        const wall = parseWallDateTime(raw), instants = wall ? wallTimeInstants(wall, timeZone) : [];
        if (!instants.length) throw new Error(wall ? `该时区的此本地时间不存在（夏令时跳时）：${raw}` : '请填写有效的执行时间');
        at = new Date(instants[0]);
      }
    }
    if (Number.isNaN(at.getTime())) throw new Error('请填写有效的执行时间');
    return { type: 'once', at: at.toISOString(), timeZone };
  }
  throw new Error('未知的计划类型');
}
function nextRun(schedule, after, lastAt) {
  const from = after instanceof Date ? after.getTime() : Number(after);
  if (schedule.type === 'interval') {
    const step = schedule.seconds === undefined ? schedule.minutes * MINUTE : schedule.seconds * 1000, last = lastAt ? new Date(lastAt).getTime() : NaN;
    return new Date(Number.isFinite(last) && last + step > from ? last + step : from + step);
  }
  if (schedule.type === 'once') { const at = new Date(schedule.at); return at.getTime() > from ? at : null; }
  // Legacy tasks follow the host zone; newly saved tasks pin the chosen zone.
  // Search two weeks: a weekly slot can be entirely absent on a spring DST jump.
  const zone = schedule.timeZone || localTimeZone(), base = zonedParts(from, zone);
  if (schedule.type === 'window') {
    const start = timeMinutes(schedule.start), duration = (timeMinutes(schedule.end) - start + 1440) % 1440;
    const step = schedule.minutes;
    if (!Number.isInteger(step) || step < 1) return null;
    const nowMinute = base.hour * 60 + base.minute;
    for (let offset = start + duration >= 1440 ? -1 : 0; offset <= 14; offset++) {
      const day = addWallDays(base, offset);
      if (schedule.days.length && !schedule.days.includes(weekDay(day))) continue;
      // Jump directly to the next grid slot. Repeated fall-back times use the
      // first instant only, so earlier wall minutes can never be due again.
      const passed = nowMinute - offset * 1440 - start;
      const first = Math.max(0, Math.floor(passed / step) + 1) * step;
      for (let elapsed = first; elapsed <= duration; elapsed += step) {
        const slot = start + elapsed, wall = addWallDays(day, Math.floor(slot / 1440));
        wall.hour = Math.floor(slot % 1440 / 60); wall.minute = slot % 60; wall.second = 0;
        const candidate = wallTimeInstants(wall, zone)[0];
        if (candidate > from) return new Date(candidate);
      }
    }
    return null;
  }
  const [hour, minute, second = 0] = schedule.time.split(':').map(Number);
  for (let offset = 0; offset <= 14; offset++) {
    const day = addWallDays(base, offset);
    if (schedule.days.length && !schedule.days.includes(weekDay(day))) continue;
    const candidate = wallTimeInstants({ ...day, hour, minute, second }, zone)[0];
    if (candidate > from) return new Date(candidate);
  }
  return null;
}
function describe(schedule) {
  if (schedule.type === 'interval' && schedule.seconds !== undefined) return `每 ${schedule.seconds} 秒`;
  if (schedule.type === 'interval') return schedule.minutes % 60 ? `每 ${schedule.minutes} 分钟` : `每 ${schedule.minutes / 60} 小时`;
  if (schedule.type === 'once') return '单次 · ' + new Intl.DateTimeFormat('zh-CN', { timeZone: schedule.timeZone || localTimeZone(), dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date(schedule.at)) + timeZoneSuffix(schedule);
  const names = '日一二三四五六', zone = timeZoneSuffix(schedule);
  if (schedule.type === 'window') return (schedule.days.length ? '每周' + schedule.days.map(d => names[d]).join('、') : '每天') + ` ${schedule.start}–${schedule.end} · ` + describe({ type: 'interval', minutes: schedule.minutes }) + (timeMinutes(schedule.end) < timeMinutes(schedule.start) ? '（跨午夜）' : '') + zone;
  return (schedule.days.length ? '每周' + schedule.days.map(d => names[d]).join('、') : '每天') + ' ' + schedule.time + zone;
}
function normalizeTask(input, previous = {}, now = Date.now()) {
  const prompt = String(input.prompt || '').trim();
  if (!prompt) throw new Error('请填写任务内容');
  if (prompt.length > 20000) throw new Error('任务内容不能超过 20000 字');
  const sessionId = sessionOwner(input.sessionId === undefined ? previous.sessionId : input.sessionId);
  if (!sessionId) throw new Error('定时任务必须绑定有效会话，请先选择会话');
  if (sessionOwner(previous.sessionId) && previous.sessionId !== sessionId) throw new Error('不能更改定时任务所属会话，请在目标会话重新创建');
  const task = { ...previous, id: previous.id || randomUUID(), sessionId, title: String(input.title || '').trim().slice(0, 80) || prompt.split('\n')[0].slice(0, 40),
    prompt, execution: input.execution === 'execute' ? 'execute' : 'plan', schedule: normalizeSchedule(input.schedule, now, previous.schedule?.timeZone) };
  delete task.project;
  return task;
}
const pluginPause = Symbol('plugin pause');
const isSchedulePaused = signal => signal?.reason?.cause === pluginPause;

function createScheduledTasks({ root, run, canRun = () => true, now = () => Date.now(), onChange = () => {}, maxConcurrent = 3, approvalTimeout = 10 * MINUTE, runTimeout = 0 }) {
  const file = path.join(root, 'schedules.json');
  let state = { tasks: [] };
  try { if (fs.existsSync(file)) state = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { fs.renameSync(file, file + '.corrupt-' + Date.now()); }
  state.tasks = Array.isArray(state.tasks) ? state.tasks : [];
  let migrated = false;
  for (const task of state.tasks) {
    if (task.status === 'running') {
      task.status = 'interrupted'; task.error = '上次执行因程序退出而中断'; delete task.progress; migrated = true;
      const entry = task.history?.find(h => h.status === 'running'); if (entry) { entry.status = 'interrupted'; entry.finishedAt = new Date(now()).toISOString(); }
    }
    if (!sessionOwner(task.sessionId)) { task.sessionId = ''; task.enabled = false; task.status = 'needs_binding'; task.error = '旧任务未绑定会话，请编辑并重新绑定后启用'; task.nextAt = null; migrated = true; }
    else if (task.sessionId !== task.sessionId.trim()) { task.sessionId = task.sessionId.trim(); migrated = true; }
  }
  let timer, started = false, ticking = false, disposed = false; const active = new Map(), approvals = new Map();
  const limit = Math.min(4, Math.max(1, Math.floor(Number(maxConcurrent)) || 3));
  const notify = () => { try { onChange(list()); } catch { /* UI failure must not corrupt task persistence. */ } };
  // Publish edits only after the file replacement succeeds. A failed save
  // must not leave a runnable task in memory that was never accepted on disk.
  function commitTasks(tasks) {
    fs.mkdirSync(root, { recursive: true });
    fs.writeFileSync(file + '.tmp', JSON.stringify({ ...state, tasks }));
    fs.renameSync(file + '.tmp', file);
    state.tasks = tasks;
    notify(); arm();
  }
  const save = () => commitTasks(state.tasks);
  const find = id => { const task = state.tasks.find(t => t.id === id); if (!task) throw new Error('定时任务不存在'); return task; };
  const summary = ({ history = [], prompt, ...task }) => ({ ...task, prompt, scheduleText: describe(task.schedule), running: active.has(task.id), runs: history.length, lastResult: history[0]?.content?.slice(0, 240) || '' });
  const terminalStatuses = new Set(['complete', 'failed', 'cancelled', 'interrupted', 'expired']);
  const retentionDeadline = task => {
    if (task.enabled || task.appointmentId || task.schedule?.type !== 'once' || active.has(task.id) || !terminalStatuses.has(task.status)) return null;
    const terminalRun = (task.history || []).find(entry => entry.status === task.status && Number.isFinite(Date.parse(entry.finishedAt)));
    const timestamps = [task.updatedAt, terminalRun?.finishedAt, task.lastRunAt, task.schedule?.at, task.createdAt]
      .map(value => Date.parse(value)).filter(Number.isFinite);
    return timestamps.length ? Math.max(...timestamps) + TASK_RETENTION : null;
  };
  const pruneExpired = clock => {
    const keep = state.tasks.filter(task => { const expiry = retentionDeadline(task); return expiry === null || expiry > clock; });
    if (keep.length === state.tasks.length) return false;
    state.tasks = keep; return true;
  };
  const list = sessionId => ({ tasks: state.tasks.filter(task => sessionId === undefined || task.sessionId === sessionId).map(summary), approvals: [...approvals].filter(([, value]) => sessionId === undefined || find(value.taskId).sessionId === sessionId).map(([id, value]) => ({ id, taskId: value.taskId, sessionId: find(value.taskId).sessionId, title: find(value.taskId).title, payload: value.payload })) });
  const sessionBusy = sessionId => [...active.keys()].some(id => find(id).sessionId === sessionId);
  const requireSession = task => { if (!sessionOwner(task.sessionId)) throw new Error('定时任务未绑定会话，请编辑并重新绑定'); };
  function advance(task) {
    delete task.pendingScheduledFor;
    const next = task.enabled ? nextRun(task.schedule, now(), task.lastRunAt) : null;
    task.nextAt = next?.toISOString() || null;
    if (task.enabled && !next) task.enabled = false;
  }
  function arm() {
    clearTimeout(timer); timer = undefined;
    if (!started || disposed) return;
    const clock = now();
    let nearest = Infinity;
    for (const task of state.tasks) {
      const expiry = retentionDeadline(task);
      if (expiry !== null) nearest = Math.min(nearest, expiry);
      if (!task.enabled || !task.sessionId || active.has(task.id) || !task.nextAt || !canRun(task)) continue;
      let deadline = Date.parse(task.nextAt);
      if (!Number.isFinite(deadline)) continue;
      // A due task held by an active session or the concurrency cap must not spin.
      if (deadline <= clock && (active.size >= limit || sessionBusy(task.sessionId))) deadline = clock + BUSY_RETRY;
      nearest = Math.min(nearest, deadline);
    }
    if (!Number.isFinite(nearest)) return;
    // Long dates are rechecked at the maximum native delay rather than overflowing to 1 ms.
    timer = setTimeout(() => { timer = undefined; tick().catch(() => arm()); }, Math.max(0, Math.min(MAX_TIMER, nearest - clock)));
    timer.unref?.();
  }
  function ask(taskId, payload, signal) {
    return new Promise((resolve, reject) => {
      const id = randomUUID();
      const finish = value => { clearTimeout(timeout); signal.removeEventListener('abort', abort); approvals.delete(id); notify(); resolve(value); };
      const abort = () => { clearTimeout(timeout); approvals.delete(id); notify(); reject(signal.reason); };
      // Unattended runs deny by default when nobody answers in time.
      const timeout = setTimeout(() => finish({ approved: false }), approvalTimeout);
      approvals.set(id, { taskId, payload, finish }); signal.addEventListener('abort', abort, { once: true }); notify(); if (signal.aborted) abort();
    });
  }
  function execute(task, trigger) {
    const controller = new AbortController();
    const signal = require('../runtime-settings').withTaskDeadline(controller.signal, typeof runTimeout === 'function' ? runTimeout() : runTimeout);
    const startedAt = new Date(now()).toISOString();
    const scheduledFor = trigger === 'schedule' ? (task.pendingScheduledFor ||= task.nextAt) : undefined;
    const entry = { id: randomUUID(), trigger, startedAt, status: 'running', ...(scheduledFor ? { scheduledFor } : {}) };
    const { history, status, error, updatedAt } = task;
    task.updatedAt = startedAt;
    active.set(task.id, controller);
    task.history = [entry, ...(history || [])].slice(0, HISTORY); task.status = 'running'; delete task.error;
    try { save(); }
    catch (cause) {
      // No runner was started. Release the session even if the start record could not reach disk.
      active.delete(task.id);
      task.history = history; task.status = status;
      if (updatedAt === undefined) delete task.updatedAt; else task.updatedAt = updatedAt;
      if (error === undefined) delete task.error; else task.error = error;
      const failure = new Error('自动保存失败，请检查磁盘空间和目录权限', { cause });
      if (trigger !== 'schedule') throw failure;
      task.status = 'failed'; task.error = failure.message; task.updatedAt = new Date(now()).toISOString();
      const retry = now() + 30_000;
      task.nextAt = task.schedule.type === 'window' && !inWindow(task.schedule, retry)
        ? nextRun(task.schedule, retry)?.toISOString() || null : new Date(retry).toISOString();
      notify();
      return Promise.resolve();
    }
    return runTask(task, entry, signal);
  }
  async function runTask(task, entry, signal) {
    const { trigger } = entry;
    try {
      const result = await run({ task, sessionId: task.sessionId, entry, runId: entry.id, signal, checkpoint: save, ask: payload => ask(task.id, payload, signal) });
      signal.throwIfAborted();
      entry.status = task.status = 'complete'; entry.content = String(result?.content || '').slice(0, 20000); entry.activities = result?.activities?.length || 0;
    } catch (error) {
      if (isSchedulePaused(signal) && task.enabled) {
        task.history = task.history.filter(h => h !== entry);
        task.status = 'idle';
        delete task.error;
        return;
      }
      if (error?.busy && trigger === 'schedule' && !signal.aborted) {
        // Another task holds the agent; retry shortly without consuming this occurrence.
        task.history = task.history.filter(h => h !== entry); task.status = 'waiting'; task.error = error.message; task.updatedAt = new Date(now()).toISOString();
        const retry = now() + BUSY_RETRY;
        task.nextAt = task.schedule.type === 'window' && !inWindow(task.schedule, retry) ? nextRun(task.schedule, now())?.toISOString() || null : new Date(retry).toISOString(); return;
      }
      entry.status = task.status = signal.aborted ? 'cancelled' : 'failed';
      entry.error = task.error = signal.aborted ? String(signal.reason?.message || '已取消') : String(error?.message || error);
    } finally {
      active.delete(task.id); delete task.progress;
      if (entry.status !== 'running') {
        entry.finishedAt = new Date(now()).toISOString(); task.updatedAt = entry.finishedAt;
        task.lastRunAt = entry.startedAt; task.runCount = (task.runCount || 0) + 1;
        if (trigger === 'schedule' || task.schedule.type !== 'once') advance(task);
      }
      if (!disposed) save();
    }
  }
  async function tick() {
    if (ticking || disposed) return; ticking = true;
    const pending = [];
    try {
      if (pruneExpired(now())) save();
      const due = state.tasks.filter(t => t.enabled && t.sessionId && !active.has(t.id) && t.nextAt && new Date(t.nextAt).getTime() <= now() && canRun(t)).sort((a, b) => a.nextAt.localeCompare(b.nextAt));
      for (const task of due) {
        if (task.schedule.type === 'window' && !inWindow(task.schedule, now())) { advance(task); save(); continue; }
        if (active.size >= limit) break;
        if (!sessionBusy(task.sessionId)) pending.push(execute(task, 'schedule'));
      }
    } finally { ticking = false; arm(); }
    await Promise.allSettled(pending);
  }
  function saveTask(input, appointmentId) {
      const old = input.id ? find(input.id) : undefined;
      if (old?.appointmentId) throw new Error('已确认的约定请先解除，再重新提议');
      if (old && active.has(old.id)) throw new Error('任务执行中，请等待完成后再编辑');
      const task = normalizeTask(input, old, now()); task.enabled = input.enabled === undefined ? old?.enabled ?? true : Boolean(input.enabled);
      if (appointmentId) task.appointmentId = appointmentId;
      if (task.status === 'needs_binding' || task.status === 'waiting') task.status = 'idle';
      task.createdAt ||= new Date(now()).toISOString(); task.updatedAt = new Date(now()).toISOString(); task.status ||= 'idle'; task.history ||= []; delete task.error;
      if (task.enabled && task.schedule.type === 'once' && new Date(task.schedule.at).getTime() <= now()) throw new Error('单次任务的时间需晚于当前时间');
      advance(task); commitTasks([...state.tasks.filter(t => t.id !== task.id), task]); return list();
  }
  if (pruneExpired(now())) migrated = true;
  if (migrated) save();
  return {
    list, tick,
    start() {
      if (disposed || started) return;
      started = true;
      let changed = pruneExpired(now());
      for (const task of state.tasks) if (task.enabled && !task.nextAt) { advance(task); changed = true; }
      if (changed) save(); else arm();
    },
    wake() {
      if (disposed) return Promise.resolve();
      let changed = false;
      for (const task of state.tasks) if (task.enabled && task.status === 'waiting' && !active.has(task.id) && (task.schedule.type !== 'window' || inWindow(task.schedule, now()))) { task.nextAt = new Date(now()).toISOString(); changed = true; }
      if (changed) save();
      return tick();
    },
    save: input => saveTask(input),
    createAppointment: (input, appointmentId) => saveTask(input, appointmentId),
    refreshAvailability() {
      for (const [id, controller] of active) if (!canRun(find(id))) controller.abort(new Error('插件已停用', { cause: pluginPause }));
      arm();
    },
    enable(id, enabled) {
      const original = find(id);
      // Disabling an active task must still cancel it even if the disk is full.
      // Preserve the active runner's object identity until it drains.
      const task = enabled && !active.has(id) ? { ...original } : original;
      if (enabled && task.appointmentId && !canRun(task)) throw new Error('约定已停用或解除');
      if (enabled) requireSession(task);
      if (enabled && task.schedule.type === 'once' && new Date(task.schedule.at).getTime() <= now()) throw new Error('单次任务已过期，请编辑执行时间');
      task.enabled = Boolean(enabled); task.updatedAt = new Date(now()).toISOString();
      if (!enabled) active.get(id)?.abort(new Error('任务已停用'));
      if (task.status === 'waiting') { task.status = 'idle'; delete task.error; }
      advance(task);
      commitTasks(state.tasks.map(item => item === original ? task : item));
      return list();
    },
    remove(id) { find(id); if (active.has(id)) throw new Error('任务执行中，请先取消'); commitTasks(state.tasks.filter(t => t.id !== id)); return list(); },
    runNow(id) {
      const task = find(id);
      requireSession(task);
      if (task.appointmentId || !canRun(task)) throw new Error('此约定按双方确认的时间执行');
      if (sessionBusy(task.sessionId)) throw new Error('该会话已有定时任务在执行，请稍后再试');
      if (active.size >= limit) throw new Error('定时任务并发已满，请稍后再试');
      // Fire and forget: the renderer polls list() for progress.
      execute(task, 'manual').catch(() => {}); return list();
    },
    cancel(id) { const controller = active.get(id); if (!controller) throw new Error('任务未在执行'); controller.abort(new Error('已手动取消')); return list(); },
    detail(id) { return find(id); },
    answer(id, value) { const item = approvals.get(id); if (!item) throw new Error('审批已过期'); item.finish({ approved: Boolean(value.approved), text: String(value.text || '').slice(0, 8000) }); return list(); },
    applyMode(mode) { for (const item of approvals.values()) if (item.payload.type === 'approval' && !require('./approval').unattendedNeedsApproval(mode, item.payload.tool, item.payload.arguments)) item.finish({ approved: true }); },
    dispose() { disposed = true; clearTimeout(timer); active.forEach(c => c.abort(new Error('程序退出'))); },
  };
}
module.exports = { createScheduledTasks, normalizeSchedule, nextRun, describe, isSchedulePaused };
