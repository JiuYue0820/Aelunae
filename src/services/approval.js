// Commands that only read within the project and take no option able to launch
// or escape (ripgrep's --pre, git's pager hooks, dir's path arguments).
function isReadOnlyCommand(command) {
  if (!command || command.length > 400) return false;
  // Shell metacharacters can chain or substitute another command; a read-only
  // command never needs them.
  if (/[|;&<>$`(){}!\r\n]/.test(command)) return false;
  const parts = command.split(/\s+/);
  const [head, ...rest] = parts;
  const safeFlags = new Set(['-n', '-i', '-l', '--files', '--hidden', '-c', '-w', '--count', '--no-ignore', '-g']);
  // A quoted absolute path starts with a quote, so strip matching quotes before
  // deciding: drive letters, rooted paths, home paths and any `..` segment all
  // mean the command can read outside the project.
  // Strip matching quotes, then refuse anything that can leave the project:
  // drive letters, rooted or home paths, and any '..' path segment.
  const unquote = value => value.length > 1 && (value[0] === '"' || value[0] === "'") && value[value.length - 1] === value[0] ? value.slice(1, -1) : value;
  const escapes = value => {
    const raw = unquote(value);
    const first = raw[0] || '';
    if (first === '"' || first === "'" || raw.endsWith('"') || raw.endsWith("'")) return true;
    if (first.charCodeAt(0) === 92 || first === '/' || first === '~') return true;
    return /^[A-Za-z]:/.test(raw) || raw.split(String.fromCharCode(92)).join('/').split('/').includes('..');
  };
  const name = head.toLowerCase();
  if (name === 'pwd' || name === 'get-location') return rest.length === 0;
  if (name === 'ls' || name === 'dir' || name === 'get-childitem') return rest.every(value => !value.startsWith('-') && !escapes(value));
  if (name === 'node' || name === 'npm') return rest.length === 1 && rest[0] === '--version';
  if (name === 'rg') {
    const targets = [];
    for (let index = 0; index < rest.length; index++) {
      const value = rest[index];
      if (value === '--pre' || value.startsWith('--pre=') || value === '--pre-glob') return false;
      if (value.startsWith('--')) { if (!safeFlags.has(value)) return false; continue; }
      if (value.startsWith('-') && value.length > 1) { if (!safeFlags.has(value)) return false; continue; }
      if (escapes(value)) return false;
      targets.push(value);
    }
    return targets.length > 0;
  }
  if (name === 'git') {
    const [sub, ...more] = rest;
    if (!['status', 'diff', 'log'].includes(sub)) return false;
    return more.every(value => value === '--short' || value === '--oneline' || value === '--stat' || value === '--name-only' || !value.startsWith('-') && !escapes(value));
  }
  return false;
}

function needsApproval(mode, name, args = {}) {
  if (name === 'terminal_status' || name === 'plan' || name === 'ask_user' || name === 'schedules' && args.action === 'list') return false;
  if (name === 'selenodesigner' && ['list', 'load', 'styles'].includes(args.action)) return false;
  if (mode === 'all') return false;
  // The compact desk driver is the same capability as computer: the mode that
  // grants desktop control grants both.
  if (mode === 'computer' && (name === 'computer' || name === 'browser' || name === 'desk')) return false;
  // Only simple, known read-only commands bypass confirmation in CMD mode.
  // A bare prefix match is unsafe: `rg --pre <program>` executes arbitrary code
  // and `dir ..\..\` walks outside the sandbox, so flags and targets are checked.
  if (mode === 'cmd' && name === 'terminal') return !isReadOnlyCommand(String(args.command || '').trim());
  return true;
}

// Approval for runs nobody is watching (message channels, scheduled tasks):
// read-only work never waits for a person, everything else asks unless the
// user chose fully automatic execution. Unknown tools fail closed.
function unattendedNeedsApproval(mode, name, args = {}) {
  if (name === 'plan' || name === 'ask_user') return false;
  if (name === 'schedules' && args.action === 'list') return false;
  if (mode === 'all') return false;
  if (name === 'files') return !['read', 'list', 'search'].includes(args.action || 'read');
  if (name === 'web') return false;
  if (name === 'skills') return !['read', 'list'].includes(args.action || 'list');
  if (name === 'memory') return args.action !== 'read';
  if (name === 'artifacts') return args.action !== 'capabilities';
  if (name === 'terminal') return !isReadOnlyCommand(String(args.command || '').trim());
  return needsApproval(mode, name, args);
}

function createApprovalBroker({ onRequest = () => {}, questionTimeoutMs = 90000 } = {}) {
  const pending = new Map();
  function request(payload, signal, emit) {
    signal.throwIfAborted();
    const id = require('node:crypto').randomUUID();
    return new Promise((resolve, reject) => {
      const waiting = new AbortController();
      let timer;
      const expiresAt = payload.type === 'question' && payload.runKey?.startsWith('session:') ? Date.now() + questionTimeoutMs : null;
      const cleanup = () => { clearTimeout(timer); pending.delete(id); signal.removeEventListener('abort', abort); waiting.abort(); };
      const abort = () => { cleanup(); reject(signal.reason); };
      pending.set(id, { type: payload.type, payload, emit, expiresAt, resolve: answer => { cleanup(); resolve(answer); } });
      signal.addEventListener('abort', abort, { once: true });
      // If the emit itself throws (renderer already closed), the promise rejects
      // and nothing else would ever settle this entry — drop it right away.
      if (expiresAt != null) timer = setTimeout(() => expire(id), questionTimeoutMs);
      try { emit({ ...payload, id, ...(expiresAt != null && { expiresAt }) }); }
      catch (error) { cleanup(); reject(error); return; }
      Promise.resolve().then(() => { if (pending.has(id)) return onRequest(payload, id, waiting.signal); }).catch(() => {});
    });
  }
  function settle(id, entry, value, type = 'request_resolved') {
    // Remove the request before notifying listeners: delivery can re-enter or throw.
    entry.resolve(value);
    try { entry.emit({ ...value, type, id }); }
    catch { /* The renderer may have closed since the initial request. */ }
  }
  function expire(id) {
    const entry = pending.get(id);
    if (entry) settle(id, entry, { approved: false, expired: true, text: '等待回答超时' });
  }
  function answer(id, value) {
    const entry = pending.get(id);
    if (!entry) return false;
    if (entry.expiresAt != null && Date.now() >= entry.expiresAt) {
      expire(id);
      return false;
    }
    if (entry.type === 'question' && value.approved && (entry.payload.questions || entry.payload.choiceRules)) {
      const pages = require('../question-pages');
      const answers = pages.readAnswers(pages.pages(entry.payload), entry.payload.questions ? value.answers : [value]);
      if (entry.payload.questions) value = { ...value, answers, text: answers.map(a => [...a.selected, a.text].filter(Boolean).join('；')).join('\n') };
    }
    settle(id, entry, value);
    return true;
  }
  function applyMode(mode) {
    for (const [id, entry] of pending) if (entry.type === 'approval' && !needsApproval(mode, entry.payload.tool, entry.payload.arguments)) {
      settle(id, entry, { approved: true }, 'approval_resolved');
    }
  }
  function answerForOwner(id, owner, value) {
    return typeof owner === 'string' && owner.length > 0 && pending.get(id)?.payload.runKey === owner && answer(id, value);
  }
  return { request, answer, answerForOwner, applyMode, has: (id, type) => pending.get(id)?.type === type, ownerOf: id => pending.get(id)?.payload.runKey };
}
module.exports = { needsApproval, unattendedNeedsApproval, isReadOnlyCommand, createApprovalBroker };
