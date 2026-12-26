'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');
const { createTurnHistory } = require('../src/services/turn-history');
const { reviewFile, withoutReverted } = require('../src/services/file-review');

async function setup(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aelunae-review-file-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const project = await fs.realpath(await fs.mkdir(path.join(root, 'project'), {recursive: true}));
  const file = name => path.join(project, name);
  await fs.writeFile(file('edited.txt'), 'before');
  await fs.writeFile(file('deleted.txt'), 'original');
  const history = createTurnHistory(root);
  const turn = await history.start({ sessionId: 's', messageId: 'reply', project });
  await turn.track(async () => {
    await fs.writeFile(file('edited.txt'), 'after');
    await fs.writeFile(file('new.txt'), 'created');
    await fs.unlink(file('deleted.txt'));
  });
  const undo = await turn.finish();
  const reply = { id: 'reply', role: 'assistant', undo, changes: undo.changes };
  const session = { id: 's', project, messages: [{ role: 'user', id: 'ask' }, reply] };
  const act = async (file, decision) => {
    const tx = await reviewFile(history, session, project, reply.id, { file, decision });
    await tx?.commit();
  };
  return { root, project, file, history, session, reply, act };
}

test('review, revert and restore use snapshot bytes with a stable conversation and independent file decisions', async t => {
  const { act, file, session, reply, history } = await setup(t);
  await act('edited.txt', 'keep');
  assert.equal(reply.fileReview[0].status, 'kept');
  await act('new.txt', 'revert');
  await act('deleted.txt', 'revert');
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'after');
  assert.equal(await fs.readFile(file('deleted.txt'), 'utf8'), 'original');
  await assert.rejects(fs.stat(file('new.txt')), { code: 'ENOENT' });
  const changes = withoutReverted(await history.compose('s', session.messages), reply);
  assert.deepEqual(changes.map(row => row.relative), ['edited.txt']);
  await (await history.apply(changes, 'undo')).commit();
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'before');
  await (await history.apply(changes, 'redo')).commit();
  await act('new.txt', 'restore');
  await act('deleted.txt', 'restore');
  await assert.rejects(fs.stat(file('deleted.txt')), { code: 'ENOENT' });
  assert.equal(await fs.readFile(file('new.txt'), 'utf8'), 'created');
  assert.equal(session.messages.length, 2);
  assert.equal(reply.fileReview.length, 1);
});

test('later edits, unsaved drafts, foreign paths, stale requests and older replies cannot be overwritten', async t => {
  const { act, file, session, project, reply, history } = await setup(t);
  await assert.rejects(act('../new.txt', 'revert'), /快照/);
  await assert.rejects(act('new.txt', 'restore'), /状态/);
  await assert.rejects(reviewFile(history, session, path.dirname(project), reply.id, { file: 'edited.txt', decision: 'revert' }), /快照/);
  session.workspaceDrafts = { 'edited.txt': { text: 'draft' } };
  await assert.rejects(act('edited.txt', 'revert'), /草稿/);
  delete session.workspaceDrafts;
  await fs.writeFile(file('edited.txt'), 'manual');
  for (const action of ['keep', 'revert']) await assert.rejects(act('edited.txt', action), /再次修改/);
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'manual');
  await act('new.txt', 'revert');
  await fs.writeFile(file('new.txt'), 'manual new');
  await assert.rejects(act('new.txt', 'restore'), /再次修改/);
  assert.equal(await fs.readFile(file('new.txt'), 'utf8'), 'manual new');
  session.messages.push({ role: 'user', id: 'new' });
  await assert.rejects(act('deleted.txt', 'revert'), /最近一轮/);
});

test('uncommitted single-file updates recover from the existing journal', async t => {
  const { root, project, file, session, reply, history } = await setup(t);
  await reviewFile(history, session, project, reply.id, { file: 'edited.txt', decision: 'revert' });
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'before');
  await createTurnHistory(root).recover(() => false);
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'after');
});

test('review dialog changes actions after undo and restore and displays a conflict in place', async t => {
  const { act, file, session, reply } = await setup(t);
  const { document, window } = parseHTML('<html><body><dialog open><div id="changes"></div></dialog></body></html>');
  const host = document.getElementById('changes');
  window.latestTurn = require('../src/latest-turn');
  const context = {
    window, document, runs: new Map(), active: () => session, turnHistoryBusy: false, preparingSend: false,
    api: { reviewTurnFile: async (id, messageId, {file, decision}) => {
      assert.equal(id, session.id); assert.equal(messageId, reply.id);
      await act(file, decision); return { ok: true, session: structuredClone(session) };
    } },
    icon: () => '', icons() {}, escape: value => value, persist: async () => {}, renderMessages() {},
    workspacePanel: { onEvent() {} },
    button: (_glyph, _label, handler) => {
      const button = document.createElement('button'); button.onclick = handler; return button;
    },
  };
  vm.runInNewContext(await fs.readFile(path.resolve(__dirname, '../src/change-summary.js'), 'utf8'), context);
  context.syncChangeSummary(host, reply, session, true);
  const row = () => host.querySelector('[data-change-path="edited.txt"]');
  const press = name => row().querySelector('[data-file-decision="' + name + '"]').onclick();
  await press('keep');
  assert.equal(row().querySelector('.change-decision').textContent, '已保留');
  await press('revert');
  assert.equal(row().querySelector('.change-decision').textContent, '已撤销');
  assert.equal(row().querySelector('[data-file-decision=keep]'), null);
  await press('restore');
  assert.equal(row().querySelector('.change-decision'), null);
  await fs.writeFile(file('edited.txt'), 'manual');
  await press('revert');
  assert.match(row().querySelector('[role=alert]').textContent, /再次修改/);
  assert.equal(context.turnHistoryBusy, false);
});

test('main review handler persists decisions and keeps a whole turn undo/redo consistent; storage failure rolls back', async t => {
  const { file, session, history, project } = await setup(t);
  const source = await fs.readFile(path.resolve(__dirname, '../history-handlers.js'), 'utf8');
  const handlers = {};
  const context = {
    runs: new Map(), sessionHasRuns: () => false, historyBusy: false, workspaceTerminal: null,
    structuredClone, state: { sessions: [session] }, projectKey: value => value,
    turnHistory: history, sessionFiles: { root: async () => project },
    storage: { save() {}, flush() {} },
    require: name => require('../' + name), checked: handler => handler,
    ipcMain: { handle: (name, handler) => { handlers[name] = handler; } },
  };
  vm.runInNewContext(source, context);
  const review = decision => handlers['turn-review-file']({}, 's', 'reply', { file: 'edited.txt', decision });
  const reverted = await review('revert');
  assert.equal(reverted.ok, true, reverted.error);
  assert.equal(reverted.session.historyRevision, 1);
  assert.equal(reverted.session.messages[1].fileReview[0].status, 'reverted');
  assert.equal((await handlers['turn-undo']({}, 's', 'reply')).ok, true);
  assert.equal((await handlers['turn-restore']({}, 's')).ok, true);
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'before');
  let fail = true;
  context.storage.flush = () => { if (fail) { fail = false; throw new Error('disk full'); } };
  assert.match((await review('restore')).error, /disk full/);
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'before');
  assert.equal((await review('restore')).ok, true);
  assert.equal(await fs.readFile(file('edited.txt'), 'utf8'), 'after');
  context.runs.set('other', { project });
  assert.match((await review('revert')).error, /另一个任务/);
});
