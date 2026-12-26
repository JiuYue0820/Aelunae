(function (root) {
  'use strict';
  function isBlank(session) {
    const title = typeof session?.title === 'string' ? session.title.trim() : '';
    return (!title || title === '未命名会话' && !session.titleManuallySet) && !session?.messages?.length;
  }
  const api = { isBlank };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.sessionEligibility = api;
})(globalThis);
