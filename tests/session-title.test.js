const test = require('node:test');
const assert = require('node:assert/strict');
const { needsTitle, cleanTitle, generateSessionTitle } = require('../src/services/session-title');
const session = () => ({ title: '未命名会话', autoTitlePending: true, messages: [{ role: 'user', content: 'Design a document organizer' }] });
test('only the first turn is automatically named and manual names win', () => {
  assert.equal(needsTitle(session()), true);
  assert.equal(needsTitle({ ...session(), titleManuallySet: true }), false);
  assert.equal(needsTitle({ ...session(), autoTitleGenerated: true }), false);
  const second = session(); second.messages.push({ role: 'user', content: 'next' });
  assert.equal(needsTitle(second), false);
});
test('a local Selenodesigner index does not count as the first task for session naming', async () => {
  const loaded = { ...session(), messages: [{ role: 'user', content: ' /plugin/SELENODESIGNER  ', images: [], files: [] }] };
  assert.equal(needsTitle(loaded), false);
  assert.equal(needsTitle({ ...loaded, messages: [{ ...loaded.messages[0], files: [{ name: 'brief.txt' }] }] }), true);
  loaded.messages.push({ role: 'assistant', content: 'Categories' }, ...session().messages);
  assert.equal(needsTitle(loaded), true);
  const title = await generateSessionTitle({}, loaded, { chat: async (_provider, messages) => {
    assert.equal(messages[1].content, 'Design a document organizer');
    return { content: 'Organize documents' };
  } });
  assert.equal(title, 'Organize documents');
});
test('title request is separate, localized and emits no tokens or tool calls', async () => {
  const title = await generateSessionTitle({ id: 'provider' }, session(), { language: 'fr-FR', chat: async (provider, messages, options) => {
    assert.equal(provider.reasoningLevel, 'off');
    assert.match(messages[0].content, /French/);
    assert.equal(messages.length, 2);
    assert.equal(messages[1].content, 'Design a document organizer');
    assert.equal(options.onToken, undefined); assert.equal(options.tools, undefined);
    return { content: '"Organisation des documents"' };
  } });
  assert.equal(title, 'Organisation des documents');
});
test('title service failure falls back without blocking the task; cancellation propagates', async () => {
  assert.equal(await generateSessionTitle({}, session(), { chat: async () => { throw Error('offline'); } }), 'Design a document organizer');
  const controller = new AbortController(); controller.abort();
  await assert.rejects(generateSessionTitle({}, session(), { signal: controller.signal, chat: async () => { throw Error('offline'); } }), { name: 'AbortError' });
});
test('untrusted title formatting is bounded', () => {
  assert.equal(cleanTitle('## "Project plan"\nExtra explanation'), 'Project plan');
  assert.equal([...cleanTitle('😀'.repeat(90))].length, 48);
});
