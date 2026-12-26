const { randomUUID } = require('node:crypto');
const { isSchedulePaused } = require('./scheduled-tasks');

async function waitForScheduleProject(claim, signal, onWait = () => {}) {
  let notified = false;
  for (;;) {
    signal.throwIfAborted();
    try { return await claim(); }
    catch (error) {
      if (!error?.busy) throw error;
      if (!notified) { onWait(); notified = true; }
      await require('node:timers/promises').setTimeout(100, undefined, { signal });
    }
  }
}

function bindScheduleInput(input, sessionId, detail) {
  if (input?.id) {
    const previous = detail(input.id);
    if (previous.sessionId && previous.sessionId !== sessionId) throw new Error('定时任务不属于当前会话');
    if (!previous.sessionId && input.sessionId !== sessionId) throw new Error('请明确选择会话后重新绑定旧定时任务');
  }
  return { ...input, sessionId };
}
function isOrphanedSchedule(task, sessions) {
  return Boolean(task.sessionId && (task.enabled || task.running) && !sessions.some(session => session.id === task.sessionId));
}

// Main-process results must survive a renderer saving an older session snapshot.
function mergeScheduleMessages(incoming = [], saved = []) {
  const owned = new Map(saved.filter(message => message.scheduleTaskId && message.role === 'assistant').map(message => [message.id, message]));
  const merged = incoming.map(message => owned.get(message.id) || message), ids = new Set(merged.map(message => message.id));
  const missing = [...owned.values()].filter(message => !ids.has(message.id));
  if (!missing.length) return merged;
  return [...missing, ...merged].sort((a, b) => {
    const difference = (Date.parse(a.time) || Infinity) - (Date.parse(b.time) || Infinity);
    if (difference) return difference;
    // If a schedule result and a user's new message share millisecond
    // precision, keep the result after the user message. The renderer may
    // have captured its state just before the child result was saved, so
    // placing it first would leak a later result into that turn's snapshot.
    const aSchedule = Boolean(a.scheduleTaskId && a.role === 'assistant');
    const bSchedule = Boolean(b.scheduleTaskId && b.role === 'assistant');
    return Number(aSchedule) - Number(bSchedule);
  });
}

function createSessionScheduleRunner({ getState, save, isBusy, beginRun, endRun, projectFor, claimProject = () => {}, execute, emitResult = () => {} }) {
  return async function runSessionSchedule({ task, entry, runId = randomUUID(), signal, ask, checkpoint = () => {} }) {
    const session = getState().sessions.find(item => item.id === task.sessionId);
    if (!session) { task.enabled = false; throw new Error('定时任务所属会话不存在，请重新创建任务'); }
    const key = 'schedule:' + task.id;
    if (isBusy(key)) throw Object.assign(new Error('该定时任务正在执行，稍后自动重试'), { busy: true });
    let owner;
    try { owner = beginRun(key); }
    catch (error) { throw Object.assign(error, { busy: true }); }
    owner.sessionId = session.id; owner.scheduleTaskId = task.id;
    const runSignal = signal ? AbortSignal.any([signal, owner.controller.signal]) : owner.controller.signal;
    const startedAt = Number.isFinite(Date.parse(entry?.startedAt)) ? entry.startedAt : new Date().toISOString();
    const dueEpoch = Date.parse(entry?.scheduledFor);
    const startedEpoch = Date.parse(startedAt);
    const lateByMs = Number.isFinite(dueEpoch) && Number.isFinite(startedEpoch) ? Math.max(0, startedEpoch - dueEpoch) : 0;
    const timeZone = task.schedule?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const dueLabel = Number.isFinite(dueEpoch) ? new Intl.DateTimeFormat('zh-CN', { timeZone, dateStyle: 'medium', timeStyle: 'long', hour12: false }).format(new Date(dueEpoch)) : '';
    const instruction = { id: 'schedule-input-' + runId, role: 'user', content: task.prompt, time: startedAt };
    // Freeze the parent transcript when this scheduled run starts. Waiting for
    // a project writer must not let another scheduled result leak into it.
    const messages = [...structuredClone((session.messages || []).filter(message => ['user', 'assistant'].includes(message.role) && typeof message.content === 'string' && message.content.trim()).slice(-80)), instruction];
    const append = (content, status) => {
      const live = getState().sessions.find(item => item.id === task.sessionId);
      if (!live) { task.enabled = false; return null; }
      const finishedAt = new Date().toISOString();
      const message = { id: 'schedule-' + runId, role: 'assistant', content, time: finishedAt,
        scheduleTaskId: task.id, scheduleRunId: runId, scheduleStatus: status, scheduleTitle: task.title,
        scheduleStartedAt: startedAt, scheduleFinishedAt: finishedAt, scheduleContentFormat: 'markdown',
        ...(Number.isFinite(dueEpoch) ? { scheduleDueAt: new Date(dueEpoch).toISOString(), scheduleTimeZone: timeZone, scheduleLateByMs: lateByMs } : {}) };
      live.messages ||= [];
      if (live.messages.some(item => item.id === message.id)) return null;
      live.messages.push(message);
      try { save(task); }
      catch (error) { live.messages.pop(); throw error; }
      try { emitResult({ sessionId: live.id, message }); } catch { /* The result is still available when the conversation reopens. */ }
      return live;
    };
    try {
      runSignal.throwIfAborted();
      const project = await projectFor(session);
      runSignal.throwIfAborted();
      const instructions = 'This is a scheduled child task within the current conversation. Follow the current task using the conversation context and workspace. Return a concise, useful result summary to the parent conversation. Do not create, edit or invoke scheduled tasks. 不得创建或修改定时任务；不要切换会话。' +
        (dueLabel ? ` Planned time: ${dueLabel} (${timeZone}). This run started ${lateByMs > 0 ? `${Math.round(lateByMs / 1000)} seconds after` : 'at'} its planned time; continue it once now rather than scheduling a duplicate.` : '');
      // A reply in the parent conversation must not delay a read-only child.
      // Writers acquire the same project lock at their actual mutation boundary.
      const acquireProject = () => { runSignal.throwIfAborted(); return claimProject(owner, project, runSignal); };
      const result = await execute({ task, session, project, messages, instructions, signal: runSignal, ask, checkpoint, owner, acquireProject });
      runSignal.throwIfAborted();
      const summary = String(result?.content ?? '');
      const content = summary.trim() ? summary : '本次任务已完成，没有新增结果。';
      append(content, 'complete');
      return { ...result, content };
    } catch (error) {
      if (isSchedulePaused(runSignal)) throw error;
      if (runSignal.aborted || !error?.busy) append(runSignal.aborted ? '本次定时任务已取消。' : '执行失败：' + String(error?.message || error).slice(0, 600), runSignal.aborted ? 'cancelled' : 'failed');
      throw error;
    } finally { endRun(owner); }
  };
}
module.exports = { createSessionScheduleRunner, mergeScheduleMessages, bindScheduleInput, isOrphanedSchedule, waitForScheduleProject };
