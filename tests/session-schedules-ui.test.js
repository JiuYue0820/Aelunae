'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function resultView(message) {
  const markdown = require('markdown-it')({ html: false, breaks: true });
  const context = { window: { i18n: { language: 'zh-CN' } }, responseState: require('../src/response-state'), Date, escape: markdown.utils.escapeHtml, icon: name => `<svg data-icon="${name}"></svg>`, messageMarkdown: markdown };
  vm.runInNewContext(read('src/response-view.js'), context);
  return require('linkedom').parseHTML(context.renderScheduledResult(message)).document;
}

test('scheduled results separate legacy titles, markdown content, state and timestamps', () => {
  const view = resultView({ id: 'schedule-1', scheduleTaskId: 'task-1', content: '⏰ 定时任务：打开 Edge 浏览器（一次性测试）\n\n已完成 **打开操作**。', scheduleStatus: 'complete', time: '2026-11-15T06:00:17.000Z' });
  assert.equal(view.querySelector('.schedule-result-title').textContent, '打开 Edge 浏览器（一次性测试）');
  assert.equal(view.querySelector('.schedule-result-body strong').textContent, '打开操作');
  assert.equal(view.querySelector('.schedule-result-status').textContent, '已完成');
  assert.equal(view.querySelector('time').getAttribute('datetime'), '2026-11-15T06:00:17.000Z');
  assert.equal(view.querySelector('[data-copy-schedule]').dataset.copySchedule, 'schedule-1');
  assert.equal(view.querySelectorAll('header, .response-summary').length, 0);
});

test('scheduled result cards escape metadata and preserve safe markdown rendering', () => {
  const title = '<img src=x onerror=alert(1)>', id = '" onclick="alert(1)';
  const view = resultView({ id, scheduleTitle: title, content: '<script>alert(1)</script>\n\n[bad](javascript:alert(1))', scheduleStatus: 'failed', time: 'invalid' });
  assert.equal(view.querySelector('.schedule-result-title').textContent, title);
  assert.equal(view.querySelector('[data-copy-schedule]').dataset.copySchedule, id);
  assert.equal(view.querySelectorAll('script, img, [onclick], a[href^=javascript], time').length, 0);
  assert.equal(view.querySelector('.schedule-result').classList.contains('is-failed'), true);
});

test('scheduled result cards support old unstructured results, cancellation and title-only messages', () => {
  let view = resultView({ id: 'old', scheduleTaskId: 'old-task', content: '旧任务的结果' });
  assert.equal(view.querySelector('.schedule-result-title').textContent, '定时任务');
  assert.equal(view.querySelector('.schedule-result-body').textContent.trim(), '旧任务的结果');
  view = resultView({ id: 'cancel', content: '⏰ 定时任务：取消测试\n\n本次定时任务已取消。' });
  assert.equal(view.querySelector('.schedule-result-status').textContent, '已取消');
  view = resultView({ id: 'failure', content: '⏰ 定时任务：失败测试\n\n执行失败：网络错误' });
  assert.equal(view.querySelector('.schedule-result-status').textContent, '执行失败');
  view = resultView({ id: 'title', content: '⏰ 定时任务：仅有标题' });
  assert.equal(view.querySelector('.schedule-result-title').textContent, '仅有标题');
  assert.equal(view.querySelector('.schedule-result-body'), null);
});

test('schedule preload forwards session ownership and unsubscribes change/result listeners', async () => {
  let api; const calls = [], listeners = new Map();
  const ipcRenderer = { invoke: (...args) => { calls.push(args); return Promise.resolve(); }, on: (name, listener) => listeners.set(name, listener), removeListener: (name, listener) => { if (listeners.get(name) === listener) listeners.delete(name); } };
  vm.runInNewContext(read('preload.js'), { process: { argv: [] }, require: () => ({ contextBridge: { exposeInMainWorld: (_name, value) => { api = value; } }, ipcRenderer }) });
  await api.schedules('session-a'); await api.enableSchedule('task-a', false, 'session-a'); await api.removeSchedule('task-a', 'session-a');
  await api.runSchedule('task-a', 'session-a'); await api.cancelSchedule('task-a', 'session-a'); await api.scheduleDetail('task-a', 'session-a');
  assert.deepEqual(calls, [['schedules-list', 'session-a'], ['schedules-enable', 'task-a', false, 'session-a'], ['schedules-remove', 'task-a', 'session-a'], ['schedules-run', 'task-a', 'session-a'], ['schedules-cancel', 'task-a', 'session-a'], ['schedules-detail', 'task-a', 'session-a']]);
  for (const [method, event] of [['onSchedulesChanged', 'schedules-changed'], ['onScheduleResult', 'schedule-result']]) {
    let received; const off = api[method](value => { received = value; }); const payload = { sessionId: 'session-a' };
    listeners.get(event)({}, payload); assert.equal(received, payload); off(); assert.equal(listeners.has(event), false);
  }
});

function controller() {
  const file = path.join(root, 'src/session-schedules.js');
  assert.ok(fs.existsSync(file), 'a session schedule controller must exist');
  const context = { window: {}, document: { querySelector: () => null }, setTimeout, clearTimeout, Date };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), context); return context.window.sessionSchedules;
}

test('schedule badges belong to a session and retain paused tasks', () => {
  const ui = controller();
  ui.update({ tasks: [{ id: 'a', sessionId: 'one', enabled: false }, { id: 'b', sessionId: 'two', enabled: true }], approvals: [] });
  assert.match(ui.badge('one'), /alarm-clock/); assert.match(ui.badge('one'), /paused/);
  assert.match(ui.badge('two'), /alarm-clock/); assert.doesNotMatch(ui.badge('two'), /paused/); assert.equal(ui.badge('none'), '');
  ui.update({ tasks: [], approvals: [] }); assert.equal(ui.badge('one'), '');
});

test('the schedule form preserves daily, hourly intervals, windows and one-shot plans', () => {
  const ui = controller(); const plain = value => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(ui.buildSchedule({ type: 'interval', interval: '2', unit: 'hours' })), { type: 'interval', minutes: 120 });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'daily', time: '09:30', days: [1, 3] })), { type: 'daily', time: '09:30', days: [1, 3] });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'window', start: '12:00', end: '22:00', interval: '30', unit: 'minutes', days: [] })), { type: 'window', start: '12:00', end: '22:00', minutes: 30, days: [] });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'once', at: '2027-01-02T16:00' })), { type: 'once', at: '2027-01-02T16:00' });
});

test('the schedule form preserves seconds and relative one-shot delays', () => {
  const ui = controller(), plain = value => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(ui.buildSchedule({ type: 'interval', interval: '5', unit: 'seconds' })), { type: 'interval', seconds: 5 });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'once', onceMode: 'delay', delay: '5', delayUnit: 'seconds' })), { type: 'once', delaySeconds: 5 });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'once', onceMode: 'delay', delay: '2', delayUnit: 'minutes' })), { type: 'once', delaySeconds: 120 });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'once', at: '2027-01-02T16:00:07' })), { type: 'once', at: '2027-01-02T16:00:07' });
  assert.deepEqual(plain(ui.buildSchedule({ type: 'daily', time: '09:30:12', days: [] })), { type: 'daily', time: '09:30:12', days: [] });
});

function mountedController(seed = [], renderSessions = () => {}) {
  const { parseHTML } = require('linkedom');
  const { window, document } = parseHTML('<html><body><div id="app"><aside id="chatSummary"><div id="summarySchedules"></div></aside></div></body></html>');
  window.HTMLElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  window.HTMLElement.prototype.close = function () { this.removeAttribute('open'); };
  // Linkedom exposes select.value as read-only; reproduce the browser setter.
  const selectValue = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');
  Object.defineProperty(window.HTMLSelectElement.prototype, 'value', { ...selectValue, set(value) { for (const option of this.options) option.removeAttribute('selected'); [...this.options].find(option => option.value === String(value))?.setAttribute('selected', ''); } });
  const calls = [];
  const api = {
    schedules: async () => ({ tasks: seed, approvals: [] }),
    saveSchedule: async task => { calls.push(['save', task]); },
    scheduleDetail: async (id, owner) => { calls.push(['detail', id, owner]); return { ...seed.find(item => item.id === id), history: [] }; },
  };
  vm.runInNewContext(read('src/session-schedules.js'), { window, document, api, renderSessions, Date, setTimeout, clearTimeout, notice: message => { throw Error(message); } });
  const ui = window.sessionSchedules; ui.initialize(document.querySelector('#summarySchedules')); ui.sync('one'); ui.update({ tasks: seed, approvals: [] });
  return { ui, document, calls };
}

test('schedule progress updates the open panel and rebuilds the sidebar only for badge changes', () => {
  let sidebarRenders = 0;
  const own = { id: 'a', sessionId: 'one', title: 'Render', enabled: true };
  const other = { id: 'b', sessionId: 'two', title: 'Paused', enabled: false };
  const { ui, document } = mountedController([own, other], () => sidebarRenders++);
  sidebarRenders = 0;
  const updateOwner = tasks => ui.update({ tasks, approvals: [] }, 'one');
  for (let i = 1; i <= 20; i++) updateOwner([{ ...own, title: `Render ${i}`, running: true }]);
  assert.equal(sidebarRenders, 0, '20 progress updates keep the same active clock badge');
  assert.match(document.querySelector('#sessionScheduleList').textContent, /Render 20/);
  updateOwner([{ ...own, enabled: false }, { ...own, id: 'c', enabled: false, running: true }]);
  assert.equal(sidebarRenders, 0, 'one running task keeps the shared badge active');
  updateOwner([{ ...own, enabled: false }]);
  assert.equal(sidebarRenders, 1);
  assert.match(ui.badge('one'), /paused/);
  assert.match(ui.badge('two'), /paused/, 'a scoped update preserves other sessions');
  ui.update({ tasks: [{ ...other, sessionId: 'three' }, other], approvals: [] });
  assert.equal(sidebarRenders, 2, 'moving a badge changes the sidebar even when its count stays constant');
  assert.equal(ui.badge('one'), '');
  assert.match(ui.badge('three'), /paused/);
});

test('compact schedule rows open actions in details and keep a collapsible header', async () => {
  const { document, calls } = mountedController([{ id: 'a', sessionId: 'one', title: '每日小提醒', prompt: '提醒喝水', enabled: false, execution: 'execute', schedule: { type: 'daily', time: '20:00', days: [] }, scheduleText: '每天 20:00' }]);
  const list = document.querySelector('#sessionScheduleList'), toggle = document.querySelector('#sessionScheduleToggle');
  assert.ok(toggle, 'the task panel must have an accessible folding header');
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(list.querySelectorAll('.session-schedule-open').length, 1);
  assert.equal(list.querySelectorAll('.hub-toolbar').length, 0, 'routine actions belong in task detail rather than every row');
  toggle.click(); assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(document.querySelector('#sessionScheduleBody').hidden, true);
  toggle.click();
  list.querySelector('.session-schedule-open').click();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(calls, [['detail', 'a', 'one']]);
  const details = document.querySelector('#sessionScheduleDialog');
  assert.equal(details.hasAttribute('open'), true);
  assert.match(details.textContent, /提醒喝水/);
  for (const label of ['启用', '立即运行', '编辑', '历史', '删除']) assert.match(details.textContent, new RegExp(label));
});

test('many schedules support search without removing the persistent add entry', () => {
  const seed = Array.from({ length: 30 }, (_, index) => ({ id: 'task-' + index, sessionId: 'one', title: '例行任务 ' + index, scheduleText: '每天 20:00', enabled: false }));
  const { ui, document } = mountedController(seed);
  const search = document.querySelector('#sessionScheduleSearch');
  assert.ok(search, 'large task lists must offer a search field');
  assert.equal(search.hidden, false);
  search.value = '任务 27'; search.dispatchEvent(new document.defaultView.Event('input'));
  assert.equal(document.querySelectorAll('.session-schedule-open').length, 1);
  assert.equal(document.querySelector('#sessionScheduleCount').textContent, '30');
  assert.ok(document.querySelector('#sessionScheduleAdd'));
  ui.update({ tasks: seed, approvals: [{ id: 'approval-1', taskId: 'task-0', sessionId: 'one', payload: { tool: 'terminal', arguments: {} } }] });
  assert.equal(document.querySelectorAll('.session-schedule-approval').length, 1, 'search must not hide pending approvals');
  assert.match(document.querySelector('#sessionSchedulePending').textContent, /1/);
  const css = read('src/workspace-panel.css');
  assert.match(css, /\.session-schedules-list\s*\{[^}]*max-height:[^}]*overflow-y:\s*auto/s);
});

test('seconds-capable forms disable unrelated timing fields before browser validation', () => {
  const { document } = mountedController();
  document.querySelector('#sessionScheduleAdd').click();
  const field = id => document.querySelector('#sessionSchedule' + id);
  assert.equal(field('Execution').value, 'execute');
  assert.equal(field('Time').step, '1'); assert.equal(field('At').step, '1');
  const wrapped = field('OnceMode'), wrapper = document.createElement('span'); wrapped.before(wrapper); wrapper.append(wrapped);
  field('Type').value = 'once'; field('Type').dispatchEvent(new document.defaultView.Event('change'));
  assert.equal(wrapped.closest('label').hidden, false, 'custom select wrappers must not leave their field labels hidden');
  assert.equal(field('Interval').disabled, true, 'a hidden invalid interval must not prevent a one-shot form submission');
  assert.equal(field('Delay').disabled, false); assert.equal(field('At').disabled, true);
  field('OnceMode').value = 'at'; field('OnceMode').dispatchEvent(new document.defaultView.Event('change'));
  assert.equal(field('Delay').disabled, true); assert.equal(field('At').disabled, false);
});

test('schedule results merge once into their own conversation without switching', () => {
  const source = read('src/renderer.js');
  const code = source.match(/function receiveScheduleResult\(event\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(code, 'the renderer must reconcile persisted scheduled results');
  const state = { activeSessionId: 'a', sessions: [{ id: 'a', messages: [] }, { id: 'b', messages: [] }] };
  let renders = 0, saves = 0;
  const context = { state, loaded: true, renderSessions: () => { renders++; }, renderMessages: () => { renders++; }, scheduleSave: () => { saves++; }, active: () => state.sessions[0] };
  vm.runInNewContext(code, context);
  const message = { id: 'result-1', role: 'assistant', content: '完成', time: '2026-11-15T12:00:00Z', scheduleTaskId: 'task-b', scheduleRunId: 'run-b' };
  context.receiveScheduleResult({ sessionId: 'b', message }); context.receiveScheduleResult({ sessionId: 'b', message });
  assert.equal(state.activeSessionId, 'a'); assert.equal(state.sessions[0].messages.length, 0); assert.equal(state.sessions[1].messages.length, 1); assert.equal(saves, 1);
  assert.doesNotMatch(code, /renderActive|activeSessionId\s*=/);
  context.receiveScheduleResult({ sessionId: 'missing', message }); assert.equal(saves, 1);
});

test('session schedule controls mount in the conversation rail and leave the global menu', () => {
  assert.doesNotMatch(read('src/agent-hub.js'), /sidebarSchedules|async function scheduleHub/);
  const renderer = read('src/renderer.js');
  assert.ok(/sessionSchedules\?\.initialize\(\$\('#summarySchedules'\)\)/.test(renderer));
  assert.ok(/sessionSchedules\?\.sync\(s.id\)/.test(renderer));
  assert.match(read('src/session-sidebar.js'), /sessionSchedules\?\.badge\(session.id\)/);
  assert.equal(mountedController().document.querySelectorAll('#chatSummary #summarySchedules > #sessionSchedules').length, 1);
});

test('unbound legacy schedules remain visible and require an explicit owner choice', () => {
  const file = path.join(root, 'src/session-schedules.js');
  const source = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  assert.match(source, /旧任务待绑定/);
  assert.match(source, /绑定到本会话/);
  assert.match(source, /tasks\.filter\(task => !task\.sessionId\)/);
  assert.match(source, /sessionId: owner[\s\S]*?enabled: false/);
});

test('editing a one-shot uses its pinned zone and preserves the exact second fold and milliseconds', async () => {
  const schedule = { type: 'once', at: '2027-10-31T01:15:00.125Z', timeZone: 'Europe/Vienna' };
  const { document, calls } = mountedController([{ id: 'a', sessionId: 'one', prompt: 'test', enabled: true, schedule }]);
  document.querySelector('.session-schedule-open').click();
  await new Promise(resolve => setTimeout(resolve, 0));
  [...document.querySelectorAll('#sessionScheduleDialog button')].find(button => button.textContent.trim() === '编辑').click();
  const form = document.querySelector('#sessionScheduleForm');
  assert.ok(form);
  assert.match(form.textContent, /Europe\/Vienna/);
  assert.match(document.querySelector('#sessionScheduleAt').value, /^2027-10-31T02:15(:00)?$/);
  await form.onsubmit({ preventDefault() {} });
  assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1)[1].schedule)), schedule);
});
