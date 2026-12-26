const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createTurnHistory } = require('../src/services/turn-history');

async function fixture(t, options) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aelunae-history-'));
  const project = path.join(root, 'project'); await fs.mkdir(project);
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  return { root, project, history: createTurnHistory(root, options), file: name => path.join(project, name) };
}
const message = id => ({ id, role: 'assistant' });
async function record(f, id, operation) {
  const turn = await f.history.start({ sessionId: 'session', messageId: id, project: f.project });
  await turn.track(operation); assert.equal((await turn.finish()).available, true);
  return f.history.compose('session', [message(id)]);
}

test('undo and redo restore exact binary contents, deleted files and nested empty directories across restart', async t => {
  const f = await fixture(t);
  await fs.writeFile(f.file('original.bin'), Buffer.from([0, 255, 3]));
  await fs.writeFile(f.file('deleted.txt'), 'keep this');
  await fs.writeFile(f.file('unrelated.txt'), 'outside this operation');
  await record(f, 'first', async () => {
    await fs.writeFile(f.file('original.bin'), Buffer.from([1, 2, 4, 0]));
    await fs.unlink(f.file('deleted.txt'));
    await fs.mkdir(f.file('output/empty'), { recursive: true });
    await fs.writeFile(f.file('output/generated.bin'), Buffer.from([255, 0, 254]));
  });
  await record(f, 'second', () => fs.writeFile(f.file('original.bin'), Buffer.from([7, 8])));
  const reopened = createTurnHistory(f.root), changes = await reopened.compose('session', [message('first'), message('second')]);
  const undo = await reopened.apply(changes, 'undo'); await undo.commit();
  assert.deepEqual(await fs.readFile(f.file('original.bin')), Buffer.from([0, 255, 3]));
  assert.equal(await fs.readFile(f.file('deleted.txt'), 'utf8'), 'keep this');
  await assert.rejects(fs.stat(f.file('output')), { code: 'ENOENT' });
  assert.equal(await fs.readFile(f.file('unrelated.txt'), 'utf8'), 'outside this operation');
  const redo = await reopened.apply(changes, 'redo'); await redo.commit();
  assert.deepEqual(await fs.readFile(f.file('original.bin')), Buffer.from([7, 8]));
  assert.deepEqual(await fs.readFile(f.file('output/generated.bin')), Buffer.from([255, 0, 254]));
  assert.ok((await fs.stat(f.file('output/empty'))).isDirectory());
  await assert.rejects(fs.stat(f.file('deleted.txt')), { code: 'ENOENT' });
});

test('turn completion exposes changed text files for delivery while keeping binary previews empty', async t => {
  const f = await fixture(t);
  await fs.writeFile(f.file('report.html'), '<p>before</p>');
  await fs.writeFile(f.file('image.png'), Buffer.from([0, 255]));
  const turn = await f.history.start({ sessionId: 'session', messageId: 'delivery', project: f.project });
  await turn.track(async () => {
    await fs.writeFile(f.file('report.html'), '<p>generated report</p>');
    await fs.writeFile(f.file('new.txt'), 'hello');
    await fs.writeFile(f.file('image.png'), Buffer.from([1, 254]));
  });

  const result = await turn.finish();

  assert.deepEqual(result.changes, [
    { path: 'image.png', action: 'write', before: '', after: '' },
    { path: 'new.txt', action: 'write', before: '', after: 'hello' },
    { path: 'report.html', action: 'write', before: '<p>before</p>', after: '<p>generated report</p>' },
  ]);
});

test('later manual changes block the complete undo and redo without changing other files', async t => {
  const f = await fixture(t);
  await fs.writeFile(f.file('z.txt'), 'before');
  const changes = await record(f, 'first', async () => { await fs.writeFile(f.file('a.txt'), 'created'); await fs.writeFile(f.file('z.txt'), 'AI'); });
  await fs.writeFile(f.file('z.txt'), 'manual');
  await assert.rejects(f.history.apply(changes, 'undo'), /再次修改/);
  assert.equal(await fs.readFile(f.file('a.txt'), 'utf8'), 'created');
  assert.equal(await fs.readFile(f.file('z.txt'), 'utf8'), 'manual');
  await fs.writeFile(f.file('z.txt'), 'AI');
  await (await f.history.apply(changes, 'undo')).commit();
  await fs.writeFile(f.file('a.txt'), 'manual new file');
  await assert.rejects(f.history.apply(changes, 'redo'), /再次修改/);
  assert.equal(await fs.readFile(f.file('z.txt'), 'utf8'), 'before');
});

test('new files in an AI-created directory prevent deleting the directory', async t => {
  const f = await fixture(t);
  const changes = await record(f, 'first', async () => { await fs.mkdir(f.file('output')); await fs.writeFile(f.file('output/AI.txt'), 'AI'); });
  await fs.writeFile(f.file('output/manual.txt'), 'manual');
  await assert.rejects(f.history.apply(changes, 'undo'), /后续新增/);
  assert.equal(await fs.readFile(f.file('output/AI.txt'), 'utf8'), 'AI');
});

test('manual edits between tools and turns cannot be silently rolled back', async t => {
  const f = await fixture(t);
  await record(f, 'first', () => fs.writeFile(f.file('a'), 'first'));
  await fs.writeFile(f.file('a'), 'manual');
  await record(f, 'second', () => fs.writeFile(f.file('a'), 'second'));
  await assert.rejects(f.history.compose('session', [message('first'), message('second')]), /对话间/);
  const turn = await f.history.start({ sessionId: 'session', messageId: 'third', project: f.project });
  await turn.track(() => fs.writeFile(f.file('a'), 'third'));
  await fs.writeFile(f.file('a'), 'manual again');
  await turn.track(() => fs.writeFile(f.file('a'), 'fourth'));
  assert.equal((await turn.finish()).available, false);
});

test('partial tool failures remain undoable and concurrent writer calls share one history', async t => {
  const f = await fixture(t);
  const turn = await f.history.start({ sessionId: 'session', messageId: 'first', project: f.project });
  await assert.rejects(turn.track(async () => { await fs.writeFile(f.file('a'), 'partial'); throw new Error('command failed'); }), /command failed/);
  await Promise.all([turn.track(() => fs.writeFile(f.file('a'), 'parent')), turn.track(() => fs.writeFile(f.file('a'), 'child'))]);
  assert.equal((await turn.finish()).available, true);
  const changes = await f.history.compose('session', [message('first')]);
  await (await f.history.apply(changes, 'undo')).commit();
  await assert.rejects(fs.stat(f.file('a')), { code: 'ENOENT' });
  await (await f.history.apply(changes, 'redo')).commit();
  assert.equal(await fs.readFile(f.file('a'), 'utf8'), 'child');
});

test('file/directory replacement works in both directions', async t => {
  const f = await fixture(t); await fs.writeFile(f.file('item'), 'original file');
  const changes = await record(f, 'first', async () => { await fs.unlink(f.file('item')); await fs.mkdir(f.file('item')); await fs.writeFile(f.file('item/child'), 'child'); });
  await (await f.history.apply(changes, 'undo')).commit();
  assert.equal(await fs.readFile(f.file('item'), 'utf8'), 'original file');
  await (await f.history.apply(changes, 'redo')).commit();
  assert.equal(await fs.readFile(f.file('item/child'), 'utf8'), 'child');
});

test('a replaced ancestor link is never followed outside the project', async t => {
  const f = await fixture(t);
  const changes = await record(f, 'first', async () => { await fs.mkdir(f.file('nested')); await fs.writeFile(f.file('nested/a'), 'AI'); });
  const external = path.join(f.root, 'external'); await fs.mkdir(external); await fs.writeFile(path.join(external, 'a'), 'external');
  await fs.rename(f.file('nested'), f.file('moved')); await fs.symlink(external, f.file('nested'), process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(f.history.apply(changes, 'undo'), /符号链接|再次修改/);
  assert.equal(await fs.readFile(path.join(external, 'a'), 'utf8'), 'external');
});

test('an interrupted transaction is rolled back unless its conversation commit was saved', async t => {
  const f = await fixture(t); await fs.writeFile(f.file('a'), 'before');
  const changes = await record(f, 'first', () => fs.writeFile(f.file('a'), 'after'));
  await f.history.apply(changes, 'undo');
  await createTurnHistory(f.root).recover(() => false);
  assert.equal(await fs.readFile(f.file('a'), 'utf8'), 'after');
  const applied = await f.history.apply(changes, 'undo');
  await createTurnHistory(f.root).recover(id => id === applied.id);
  assert.equal(await fs.readFile(f.file('a'), 'utf8'), 'before');
});

test('oversized snapshots disable undo without stopping the authorized tool operation', async t => {
  const f = await fixture(t, { maxBytes: 3 }); await fs.writeFile(f.file('large'), 'large file');
  const turn = await f.history.start({ sessionId: 'session', messageId: 'first', project: f.project });
  await turn.track(() => fs.writeFile(f.file('result'), 'done'));
  assert.equal((await turn.finish()).available, false);
  assert.equal(await fs.readFile(f.file('result'), 'utf8'), 'done');
  await assert.rejects(f.history.compose('session', [message('first')]), /快照容量/);
});

test('scoped file tools avoid unrelated large assets and restore newly created parents', async t => {
  const f = await fixture(t, { maxBytes: 16 });
  await fs.writeFile(f.file('large'), 'x'.repeat(100));
  const turn = await f.history.start({ sessionId: 'session', messageId: 'first', project: f.project });
  await turn.track(async () => { await fs.mkdir(f.file('new/nested'), { recursive: true }); await fs.writeFile(f.file('new/nested/a'), 'small'); }, { relative: 'new/nested/a' });
  assert.equal((await turn.finish()).available, true);
  await (await f.history.apply(await f.history.compose('session', [message('first')]), 'undo')).commit();
  await assert.rejects(fs.stat(f.file('new')), { code: 'ENOENT' });
  assert.equal((await fs.readFile(f.file('large'))).length, 100);
});

test('a mid-restore filesystem failure restores previously changed files', async t => {
  const f = await fixture(t);
  for (const name of ['a', 'z']) await fs.writeFile(f.file(name), 'before');
  const changes = await record(f, 'first', async () => { for (const name of ['a', 'z']) await fs.writeFile(f.file(name), 'after'); });
  const rename = fs.rename; let failed = false;
  fs.rename = async (from, to) => {
    if (!failed && path.basename(from).startsWith('.aelunae-restore-') && to === f.file('z')) { failed = true; throw new Error('simulated sharing violation'); }
    return rename(from, to);
  };
  try { await assert.rejects(f.history.apply(changes, 'undo'), /sharing violation/); }
  finally { fs.rename = rename; }
  for (const name of ['a', 'z']) assert.equal(await fs.readFile(f.file(name), 'utf8'), 'after');
});
