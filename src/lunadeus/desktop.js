'use strict';
// This path uses the same queued-turn dispatcher, plugin catalog, approvals,
// live events and undo snapshots as a typed request. Never hijack the composer.
function followsPrevious(text) {
  const s = String(text || '').trim();
  return (
    /^(?:再|继续|繼續|刚才|剛才|那个|接着|然后|把它|把刚|还是|上次|在此基础上|続け|さっき|そのまま|계속|방금|ทำต่อ|เมื่อกี้)/u.test(
      s
    ) ||
    /^(?:continue|carry on|go on|do that again|try again|redo that|now take that|keep going|weiter|mach weiter|fais pareil|poursuis|continúa|sigue con eso|continua|prossiga|продолжай|продолжи|снова|تابع|أكمل|जारी रखो|devam et|tiếp tục|lanjutkan)(?:$|[\s,!.?،])/iu.test(
      s
    )
  );
}
function chooseSession(sessions, request, busy, now = Date.now()) {
  const free = (s) =>
    s.lunadeus &&
    !s.archivedAt &&
    !s.pendingUndo &&
    !s.pinnedAt &&
    !s.pinned &&
    !s.draft &&
    !s.attachments?.length &&
    !s.queued?.length &&
    !s.queued?.text &&
    !busy(s.id) &&
    !s.messages?.some((m) => m.inProgress);
  const available = sessions.filter(free).sort((a, b) => b.lunadeus.time - a.lunadeus.time);
  const recent = available.find(
    (s) =>
      now - s.lunadeus.time < 6 * 3600000 &&
      ((request.topic && s.lunadeus.topic === request.topic) ||
        (!request.topic && s.messages?.findLast((m) => m.role === 'user')?.content === request.text) ||
        followsPrevious(request.text))
  );
  const selected = request.fresh ? null : recent;
  const archive = request.retention
    ? available
        .filter((s) => s !== selected)
        .slice(9)
        .filter(
          (s) =>
            now - s.lunadeus.time > 7 * 86400000 &&
            !s.project &&
            !Object.keys(s.workspaceDrafts || {}).length &&
            s.messages.every((m) => m.lunadeus === true)
        )
    : [];
  return { selected, archive };
}
if (typeof module === 'object') module.exports = { chooseSession };
else {
  const lunadeusTasks = new Map();
  const progressClock = new Map();
  let progressListenerAttached = false;

  function compactLunadeusEvent(event) {
    if (!event || typeof event !== 'object') return null;
    const type = String(event.type || '');
    if (!type) return null;
    const compact = { type };
    if (typeof event.message === 'string') compact.message = event.message.slice(0, 240);
    if (typeof event.name === 'string') compact.name = event.name.slice(0, 80);
    if (typeof event.failed === 'boolean') compact.failed = event.failed;
    if (typeof event.path === 'string') compact.path = event.path.slice(0, 180);
    if (typeof event.phase === 'string') compact.phase = event.phase.slice(0, 40);
    return compact;
  }

  function reportLunadeusEvent(taskId, payload, force = false) {
    if (!taskId || !payload) return;
    const now = Date.now(),
      last = progressClock.get(taskId) || 0,
      type = payload.event?.type || payload.kind;
    // Status events are useful to the supervisor, but forwarding every token or
    // tool trace would turn progress into another expensive conversation.
    if (!force && type === 'status' && now - last < 900) return;
    progressClock.set(taskId, now);
    api.reportLunadeusWork?.(taskId, payload).catch?.(() => {});
  }

  function attachProgressListener() {
    if (progressListenerAttached || typeof api.onAgentEvent !== 'function') return;
    progressListenerAttached = true;
    api.onAgentEvent((event) => {
      const task = [...lunadeusTasks.values()].find((item) => item.sessionId === event?.sessionId);
      if (!task) return;
      if (!task.runId && event.runId) task.runId = event.runId;
      const compact = compactLunadeusEvent(event);
      if (!compact) return;
      reportLunadeusEvent(task.id, { kind: 'progress', event: compact });
    });
  }

  window.startLunadeusBridge = () => {
    attachProgressListener();
    api.onLunadeusWorkCancel?.((taskId) => {
      const task = lunadeusTasks.get(String(taskId));
      if (!task) return;
      task.cancelRequested = true;
      if (task.runId && typeof api.cancelAgent === 'function')
        api.cancelAgent(task.sessionId, task.runId).catch?.(() => {});
      else if (typeof window.cancelLunadeusTask === 'function') window.cancelLunadeusTask(task.id);
    });
    api.onLunadeusWork(async (id, request) => {
      let s,
        selected,
        archive,
        background;
      try {
        if (!loaded || turnHistoryBusy || preparingSend) throw Error('桌面正在切换任务，请稍后重试');
        if (!request?.text?.trim() || request.text.length > 20000) throw Error('任务内容无效');
        ({ selected, archive } = chooseSession(
          state.sessions,
          request,
          (key) => runs.has(key) || key === state.activeSessionId
        ));
        const now = Date.now();
        s = selected || {
          id: crypto.randomUUID(),
          mode: 'work',
          title: 'Lunadeus · ' + (request.topic || request.text).slice(0, 40),
          messages: [],
          project: null,
          draft: '',
          createdAt: new Date(now).toISOString(),
        };
        if (!selected) state.sessions.unshift(s);
        s.lunadeus = { topic: request.topic || s.lunadeus?.topic || '', time: now };
        const item = {
          id: crypto.randomUUID(),
          text: request.text,
          attachments: [],
          lunadeus: true,
          lunadeusTaskId: String(id),
        };
        queuedList(s).push(item);
        const task = { id: String(id), sessionId: s.id, topic: s.lunadeus.topic, startedAt: now };
        lunadeusTasks.set(task.id, task);

        // send() creates the real Aelunae run before its first await. The IPC
        // acknowledgement can therefore return now, while the renderer keeps
        // the actual work alive in the background.
        background = send({ sessionId: s.id, item });
        await Promise.resolve();
        api.finishLunadeusWork(id, '', {
          accepted: true,
          taskId: task.id,
          sessionId: s.id,
          answer: request.english
            ? 'I’ll start with that. You can keep chatting with me.'
            : '我先开始处理。你可以继续和我聊天。',
        });
        void persist(true).catch(() => {});

        void background
          .then(async () => {
            const live = state.sessions.find((item) => item.id === s.id) || s,
              previous = live.messages.findIndex((message) => message.lunadeusTaskId === task.id),
              user = previous >= 0 ? live.messages[previous] : null,
              reply = previous >= 0 ? live.messages[previous + 1] : null;
            if (!user || !reply) throw Error('任务没有启动，请检查 Aelunae 的主模型和会话状态');
            if (reply.error || reply.status) throw Error(reply.status || reply.content || '任务未完成');
            if (archive.length) {
              const eligible = new Set(
                chooseSession(
                  state.sessions,
                  { ...request, topic: s.lunadeus.topic, fresh: false },
                  (key) => runs.has(key) || key === state.activeSessionId
                ).archive
              );
              for (const old of archive) if (eligible.has(old)) old.archivedAt = new Date().toISOString();
              renderSessions();
            }
            await persist(true);
            reportLunadeusEvent(
              task.id,
              {
                kind: 'complete',
                result: {
                  sessionId: s.id,
                  answer: reply.finalContent || reply.content,
                },
              },
              true
            );
          })
          .catch((error) => {
            reportLunadeusEvent(task.id, { kind: 'complete', error: error.message, result: { sessionId: s?.id } }, true);
          })
          .finally(() => {
            lunadeusTasks.delete(task.id);
            progressClock.delete(task.id);
          });
      } catch (e) {
        if (s && !s.messages?.length) state.sessions = state.sessions.filter((x) => x !== s);
        api.finishLunadeusWork(id, e.message);
      }
    });
  };
}
