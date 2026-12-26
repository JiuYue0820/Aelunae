'use strict';
const { clean, vocabulary, choose, isQuestion } = require('./language');
const { randomUUID } = require('node:crypto');
// No remote approval or action is inferred from silence, idle time or a notification.
function attention({ get, idle, send, remote, now = Date.now }) {
  let pending = null,
    delivering = false;
  function ask(text, options, request = '', confirmWork = false) {
    pending = { id: randomUUID(), text, options, since: now(), sent: false, request, confirmWork };
    send('options', pending);
    return pending;
  }
  function clear() {
    pending = null;
    send('options', null);
  }
  async function tick() {
    if (!pending || pending.sent || delivering) return;
    const item = pending,
      config = get(),
      age = now() - item.since;
    const away = idle() >= 180;
    if (age < (config.waitSeconds || 180) * 1000 && !(away && age >= 15000)) return;
    delivering = true;
    item.sent = true;
    try {
      if (config.notifyTo) await remote(config.notifyTo, item.text, item.options);
      if (item !== pending) return;
      send('reminder', { phone: !!config.offerPhone, away, sent: !!config.notifyTo });
    } catch (e) {
      if (item !== pending) return;
      send('reminder', { phone: !!config.offerPhone, away, sent: false, error: '提醒未送达，' + e.message });
    } finally {
      delivering = false;
    }
  }
  return { ask, clear, tick, current: () => pending };
}
function speechTurn(input) {
  const text = String(input.text || '').trim(),
    token = clean(text);
  if (!token) return 'ignore';
  const words = vocabulary(text);
  const expecting = !!input.waiting || isQuestion(input.context || '');
  if (words.stop) return 'allow';
  if (words.filler) {
    // A short assent can continue an explicit yes/no conversation, but cannot select an option.
    if (input.waiting || !expecting || input.gapMs >= 4500 || !/^(?:嗯|唔)$/.test(token)) return 'ignore';
    return 'allow';
  }
  if (expecting && (words.answer || words.option)) return 'allow';
  if (!expecting && words.feedback && (input.speaking || input.gapMs >= 1800)) return 'ignore';
  if (/^(?:不要|取消|不对|不是|不是这个|cancel)$/.test(token)) return 'allow';
  return 'model';
}
function choice(pending, text) {
  if (pending) return choose(pending.options, text);
}
module.exports = { attention, speechTurn, choice };
