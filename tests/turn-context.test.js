'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { captureTurnMessages, requestsExistingBrowser } = require('../src/services/turn-context');

test('a turn snapshot excludes assistant output appended after its user message', () => {
  const messages = [
    { id: 'older-user', role: 'user', content: 'Earlier topic' },
    { id: 'older-assistant', role: 'assistant', content: 'Earlier answer' },
    { id: 'current-user', role: 'user', content: 'Use the browser already open on my desktop' },
    { id: 'scheduled-result', role: 'assistant', content: 'Unrelated scheduled-task result' },
    { id: 'reply-placeholder', role: 'assistant', content: '', inProgress: true },
  ];

  const turn = captureTurnMessages(messages, 'current-user');

  assert.deepEqual(turn.messages.map(message => message.id), ['older-user', 'older-assistant', 'current-user']);
  assert.equal(turn.userMessage, turn.messages.at(-1));
  assert.equal(turn.messages.at(-1).content, 'Use the browser already open on my desktop');
});

test('a missing request message id fails instead of selecting another turn', () => {
  assert.throws(
    () => captureTurnMessages([{ id: 'user-1', role: 'user', content: 'First' }], 'stale-id'),
    /本轮用户消息已不存在/,
  );
});

test('a missing request message id never falls back to a different user turn', () => {
  assert.throws(
    () => captureTurnMessages([{ id: 'user-1', role: 'user', content: 'Unrelated earlier request' }]),
    /本轮用户消息已不存在/,
  );
});

test('a duplicated request message id fails instead of selecting the first matching turn', () => {
  assert.throws(
    () => captureTurnMessages([
      { id: 'duplicate', role: 'user', content: 'Earlier request' },
      { id: 'duplicate', role: 'user', content: 'Current request' },
    ], 'duplicate'),
    /消息标识重复/,
  );
});

test('the existing desktop browser is an explicit per-turn choice', () => {
  assert.ok(requestsExistingBrowser('我这个浏览器指的是我桌面上已经打开的浏览器，不要自己开浏览器'));
  assert.ok(requestsExistingBrowser('Use the browser already open on my desktop'));
  assert.equal(requestsExistingBrowser('帮我在浏览器打开文档'), false);
  assert.equal(requestsExistingBrowser('Research these recipes online'), false);
});

test('a captured attachment cannot change while awaiting the provider', () => {
  const user = { id: 'u', role: 'user', files: [{ text: 'first' }] };
  const turn = captureTurnMessages([user], 'u');
  user.files[0].text = 'replacement';
  assert.equal(turn.userMessage.files[0].text, 'first');
});
