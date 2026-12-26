'use strict';
(() => {
  // Scheduled reports can land between the user and reply, or while undo is open.
  function pair(messages = []) {
    const last = messages.findLastIndex(m => !m.scheduleTaskId);
    if (last < 0 || messages[last].role !== 'assistant' || !messages[last].id || messages[last].inProgress) return null;
    for (let first = last - 1; first >= 0; first--) {
      if (messages[first].scheduleTaskId) continue;
      return messages[first].role === 'user' ? { first, last, replyId: messages[last].id } : null;
    }
    return null;
  }
  function restore(current, pending) {
    const result = current.slice();
    if (pending.positions?.length === pending.messages.length) {
      pending.messages.forEach((item, i) => result.splice(pending.positions[i], 0, item));
    } else result.push(...pending.messages); // Legacy multi-turn undo on disk.
    return result;
  }
  const api = { pair, restore };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.latestTurn = api;
})();
