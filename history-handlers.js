'use strict';
// These handlers run inside the production desktop host. Tests inject an
// in-memory IPC registry and temporary filesystem instead of the host.
async function changeHistory(sessionId, action, messageId, selection) {
  if (sessionHasRuns(sessionId) || historyBusy || workspaceTerminal) throw new Error('请等待当前操作结束后再撤销');
  const session = state.sessions.find(item => item.id === sessionId);
  if (!session) throw new Error('会话不存在');
  if (session.project && [...runs.values()].some(entry => entry.project === projectKey(session.project))) throw new Error('另一个任务正在该项目文件夹中执行，请等待它结束后再撤销');
  historyBusy = true;
  const original = structuredClone(session);
  let transaction;
  try {
    let changes = [];
    if (action === 'review-file') {
      const project = await sessionFiles.root(session);
      transaction = await require('./src/services/file-review').reviewFile(turnHistory, session, project, messageId, selection);
    } else if (action === 'undo') {
      if (session.pendingUndo) throw new Error('请先恢复或关闭上一次撤销');
      const pair = require('./src/latest-turn').pair(session.messages);
      if (!pair || pair.replyId !== messageId) throw new Error('只能撤销最近一轮对话');
      const positions = [pair.first, pair.last];
      const messages = positions.map(i => session.messages[i]), user = messages[0];
      changes = await turnHistory.compose(sessionId, messages);
      changes = require('./src/services/file-review').withoutReverted(changes, messages[1]);
      transaction = await turnHistory.apply(changes, 'undo');
      session.pendingUndo = { messages, changes, draft: session.draft || '', attachments: session.attachments || [], project: session.project, input: user.content || '', inputAttachments: [...(user.images || []), ...(user.files || [])] };
      session.pendingUndo.positions = positions;
      session.messages = session.messages.filter(item => !messages.includes(item));
      session.draft = session.pendingUndo.input;
      session.attachments = structuredClone(session.pendingUndo.inputAttachments);
      if (Object.hasOwn(user, 'project')) session.project = user.project;
    } else if (action === 'restore') {
      const pending = session.pendingUndo;
      if (!pending) throw new Error('没有可恢复的对话');
      changes = pending.changes;
      transaction = await turnHistory.apply(changes, 'redo');
      session.messages = require('./src/latest-turn').restore(session.messages, pending);
      if (session.draft === pending.input) session.draft = pending.draft;
      if (JSON.stringify(session.attachments) === JSON.stringify(pending.inputAttachments)) session.attachments = pending.attachments;
      session.project = pending.project;
      delete session.pendingUndo;
    } else if (action === 'dismiss') {
      delete session.pendingUndo;
    } else throw new Error('未知撤销操作');
    session.historyRevision = (session.historyRevision || 0) + 1;
    if (transaction) session.historyTransaction = transaction.id;
    storage.save(state); storage.flush();
    // A leftover committed journal is safely cleared at the next launch.
    await transaction?.commit().catch(() => {});
    return structuredClone(session);
  } catch (error) {
    const index = state.sessions.findIndex(item => item.id === sessionId);
    if (state.sessions[index]?.modelUsage) original.modelUsage = state.sessions[index].modelUsage;
    state.sessions[index] = original;
    if (transaction) await transaction.rollback();
    storage.save(state); storage.flush();
    throw error;
  } finally { historyBusy = false; }
}
async function historyReply(sessionId, action, messageId, selection) {
  try { return { ok: true, session: await changeHistory(sessionId, action, messageId, selection) }; }
  catch (error) { return { ok: false, error: error.message }; }
}
ipcMain.handle('turn-review-file', checked((_e, sessionId, messageId, selection) => historyReply(sessionId, 'review-file', messageId, selection)));
ipcMain.handle('turn-undo', checked((_e, sessionId, messageId) => historyReply(sessionId, 'undo', messageId)));
ipcMain.handle('turn-restore', checked((_e, sessionId) => historyReply(sessionId, 'restore')));
ipcMain.handle('turn-undo-dismiss', checked((_e, sessionId) => historyReply(sessionId, 'dismiss')));
