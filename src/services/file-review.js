'use strict';
const path = require('node:path');
const { pair } = require('../latest-turn');

// The renderer selects a snapshot entry. It never supplies bytes, hashes or an absolute path.
const key = value => process.platform === 'linux' ? value : value.toLowerCase();
function withoutReverted(changes, reply) {
  const reverted = new Set((reply.fileReview || []).filter(row => row.status === 'reverted').map(row => row.path));
  return changes.filter(item => !reverted.has(item.relative));
}

async function reviewFile(history, session, project, messageId, selection) {
  const current = pair(session.messages);
  if (!current || current.replyId !== messageId || session.pendingUndo) throw new Error('只能审查最近一轮已完成的文件更改');
  const reply = session.messages[current.last];
  const { file, decision } = selection || {};
  if (!reply.undo?.available || !file || typeof file !== 'string' || !['keep', 'revert', 'restore'].includes(decision)) {
    throw new Error('文件审查操作无效');
  }
  const changes = await history.compose(session.id, [reply]);
  const item = changes.find(change => change.relative === file);
  if (!item || item.project !== project || item.before?.type === 'directory' || item.after?.type === 'directory') {
    throw new Error('文件不在当前项目的可审查快照中');
  }
  if (Object.keys(session.workspaceDrafts || {}).some(name => key(path.normalize(name)) === key(file))) {
    throw new Error('文件有未保存的草稿，请先处理草稿');
  }
  const decisions = reply.fileReview || [];
  const reverted = decisions.some(row => row.path === file && row.status === 'reverted');
  if ((decision === 'restore') !== reverted) throw new Error('文件审查状态已变化，请重新打开文件更改');
  let transaction;
  if (decision === 'keep') await history.verifyCurrent(item);
  else transaction = await history.apply([item], decision === 'revert' ? 'undo' : 'redo');
  reply.fileReview = decisions.filter(row => row.path !== file);
  if (decision !== 'restore') reply.fileReview.push({ path: file, status: decision === 'keep' ? 'kept' : 'reverted', created: !item.before });
  return transaction;
}
module.exports = { reviewFile, withoutReverted };
