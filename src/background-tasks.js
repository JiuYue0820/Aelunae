'use strict';
// 「后台任务」条：挂在输入框上方的实时任务列表。
//
// 数据来源就是 agent 事件流本身：tool_start 记一条，tool_result 踢一条。
// 只展示"正在跑"的调用，跑完立即移除——这不是历史记录，是当前负载视图。
// 最多展示 3 行，超出后容器内部滚动；标题行的箭头折叠/展开整个列表。
(() => {
  const $ = selector => document.querySelector(selector);
  const MAX_VISIBLE = 3;
  // Providers may reuse call IDs in separate conversations or turns.
  const tasks = new Map();
  let activeOwner = {}, rendered = null;
  let host = null, listBody = null, header = null, countNode = null;
  let collapsed = false;

  const icon = name => window.customIconSvg?.(name) || `<i data-lucide="${name}"></i>`;
  const translate = (text, ...values) => (window.i18n?.translate ? window.i18n.translate(text, ...values) : text);
  const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const keyFor = ({ sessionId, runId, callId } = {}) => sessionId && runId && callId ? JSON.stringify([sessionId, runId, callId]) : null;
  const isActive = task => task.sessionId === activeOwner.sessionId && task.runId === activeOwner.runId;

  // A readable one-line label from the tool and its arguments. Terminal calls
  // show the command; everything else shows the tool plus its first argument.
  function labelFor(event) {
    const args = event.arguments || {};
    if (event.name === 'terminal') return String(args.command || args.reason || 'terminal');
    const first = Object.values(args).find(value => typeof value === 'string' && value.trim());
    return event.name + (first ? ' · ' + first : '');
  }

  function mount() {
    const wrap = $('.composer-wrap');
    if (!wrap) return;
    if (host && host.isConnected) return;
    host = document.createElement('div');
    rendered = null;
    host.className = 'background-tasks';
    host.hidden = true;
    host.innerHTML = `
      <button class="background-tasks-head" type="button" aria-expanded="true">
        <span class="background-tasks-check">${icon('check')}</span>
        <span class="background-tasks-count"></span>
        ${icon('chevron-down')}
      </button>
      <div class="background-tasks-body"><ul class="background-tasks-list" role="list"></ul></div>`;
    header = host.querySelector('.background-tasks-head');
    countNode = host.querySelector('.background-tasks-count');
    listBody = host.querySelector('.background-tasks-body');
    header.onclick = () => {
      collapsed = !collapsed;
      host.classList.toggle('collapsed', collapsed);
      header.setAttribute('aria-expanded', String(!collapsed));
    };
    wrap.prepend(host);
    sync();
  }

  function row(task) {
    const li = document.createElement('li');
    li.className = 'background-task';
    li.dataset.callId = task.callId;
    li.dataset.taskKey = task.key;
    li.innerHTML = `<span class="background-task-spin" aria-label="运行中">${icon('loader-circle')}</span><code class="background-task-label" title="${escapeHtml(task.label)}"></code>`;
    li.querySelector('.background-task-label').textContent = task.label;
    if (task.kind) {
      const badge = document.createElement('span');
      const label = translate(task.kind === 'download' ? '下载中' : '运行中');
      li.append(badge);
      if (window.astryxUI) window.astryxUI.mount(badge, 'Badge', { variant: 'info', label });
      else badge.textContent = label;
    }
    return li;
  }

  function sync() {
    if (!host) return;
    const visible = new Map([...tasks].filter(([, task]) => isActive(task)));
    const signature = JSON.stringify([...visible.keys()]);
    // A background event must not invalidate layout or scroll the active list.
    if (rendered === signature) return;
    rendered = signature;
    const count = visible.size;
    const list = host.querySelector('.background-tasks-list');
    host.hidden = count === 0;
    if (!count) { host.classList.remove('has-tasks'); list.replaceChildren(); return; }
    host.classList.add('has-tasks');
    countNode.textContent = translate('{0} 个后台任务', count);
    // Keep DOM order stable: append new tasks, remove gone ones.
    const existing = new Set([...list.children].map(li => li.dataset.taskKey));
    for (const [key, task] of visible) if (!existing.has(key)) list.append(row(task));
    for (const li of [...list.children]) if (!visible.has(li.dataset.taskKey)) li.remove();
    // Exactly three rows tall, then the body scrolls — a 4th task never grows
    // the strip and pushes the composer down.
    const rowHeight = 26, gap = 2;
    listBody.style.maxHeight = `${MAX_VISIBLE * rowHeight + (MAX_VISIBLE - 1) * gap}px`;
    // Scroll to keep the newest running task visible when the list overflows.
    if (count > MAX_VISIBLE) listBody.scrollTop = listBody.scrollHeight;
    header.title = translate(collapsed ? '展开后台任务' : '收起后台任务');
    header.setAttribute('aria-label', header.title);
  }

  // Public hooks, called from the renderer's agent-event switch.
  function start(event) {
    if (event.name === 'ask_user') return; // The question is already interactive in the reply.
    const key = keyFor(event);
    if (!key || tasks.has(key)) return;
    const task = { key, sessionId: event.sessionId, runId: event.runId, callId: event.callId, name: event.name, label: labelFor(event), startedAt: Date.now() };
    tasks.set(key, task);
    if (isActive(task)) { mount(); sync(); }
  }
  function finish(event) {
    const key = keyFor(event), task = tasks.get(key);
    if (!task || !tasks.delete(key)) return;
    if (isActive(task)) sync();
  }
  function terminal(event) {
    const status = event.status;
    if (!status?.id) return;
    const managed = { ...event, callId: 'terminal-job:' + status.id };
    if (status.state !== 'running') { finish(managed); return; }
    const key = keyFor(managed);
    if (!key || tasks.has(key) || !event.arguments) return;
    tasks.set(key, { key, sessionId: event.sessionId, runId: event.runId, callId: managed.callId, kind: status.monitorType, label: labelFor(event) });
    if (isActive(managed)) { mount(); sync(); }
  }
  function clear(owner = {}) {
    if (!owner.sessionId || !owner.runId) return;
    for (const [key, task] of tasks) if (task.sessionId === owner.sessionId && task.runId === owner.runId) tasks.delete(key);
    if (isActive(owner)) sync();
  }
  function setActive(owner = {}) {
    activeOwner = { sessionId: owner.sessionId, runId: owner.runId };
    mount(); sync();
  }

  window.backgroundTasks = { start, finish, terminal, clear, setActive };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 100));
  else setTimeout(mount, 100);
})();
