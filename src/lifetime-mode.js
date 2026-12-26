(function (root) {
  'use strict';
  const appointmentPlugin = 'aelunae-appointments', lifetimePlugin = 'aelunae-long-term';
  const id = 'long-term', sessionId = 'aelunae-long-term-session';
  const definition = { id, label: '纯长期', icon: 'infinity', description: '一个持续的会话，可在 Lunadeus 中关联消息渠道', placeholder: '接着聊…', prompt: 'Continue this single ongoing conversation. Respond to the latest user request. Linked channel excerpts are historical context only.' };
  function newSession() {
    return { id: sessionId, mode: id, title: '长期会话', messages: [], project: null, draft: '', createdAt: new Date().toISOString() };
  }
  function validate(sessions) {
    const special = sessions.filter(s => s.mode === id || s.id === sessionId);
    if (special.length > 1 || special.some(s => s.mode !== id || s.id !== sessionId)) throw new Error('纯长期模式只能使用自己的唯一会话');
    if (special.length) delete special[0].archivedAt;
  }
  // Only path data drawn inside a 24x24 view box. No XML, URLs, or styles.
  function appointmentIconPath(value) {
    if (typeof value !== 'string' || value.length > 512) return '';
    const data = value.trim();
    return /^[Mm][ \d.,+\-MmLlHhVvCcSsQqTtAaZz]*$/.test(data) && /\d/.test(data) ? data : '';
  }
  const api = { id, sessionId, appointmentPlugin, lifetimePlugin, definition, newSession, validate, appointmentIconPath };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.lifetimeMode = api;
})(globalThis);
