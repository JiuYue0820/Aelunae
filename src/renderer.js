'use strict';
const $ = s => document.querySelector(s);
const api = window.aelunae;
const defaults = { ...aelunaeAppearance.normalize(), providers: [], defaultProviderId: '', sidebarTransparency: 0 };
// Astryx's accent is monochrome: the inverted text colour. The selectable
// "theme colour" is therefore a choice of neutrals, not of hues — a saturated
// accent is not part of this design system.
const brandAccents = new Map(Object.entries(aelunaeAppearance.accents));
const neutralAccents = brandAccents;
const darkBackgrounds = ['ink'];
const lightBackgrounds = ['paper'];
let state, loaded = false, settingsPage = 0, saveTimer, directoryVersion = 0, captureSelection;
let preparingSend = false;
// Each session runs independently. `run` is the active session's run, which is what every view renders.
const runs = new Map();
const reasoningWrites = new Map();
let settingsReturnFocus, settingsRailEntry;
let runOverride;
Object.defineProperty(window, 'run', { configurable: true, get: () => runOverride !== undefined ? runOverride : runs.get(state?.activeSessionId) || null, set: value => { runOverride = value ?? undefined; } });
const runFor = runId => [...runs.values()].find(item => item.runId === runId);
let turnHistoryBusy = false;
let receiveAgentEvent;
function receiveScheduleResult(event) {
  if (!loaded || !event?.sessionId || !event.message?.id || event.message.role !== 'assistant') return;
  const target = state.sessions.find(item => item.id === event.sessionId);
  if (!target) return;
  target.messages ||= [];
  if (target.messages.some(message => message.id === event.message.id)) return;
  target.messages.push(event.message);
  target.updatedAt = event.message.time || target.updatedAt;
  if (active()?.id === target.id) renderMessages(event.message.id, false);
  renderSessions(); scheduleSave();
}
function requestBlock(blocks, id) {
  for (const block of blocks || []) {
    if (block.kind === 'request' && block.requestId === id) return block;
    const nested = block.child && requestBlock(block.child.timeline || block.child.blocks, id);
    if (nested) return nested;
  }
  return null;
}
function updateAgentRequestSubmit(card) {
  if (card.dataset.requestType !== 'question') return;
  refreshQuestionPage(card);
}
async function answerAgentRequest(card, approved) {
  const id = card.dataset.requestId, messageEl = card.closest('[data-message-id]');
  const owner = [...runs.values()].find(item => item.request?.id === id)
    || [...runs.values()].find(item => item.messageId === messageEl?.dataset.messageId && item.sessionId === active()?.id);
  const message = owner && state.sessions.find(session => session.id === owner.sessionId)?.messages.find(item => item.id === owner.messageId);
  const request = owner?.request?.id === id ? owner.request : requestBlock(message && responseState.records(message), id);
  if (!owner || !message || !request) return notice('此请求已结束');
  const question = request.type === 'question' || request.requestType === 'question';
  if (card.dataset.sending === 'true') return;
  const payload = { approved };
  if (approved && question) {
    refreshQuestionPage(card);
    const answers = questionDrafts.get(card._questionRequest)?.answers || [];
    if (!answers.length || !answers.every(window.questionPages.hasAnswer)) return;
    if (request.questions) payload.answers = answers; else Object.assign(payload, answers[0]);
  }
  card.dataset.sending = 'true';
  const buttons = [...card.querySelectorAll('button')]; buttons.forEach(button => { button.disabled = true; });
  try {
    const accepted = await api.answerAgent(id, payload, owner.sessionId);
    if (!accepted) { notice('此请求已结束'); return; }
    if (owner.request?.id === id) owner.request = null;
    const answered = (payload.answers || [payload]).flatMap(a => [...(a.selected || []), a.text]).filter(Boolean).join('；');
    responseState.append(message, { type: 'request_answer', id, approved, text: approved ? answered || '已允许' : question ? '已取消' : '已拒绝' });
    renderMessages(message.id);
  } catch (error) { notice(error.message, true); }
  finally { delete card.dataset.sending; buttons.forEach(button => { button.disabled = false; }); updateAgentRequestSubmit(card); }
}
async function enableAutomaticApproval(card) {
  const previous = state.settings.approvalMode;
  const buttons = [...card.querySelectorAll('button')]; buttons.forEach(button => { button.disabled = true; });
  try {
    if (!await confirmAutomaticExecution()) return;
    const current = [...runs.values()].find(item => item.request?.id === card.dataset.requestId || item.messageId === card.closest('[data-message-id]')?.dataset.messageId);
    if (!current) return notice('此请求已结束');
    state.settings.approvalMode = 'all';
    try { await persist(); syncApprovalLabel(); }
    catch (error) { state.settings.approvalMode = previous; throw error; }
  } catch (error) { notice(error.message, true); }
  finally { buttons.forEach(button => { button.disabled = false; }); }
}
function initializeAgentRequestInteractions() {
  const host = $('#app');
  const refresh = event => {
    const card = event.target.closest?.('.agent-request-card');
    if (card && host.contains(card)) updateAgentRequestSubmit(card);
  };
  host.addEventListener('input', refresh); host.addEventListener('change', refresh);
  host.addEventListener('click', event => {
    const button = event.target.closest?.('.agent-request-card [data-agent-action]');
    if (!button || !host.contains(button)) return;
    const card = button.closest('.agent-request-card');
    if (button.dataset.agentAction === 'next' || button.dataset.agentAction === 'back') {
      if (button.disabled) return;
      const offset = button.dataset.agentAction === 'next' ? 1 : -1;
      card.dataset.page = Number(card.dataset.page || 0) + offset;
      refreshQuestionPage(card);
      card.querySelector('[data-question-page]:not([hidden]) :is(input:not(:disabled), textarea)')?.focus();
      return;
    }
    if (button.dataset.agentAction === 'submit') answerAgentRequest(card, true);
    else if (button.dataset.agentAction === 'cancel') answerAgentRequest(card, false);
    else if (button.dataset.agentAction === 'automatic') enableAutomaticApproval(card);
  });
}
function renderTaskState(message) {
  return message.plan?.length ? `<ol class="agent-plan">${message.plan.map(step => `<li class="${escape(step.status)}">${icon(step.status === 'completed' ? 'check' : step.status === 'in_progress' ? 'loader-circle' : 'circle')}<span>${escape(step.text)}</span></li>`).join('')}</ol>` : '';
}
function duration(ms) { const seconds = Math.floor(Math.max(0, ms) / 1000); return seconds >= 60 ? `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒` : `${seconds} 秒`; }
const icon = name => window.customIconSvg?.(name) || `<i data-lucide="${name}"></i>`;
const icons = () => { window.selectControls.refresh(); lucide.createIcons({ attrs: { 'aria-hidden': 'true' } }); document.querySelectorAll('svg[data-lucide]').forEach(svg => svg.removeAttribute('data-lucide')); };
// Land the details box once. Only the newly revealed content fades.
function animateDetails(details, force) {
  const open = force === undefined ? !details.open : Boolean(force);
  if (open === details.open) return;
  details.open = open;
  const body = [...details.children].find(child => child.tagName !== 'SUMMARY');
  if (body) window.motionBudget?.reveal(body, open);
}
document.addEventListener('click', event => {
  const summary = event.target.closest('summary');
  const details = summary?.parentElement;
  if (!details || details.tagName !== 'DETAILS' || details.hasAttribute('data-no-motion')) return;
  event.preventDefault();
  animateDetails(details);
});
// The visible activity list is capped the same way as terminal logs: at about
// 150 entries the oldest 100 go and the newest 50 remain. Presentation only.
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const basename = value => {
  const pathname = String(value || '');
  return pathname.replace(/[\\/]+$/, '').split(/[\\/]/).pop() || pathname;
};
let projectGitRequest = 0, projectGitInfo = null, projectGitRefreshTimer;
function refreshProjectGit(sessionId = active()?.id) {
  const chip = $('#projectGitChip');
  if (!chip || !sessionId || active()?.id !== sessionId) return;
  const request = ++projectGitRequest;
  projectGitInfo = null;
  chip.hidden = true;
  chip.removeAttribute('title');
  api.projectGitInfo(sessionId).then(info => {
    if (request !== projectGitRequest || active()?.id !== sessionId) return;
    projectGitInfo = info;
    if (!info) return;
    chip.replaceChildren();
    chip.insertAdjacentHTML('beforeend', icon('git-branch'));
    const label = document.createElement('span'); label.className = 'project-git-label'; label.textContent = info.repositoryName + ' · ' + info.branch; label.setAttribute('translate', 'no');
    chip.append(label);
    if (info.changedFiles) {
      const count = document.createElement('small'); count.className = 'project-git-count'; count.textContent = String(info.changedFiles); count.setAttribute('aria-label', info.changedFiles + ' 个未提交更改'); chip.append(count);
    }
    chip.title = info.repositoryPath + ' · ' + info.branch + (info.changedFiles ? ' · ' + info.changedFiles + ' 个未提交更改' : ' · 工作区干净');
    chip.hidden = false;
    icons();
  }).catch(() => {
    if (request === projectGitRequest) { projectGitInfo = null; chip.hidden = true; }
  });
}
function queueProjectGitRefresh(sessionId) {
  clearTimeout(projectGitRefreshTimer);
  projectGitRefreshTimer = setTimeout(() => refreshProjectGit(sessionId), 320);
}
// Keep the target session pinned while the native folder picker is open. An
// existing conversation identifies a recent folder; paths never authorize IPC.
function initializeProjectPicker() {
  const trigger = $('#projectLine'), menu = $('#recentProjects');
  async function assign(id, recent = null, clear = false) {
    if (!id) return;
    try {
      const folder = clear ? null : await api.chooseFolder(recent?.id);
      const session = state.sessions.find(item => item.id === id && !item.archivedAt);
      if (!session || (!clear && !folder) || folder === session.project) return;
      const previous = session.project;
      session.project = folder;
      try { await persist(); }
      catch (error) { if (session.project === folder) session.project = previous; throw error; }
      if (active()?.id === id) renderActive();
      else renderSessions();
    } catch (error) { showError(error); }
  }
  $('#composerTools').addEventListener('click', event => {
    if (event.target.closest('button') && event.currentTarget.matches(':popover-open')) event.currentTarget.hidePopover();
  }, true);
  $('#folderBtn').onclick = () => assign(active()?.id);
  function row(label, select, folder = '') {
    const item = document.createElement('button');
    item.type = 'button'; item.setAttribute('role', 'menuitem');
    const title = document.createElement('span'); title.textContent = label;
    item.append(title);
    if (folder) {
      title.translate = false;
      const path = document.createElement('small'); path.translate = false;
      path.textContent = folder; item.title = folder; item.append(path);
    }
    item.onclick = () => { menu.hidePopover(); select(); };
    menu.append(item);
    return item;
  }
  menu.addEventListener('beforetoggle', event => {
    trigger.setAttribute('aria-expanded', String(event.newState === 'open'));
    if (event.newState !== 'open') return;
    const current = active(), id = current.id;
    menu.replaceChildren();
    row('选择项目文件夹', () => assign(id));
    const recent = state.sessions.filter(item => item.project && !item.archivedAt)
      .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    const paths = new Set();
    for (const source of [current, ...recent]) {
      if (!source.project || paths.has(source.project)) continue;
      paths.add(source.project);
      const checked = source.project === current.project;
      const item = row(basename(source.project), () => { if (!checked) assign(id, source); }, source.project);
      item.setAttribute('role', 'menuitemradio'); item.setAttribute('aria-checked', String(checked));
      if (paths.size >= 8) break;
    }
    if (current.project) row('取消指定工作区', () => assign(id, null, true));
  });
  menu.addEventListener('toggle', () => {
    if (!menu.matches(':popover-open')) return;
    const anchor = trigger.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(anchor.left, innerWidth - menu.offsetWidth - 8))}px`;
    menu.style.bottom = `${innerHeight - anchor.top + 6}px`;
    menu.style.maxHeight = `${Math.max(0, anchor.top - 14)}px`;
    menu.querySelector('button').focus({ preventScroll: true });
  });
  menu.onkeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault(); menu.hidePopover(); trigger.focus(); return;
    }
    const items = [...menu.querySelectorAll('button')];
    const index = items.indexOf(document.activeElement);
    const next = { Home: 0, End: items.length - 1, ArrowDown: index + 1, ArrowUp: index - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault(); items[(next + items.length) % items.length].focus();
  };
  window.addEventListener('resize', () => { if (menu.matches(':popover-open')) menu.hidePopover(); });
}
function initializeProjectGitMenu() {
  const chip = $('#projectGitChip'), menu = $('#projectGitMenu');
  if (!chip || !menu) return;
  chip.onclick = () => {
    if (!projectGitInfo) return;
    if (menu.matches(':popover-open')) { menu.hidePopover(); chip.setAttribute('aria-expanded', 'false'); return; }
    const info = projectGitInfo;
    menu.innerHTML = `<header class="project-git-menu-head"><span>仓库与更改</span><button type="button" class="icon-btn" data-project-git-close title="关闭" aria-label="关闭">${icon('x')}</button></header>
      <dl class="project-git-details"><div><dt>仓库</dt><dd data-project-git-repository></dd></div><div><dt>分支</dt><dd data-project-git-branch></dd></div><div><dt>状态</dt><dd data-project-git-status></dd></div></dl>
      <footer class="project-git-menu-actions"><button type="button" data-project-git-copy="branch">${icon('copy')}复制分支</button><button type="button" data-project-git-copy="path">${icon('copy')}复制仓库路径</button></footer>`;
    menu.querySelector('[data-project-git-repository]').textContent = info.repositoryPath;
    menu.querySelector('[data-project-git-branch]').textContent = info.branch;
    menu.querySelector('[data-project-git-status]').textContent = info.changedFiles ? `${info.changedFiles} 个文件有未提交更改` : '工作区干净';
    menu.querySelector('[data-project-git-close]').onclick = () => menu.hidePopover();
    menu.querySelectorAll('[data-project-git-copy]').forEach(button => button.onclick = async () => {
      try { await api.copyText(button.dataset.projectGitCopy === 'branch' ? info.branch : info.repositoryPath); notice(button.dataset.projectGitCopy === 'branch' ? '分支名称已复制' : '仓库路径已复制'); }
      catch (error) { notice('复制失败：' + error.message, true); }
    });
    menu.showPopover({ source: chip });
    chip.setAttribute('aria-expanded', 'true');
    const anchor = chip.getBoundingClientRect(), popup = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(anchor.right - popup.width, innerWidth - popup.width - 8)) + 'px';
    menu.style.top = anchor.bottom + popup.height + 8 <= innerHeight ? anchor.bottom + 7 + 'px' : Math.max(8, anchor.top - popup.height - 7) + 'px';
    menu.focus({ preventScroll: true });
  };
  menu.addEventListener('toggle', event => { if (event.newState === 'closed') chip.setAttribute('aria-expanded', 'false'); });
}
function button(name, title, handler, extraClass = '') {
  const b = document.createElement('button'); b.type = 'button'; b.classList.add('icon-btn'); if (extraClass) b.classList.add(extraClass); b.title = title; b.setAttribute('aria-label', title); b.innerHTML = icon(name); b.onclick = handler; return b;
}
function active() { return state.sessions.find(s => s.id === state.activeSessionId); }
function newSession() {
  if (state.settings.taskMode === lifetimeMode.id) return lifetimeMode.newSession();
  return { id: crypto.randomUUID(), mode: taskModes.normalize(state.settings.taskMode, state.settings.sessionGroups), title: '未命名会话', messages: [], project: null, draft: '', createdAt: new Date().toISOString() }; }
// Astryx Toast anatomy: status icon, one line (or wrapped) body, close control.
// Errors use the strong error fill with on-error content; everything else is a
// surface card with a neutral shadow and a coloured glyph.
function showError(error) { notice(String(error?.message || error), true); }
function notice(message, error = false) {
  const host = $('#notice');
  host.classList.toggle('error', error);
  host.innerHTML = `${icon(error ? 'circle-alert' : 'info')}<span class="notice-text"></span><button class="notice-close" type="button" aria-label="关闭">${icon('x')}</button>`;
  host.querySelector('.notice-text').textContent = message;
  host.querySelector('.notice-close').onclick = () => { host.hidden = true; clearTimeout(notice.timer); };
  icons(); host.hidden = false;
  clearTimeout(notice.timer); notice.timer = setTimeout(() => { host.hidden = true; }, 6000);
}
async function persist(durable = false) {
  clearTimeout(saveTimer);
  if (!loaded) return;
  window.workspacePanel?.capture(); window.conversationHistory?.capture();
  try { await api.saveState(state, durable); } catch (error) { notice('保存失败：' + error.message, true); throw error; }
}
function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(() => persist().catch(() => {}), 200); }
function applyTheme() {
  const s = state.settings;
  Object.assign(s, aelunaeAppearance.normalize(s));
  aelunaeAppearance.apply(document, s); syncSettingsTheme();
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('selected', b.dataset.mode === s.theme));
  // Both background swatches stay visible: they describe the canvas, and the
  // theme buttons already state which one is in use.
  document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('selected', b.dataset.bg === s.bg));
  window.wallpapers.apply();
  lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
}
function syncTopMenuButtons() {}
function closeTopMenus() { document.querySelectorAll('.top-actions + .popover,.app > .popover').forEach(menu => { menu.hidden = true; }); }
function changeLanguage(value) {
  state.settings.language = aelunaeLocales.resolve(value);
  i18n.set(state.settings.language); window.syncLanguageLabel?.(); syncApprovalLabel(); renderModelChoice();
  scheduleSave(); notice('语言已切换');
}
function showLanguageMenu() {
  closeTopMenus(); window.showLanguagePicker({ value: state.settings.language, onChange: changeLanguage });
}
function syncApprovalLabel() {
  const names = { ask: '每次询问', cmd: '只读命令', computer: '电脑操作', all: '自动执行' };
  const label = names[state.settings.approvalMode] || names.ask;
  const control = $('#approvalBtn');
  control.querySelector('span').textContent = label;
  control.title = i18n.translate('审批设置：{0}', i18n.translate(label));
  control.setAttribute('aria-label', control.title);
}
function positionApprovalMenu() {
  const menu = $('#approvalMenu'); if (!menu || menu.hidden) return;
  const anchor = $('#approvalBtn').getBoundingClientRect(), gap = 8, edge = 12;
  const below = innerHeight - anchor.bottom - gap - edge, above = anchor.top - gap - edge;
  const down = below >= menu.scrollHeight || below >= above;
  menu.style.maxHeight = Math.max(0, down ? below : above) + 'px';
  menu.style.left = Math.max(edge, Math.min(anchor.left, innerWidth - menu.offsetWidth - edge)) + 'px';
  menu.style.top = Math.max(edge, down ? anchor.bottom + gap : anchor.top - gap - menu.offsetHeight) + 'px';
  menu.dataset.direction = down ? 'down' : 'up';
}
const defaultSidebarWidth = 225;
function sidebarBounds() {
  const max = Math.max(120, Math.min(480, $('#workspaceShell').clientWidth * .42, $('#workspaceShell').clientWidth - 236));
  return { min: Math.min(220, max), max };
}
function applySidebarWidth(value) {
  const { min, max } = sidebarBounds();
  const width = Math.round(Math.max(min, Math.min(max, Number(value) || defaultSidebarWidth)));
  $('#workspaceShell').style.setProperty('--sidebar-width', width + 'px');
  const handle = $('#sidebarResizer');
  handle.setAttribute('aria-valuemin', Math.round(min));
  handle.setAttribute('aria-valuemax', Math.round(max));
  handle.setAttribute('aria-valuenow', width);
  return width;
}
function setDrawerOpen(open, save = true) {
  closeSessionMenu();
  const drawer = $('#drawer'), changed = drawer.classList.contains('open') !== open;
  if (!open && drawer.contains(document.activeElement)) $('#navToggle').focus();
  $('#workspaceShell').classList.toggle('sidebar-open', open);
  drawer.classList.toggle('open', open);
  drawer.inert = !open;
  if (changed) window.motionBudget?.reveal(drawer, open && save);
  $('#sidebarResizer').tabIndex = open ? 0 : -1;
  $('#sidebarResizer').setAttribute('aria-hidden', String(!open));
  $('#navToggle').setAttribute('aria-expanded', String(open));
  $('#navToggle').setAttribute('aria-controls', 'drawer');
  $('#navToggle').title = open ? '收起侧栏' : '展开侧栏';
  $('#navToggle').setAttribute('aria-label', $('#navToggle').title);
  if (save && loaded) { state.settings.sidebarOpen = open; scheduleSave(); }
}
function closeDrawer() { setDrawerOpen(false); }
function initializeSidebar() {
  const handle = $('#sidebarResizer');
  let drag = null;
  const finish = event => {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    drag = null; $('#app').classList.remove('resizing-sidebar');
    scheduleSave();
  };
  handle.onpointerdown = event => {
    if (event.button !== 0 || !loaded) return;
    event.preventDefault(); window.selectControls.close(); closeSessionMenu();
    drag = { id: event.pointerId, x: event.clientX, width: $('#drawer').getBoundingClientRect().width };
    handle.setPointerCapture(event.pointerId); $('#app').classList.add('resizing-sidebar');
  };
  handle.onpointermove = event => {
    if (!drag || event.pointerId !== drag.id) return;
    state.settings.sidebarWidth = applySidebarWidth(drag.width + event.clientX - drag.x);
  };
  handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = finish;
  window.addEventListener('blur', () => finish());
  handle.ondblclick = () => { state.settings.sidebarWidth = applySidebarWidth(defaultSidebarWidth); scheduleSave(); };
  handle.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); const { min, max } = sidebarBounds();
    const width = Number(handle.getAttribute('aria-valuenow'));
    state.settings.sidebarWidth = applySidebarWidth(event.key === 'Home' ? min : event.key === 'End' ? max : width + (event.key === 'ArrowLeft' ? -16 : 16));
    scheduleSave();
  };
  window.addEventListener('resize', () => { if (loaded) applySidebarWidth(state.settings.sidebarWidth); });
}
function renderActive() {
  // A session switch is a content change, so the transcript fades in once.
  const switched = renderActive.lastId !== state?.activeSessionId;
  renderActive.lastId = state?.activeSessionId;
  if (switched) {
    $('#recentProjects:popover-open')?.hidePopover();
    $('#projectGitMenu:popover-open')?.hidePopover();
  }
  window.workspacePanel?.capture(); window.conversationHistory?.beforeRender();
  const s = active(); window.modeSwitcher.sync(); window.shareComposer.sync(s.id); window.appointmentUI?.sync(); renderSessions();
  window.sessionSchedules?.sync(s.id);
  window.backgroundTasks?.setActive?.({ sessionId: s.id, runId: runs.get(s.id)?.runId });
  window.titlebarNavigation?.sync(s.id);
  document.title = 'Aelunae';
  $('#prompt').value = s.draft || ''; resizePrompt();
  $('#projectName').textContent = basename(s.project); $('#projectLine').classList.toggle('visible', Boolean(s.project));
  refreshProjectGit(s.id);
  // Session title in the transcript header: present only once the session has
  // content, so an empty session stays the clean home page.
  const paneTitle = $('#paneTitle');
  if (paneTitle) {
    const hasContent = (s.messages || []).length > 0;
    paneTitle.hidden = !hasContent;
    if (hasContent) {
      const title = $('#paneTitleText');
      const unnamed = !s.title || s.title === '未命名会话' && !s.titleManuallySet;
      title.toggleAttribute('data-default-session-title', unnamed);
      title.textContent = unnamed ? i18n.translate('未命名会话') : s.title;
    }
  }
  $('#projectLine').title = s.project || '选择项目文件夹'; renderMessages(undefined, !switched); renderModelChoice(); renderAttachments(); renderQueued(); renderTurnUndo();
  if (switched) window.motionBudget?.reveal($('#messages'), Array.isArray(s.messages) && s.messages.length > 0);
  setBusy();
  window.workspacePanel?.sync();
}
function renderTurnUndo() {
  const bar = $('#turnUndoBar');
  if (!bar) return;
  bar.hidden = !active()?.pendingUndo;
  bar.querySelectorAll('button').forEach(button => { button.disabled = turnHistoryBusy || Boolean(run); });
}
async function performTurnHistory(action, messageId) {
  if (run || preparingSend || turnHistoryBusy) return false;
  const sessionId = active().id;
  turnHistoryBusy = true;
  $('.composer-wrap').inert = true;
  $('#app').classList.add('changing-history'); renderTurnUndo();
  try {
    await persist();
    const result = action === 'undo' ? await api.undoTurn(sessionId, messageId) : action === 'restore' ? await api.restoreTurn(sessionId) : await api.dismissTurnUndo(sessionId);
    if (!result.ok) throw new Error(result.error);
    const session = result.session;
    const index = state.sessions.findIndex(item => item.id === sessionId);
    if (index >= 0) state.sessions[index] = session;
    if (active().id === sessionId) renderActive();
    if (action !== 'dismiss') {
      if (active().id === sessionId) closeProjectPreview();
      if (directoryView?.session.id === sessionId) { directoryView.session = session; directoryView.relative = ''; }
      $('#notice').hidden = true;
    }
    refreshSessionFiles(sessionId);
    return true;
  } catch (error) { notice(error.message, true); return false; }
  finally {
    turnHistoryBusy = false; $('.composer-wrap').inert = false; $('#app').classList.remove('changing-history');
    renderMessages(); renderTurnUndo();
    if (active().id === sessionId) { $('#prompt').focus(); $('#prompt').setSelectionRange($('#prompt').value.length, $('#prompt').value.length); }
  }
}
function initializeMessageInteractions() {
  const host = $('#messages');
  window.messageArtifacts.bind(host, { active, api, openMessageFileReference, fileAction, notice });
  window.contextResources.bind({ active, api, notice });
  bindMessageLinks(host);
}
function bindMessageLinks(host) {
  // Streaming reconciles message contents; delegate clicks from the stable transcript.
  host.addEventListener('click', async event => {
    const control = event.target.closest?.('[data-copy-schedule], [data-copy-code], .markdown-body a');
    if (!control || !host.contains(control)) return;
    if (control.matches('.markdown-body a')) {
      event.preventDefault();
      try {
        if (control.dataset.fileReference) await openMessageFileReference(control.dataset.fileReference, active());
        else await api.openExternalLink(control.getAttribute('href'));
      } catch (error) { notice('打开链接失败：' + i18n.translate(error.message), true); }
      return;
    }
    try {
      if (control.hasAttribute('data-copy-schedule')) {
        const message = active()?.messages.find(item => item.id === control.dataset.copySchedule);
        if (!message) return;
        await api.copyText(message.content || ''); notice('任务结果已复制');
      } else {
        const code = control.closest('.markdown-code')?.querySelector('code');
        if (!code) return;
        await api.copyText(code.textContent); notice('代码已复制');
      }
    } catch (error) { notice('复制失败：' + error.message, true); }
  });
}
function hookReply(sessionId, answer) {
  const session = active();
  if (session?.id !== sessionId) return;
  const input = $('#prompt');
  const quote = String(answer).trim().slice(0, 2000).replace(/[\uD800-\uDBFF]$/, '');
  if (!quote) return;
  const block = '> ' + quote.replace(/\r?\n/g, '\n> ') + (quote.length < String(answer).trim().length ? '\n> …' : '');
  if (!input.value.startsWith(block + '\n\n')) {
    input.value = block + '\n\n' + input.value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

// The reply strip uses one stroke grid, independent of the sidebar icon set.
const replyGlyphs = {
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15.5 5V4.8A2.8 2.8 0 0 0 12.8 2.5H5.5a3 3 0 0 0-3 3v7.3A2.7 2.7 0 0 0 5 15.5"/>',
  'link-2': '<path d="m9 15 6-6M10.5 6.5l2-2a5 5 0 0 1 7 7l-2 2M13.5 17.5l-2 2a5 5 0 0 1-7-7l2-2"/>',
  'thumbs-up': '<path d="M6.5 10v10H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 10h2.5Zm0 0c3.6-1.8 4.6-4.3 5.5-7a3 3 0 0 1 3.1 3.6L14.5 9H19a2.3 2.3 0 0 1 2.2 2.9l-1.7 6.5a2.8 2.8 0 0 1-2.7 2.1H12L6.5 19"/>',
  'git-branch': '<circle cx="6" cy="5" r="2.7"/><circle cx="6" cy="19" r="2.7"/><circle cx="18" cy="5" r="2.7"/><path d="M6 8v8m12-8c0 7-12 2-12 8"/>',
  'undo-2': '<path d="M9 4 3 10l6 6M3.5 10H15a6 6 0 0 1 6 6v3"/>',
};
function replyButton(name, title, handler) {
  const control = button(name, title, handler);
  const shape = name === 'thumbs-down' ? '<g transform="rotate(180 12 12)">' + replyGlyphs['thumbs-up'] + '</g>' : replyGlyphs[name];
  control.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shape + '</svg>';
  return control;
}

// A chat branch shares the project, never the source's undo transaction, queue,
// usage ledger, schedule bindings or context summary from later turns.
async function branchReply(source, reply) {
  if (source !== active() || source.mode === lifetimeMode.id || turnHistoryBusy || preparingSend) return;
  const end = source.messages.indexOf(reply);
  if (end < 0 || reply.inProgress || reply.scheduleTaskId || reply.role !== 'assistant') return;
  const branch = newSession();
  const prefix = source.messages.slice(0, end + 1).filter(item => !item.scheduleTaskId && !item.inProgress);
  const ids = new Map(prefix.filter(item => item.id).map(item => [item.id, crypto.randomUUID()]));
  branch.messages = structuredClone(prefix);
  for (const item of branch.messages) {
    item.id = ids.get(item.id) || crypto.randomUUID();
    if (item.replyTo) item.replyTo = ids.get(item.replyTo);
    delete item.undo;
  }
  branch.branchFrom = { sessionId: source.id, messageId: reply.id, boundaryId: branch.messages.at(-1).id };
  const title = responseLocale('分支 · {0}', source.title === '未命名会话' ? responseLocale(source.title) : source.title);
  const existing = new Set(state.sessions.map(session => session.title));
  branch.title = title;
  for (let i = 2; existing.has(branch.title); i++) branch.title = title + ' (' + i + ')';
  branch.titleManuallySet = true;
  branch.updatedAt = branch.createdAt;
  branch.project = source.project || null;
  for (const key of ['providerId', 'thinkingAlphaProviderId', 'ultracode']) {
    if (source[key] != null) branch[key] = structuredClone(source[key]);
  }
  state.sessions.unshift(branch);
  openNotifiedSession(branch.id);
  $('#prompt').focus();
  await persist(true);
}

function renderMessages(changedId, animateChanges = true) {
  const s = active(); const host = $('#messages');
  window.conversationHistory?.beforeRender();
  const planMessage = renderComposerPlan(s);
  const undoId = window.latestTurn.pair(s.messages)?.replyId;
  const old = new Map([...host.children].map(el => [el.dataset.messageId, el]));
  const updated = [];
  for (const [index, m] of (s.messages || []).entries()) {
    let el = old.get(m.id);
    if (!el) { el = document.createElement('article'); el.dataset.messageId = m.id; }
    const dockPlan = m === planMessage;
    const undoVisible = m.id === undoId && !run && !s.pendingUndo && m.id !== s.branchFrom?.boundaryId;
    if (!changedId || changedId === m.id || !old.has(m.id) || el.dataset.planDocked !== String(dockPlan) || el.dataset.undoVisible !== String(undoVisible)) {
      el.dataset.undoVisible = String(undoVisible);
      el.dataset.planDocked = String(dockPlan);
      el.className = `message ${m.role}${m.error ? ' failed' : ''}`;
      el.toggleAttribute('data-response-pending', Boolean(m.inProgress));
      if (m.role === 'assistant' && m.scheduleTaskId) {
        el.innerHTML = renderScheduledResult(m);
      } else if (m.role === 'assistant') {
        if (!el.querySelector('.response-output')) el.innerHTML = '<header></header><div class="response-output"></div><div class="response-changes"></div>';
        syncResponseOutput(el.querySelector('.response-output'), m, animateChanges);
        syncChangeSummary(el.querySelector('.response-changes'), m, s);
        el.querySelector('.message-actions')?.remove();
      } else {
        if (!el.querySelector('.message-text')) el.innerHTML = '<header>你</header><div class="message-text"></div>';
        const text = el.querySelector('.message-text'), content = String(m.content || '').trim();
        if (text.textContent !== content) text.textContent = content;
      }
      updated.push([el, m]);
    }
    old.delete(m.id); if (el !== host.children[index]) host.insertBefore(el, host.children[index] || null);
  }
  for (const el of old.values()) el.remove();
  $('#app').classList.toggle('has-messages', s.messages.length > 0);
  for (const [el, message] of updated) {
    if (message.role === 'assistant') el.querySelector('header')?.remove();
    if (message.images?.length || message.files?.length) {
      el.querySelector('.message-images')?.remove();
      const images = document.createElement('div'); images.className = 'message-images';
      const imageList = (message.images || []).filter(isImageItem);
      if (imageList.length) images.append(imageCollection(imageList));
      for (const item of (message.files || [])) images.append(attachmentTile(item));
      el.prepend(images);
    }
    if (message.role === 'assistant' && !message.scheduleTaskId && !message.inProgress && run?.messageId !== message.id) {
      const actions = document.createElement('div'); actions.className = 'message-actions';
      actions.setAttribute('role', 'group'); actions.setAttribute('aria-label', '回复操作');
      const answer = responseState.presentation(message, responseState.timeline(message), false).answer;
      if (answer && !message.error) {
        actions.append(replyButton('copy', '复制回复', async () => {
          try { await api.copyText(answer); notice('回复已复制'); }
          catch (error) { notice('复制失败：' + error.message, true); }
        }));
        const hook = replyButton('link-2', 'Hook · 引用到输入框', () => hookReply(s.id, answer));
        hook.dataset.replyHook = '';
        actions.append(hook);
        for (const [value, title] of [['up', '有帮助'], ['down', '没帮助']]) {
          const rating = replyButton('thumbs-' + value, title, () => {
            if (message.localRating === value) delete message.localRating;
            else message.localRating = value;
            for (const item of actions.querySelectorAll('[data-rating]')) {
              item.setAttribute('aria-pressed', String(item.dataset.rating === message.localRating));
            }
            scheduleSave();
          });
          rating.dataset.rating = value;
          rating.setAttribute('aria-pressed', String(message.localRating === value));
          actions.append(rating);
        }
      }
      if (s.mode !== lifetimeMode.id && message.id && !message.error && !message.status && answer) {
        const fork = replyButton('git-branch', '从此处创建分支', () => branchReply(s, message).catch(showError));
        fork.dataset.replyBranch = message.id;
        actions.append(fork);
      }
      if (message.changes?.some(change => change?.path)) {
        const review = button('file-diff', '查看文件更改', () => openReplyChanges(message, s));
        review.dataset.replyChanges = '';
        actions.append(review);
      }
      if (window.taskPanel.inspectable(message)) {
        const status = window.taskPanel.receipt(message).state;
        const title = (i18n.language.startsWith('zh') ? '任务动态' : 'Task activity') + ' · ' + window.taskPanel.label(status);
        const task = button('list-checks', title, () => window.chatSummary.showTask(message.id), 'task-jump');
        task.dataset.state = status;
        actions.append(task);
      }
      if (el.dataset.undoVisible === 'true') {
        const undo = replyButton('undo-2', message.undo?.available ? '撤销最近一轮对话' : message.undo?.reason || '此回复没有文件快照，无法安全撤销', () => performTurnHistory('undo', message.id));
        undo.classList.add('message-undo'); undo.dataset.undoMessage = message.id;
        undo.setAttribute('aria-label', '撤销');
        undo.disabled = !message.undo?.available || Boolean(run) || turnHistoryBusy || Boolean(s.pendingUndo);
        actions.append(undo);
      }
      if (s.branchFrom?.boundaryId === message.id) {
        const parent = state.sessions.find(item => item.id === s.branchFrom.sessionId && !item.archivedAt);
        if (parent) {
          const back = button('corner-up-left', '返回原会话', () => openNotifiedSession(parent.id), 'branch-origin');
          back.append(document.createTextNode('返回原会话'));
          actions.append(back);
        }
      }
      if (actions.childElementCount) {
        const date = new Date(message.time || NaN);
        if (Number.isFinite(date.getTime())) {
          const stamp = document.createElement('time');
          stamp.dateTime = date.toISOString();
          stamp.textContent = date.toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit', hour12: false });
          stamp.title = date.toLocaleString(i18n.language);
          if (message.elapsed >= 1000 && !el.querySelector('.turn-history')) stamp.textContent += ' · ' + duration(message.elapsed);
          actions.append(stamp);
        }
        el.append(actions);
      }
    }
  }
  window.messageArtifacts.observe(host);
  const activeRunMessage = s.messages.find(message => message.id === run?.messageId);
  const activeRequest = run?.request || (activeRunMessage && findPendingRequest(responseState.records(activeRunMessage)));
  syncTaskPrompt(activeRequest, activeRunMessage?.id || run?.messageId);
  icons();
  window.conversationHistory?.refresh();
  window.chatSummary?.refresh({ activity: !changedId });
}
// Show the selected session’s activity, context and usage in the right workspace.
function initializeChatSummary() {
  const host = $('#workspaceSummaryHost');
  if (!host || $('#chatSummary')) return;
  host.insertAdjacentHTML('beforeend', `
    <section id="chatSummary" class="chat-summary" aria-labelledby="summaryTitle">
      <header class="summary-headline"><button id="summaryClose" type="button" class="icon-btn" title="返回工作区" aria-label="返回工作区">${icon('arrow-left')}</button><span id="summaryTitle">面板</span>
        <select id="summaryView" aria-label="面板内容"><option value="summaryOverview">环境 · Token · 上下文</option><option value="summaryAgents">任务动态</option><option value="summarySchedules">定时任务</option></select></header>
      <div class="summary-scroll">
        <div class="summary-overview" id="summaryOverview" data-summary-view>
        <section class="summary-section">
          <button class="summary-section-head" type="button" aria-expanded="true" aria-controls="summaryEnvironment"><span>环境</span>${icon('chevron-down')}</button>
          <div class="summary-section-body" id="summaryEnvironment"><div class="summary-section-inner">
            <div class="summary-tile">
              <span class="summary-row-icon">${icon('folder')}</span>
              <span class="summary-row-text"><b id="summaryProject" translate="no">未绑定项目</b><small id="summaryProjectPath" translate="no">未选择项目文件夹</small></span>
              <button class="summary-tile-action" id="summaryCopyPath" type="button" title="复制项目路径" aria-label="复制项目路径" hidden>${icon('copy')}</button>
            </div>
            <div class="summary-tile">
              <span class="summary-row-icon">${icon('cpu')}</span>
              <span class="summary-row-text"><b id="summaryModel" translate="no">未选择模型</b><small>本会话使用</small></span>
            </div>
          </div></div>
        </section>
        <section class="summary-section">
          <button class="summary-section-head" type="button" aria-expanded="true" aria-controls="summaryContext"><span>上下文</span>${icon('chevron-down')}</button>
          <div class="summary-section-body" id="summaryContext"><div class="summary-section-inner">
            <div class="summary-meter" title="60% 可手动压缩，75% 自动压缩"><i id="summaryContextBar"></i><span class="summary-meter-mark" aria-hidden="true"></span></div>
            <p class="summary-line"><span id="summaryContextText">等待首次请求</span><b id="summaryContextPct"></b></p>
            <p class="summary-foot" id="summaryContextFoot">60% 可手动压缩 · 75% 自动压缩</p>
          </div></div>
        </section>
        <section class="summary-section">
          <button class="summary-section-head" type="button" aria-expanded="true" aria-controls="summarySpend"><span>Token 花费分析</span><small class="summary-section-count" translate="no">CNY</small>${icon('chevron-down')}</button>
          <div class="summary-section-body" id="summarySpend"></div>
        </section>
        </div>
        <section class="summary-section" data-summary-view id="summaryAgents"></section>
        <div class="summary-section" id="summarySchedules" data-summary-view></div>

      </div>
    </section>`);
  const summary = $('#chatSummary'), close = $('#summaryClose'), picker = $('#summaryView'), toggle = $('#summaryToggle');
  const detail = window.sessionSummary.create(summary);
  function selectView() {
    detail.thread.close(false);
    const selected = document.getElementById(picker.value);
    for (const view of summary.querySelectorAll('[data-summary-view]')) view.hidden = view !== selected;
    summary.querySelector('.summary-scroll').scrollTop = 0;
  }
  picker.onchange = selectView;
  selectView();
  const setOpen = open => {
    window.workspacePanel.showSummary(open);
    (open ? close : toggle).focus({ preventScroll: true });
  };
  toggle.onclick = () => { detail.thread.close(false); setOpen(true); };
  close.onclick = () => setOpen(false);
  summary.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    event.preventDefault();
    if (detail.thread.visible) detail.thread.close(); else setOpen(false);
  });
  summary.querySelectorAll('.summary-section-head').forEach(head => {
    head.onclick = () => {
      const body = document.getElementById(head.getAttribute('aria-controls'));
      const collapsed = !body.hidden;
      body.hidden = collapsed;
      head.setAttribute('aria-expanded', String(!collapsed));
    };
  });
  window.chatSummary = { setOpen, refresh: refreshChatSummary, detail, showAgent(block, origin) {
    if (!origin) {
      picker.value = 'summaryAgents';
      picker.dispatchEvent(new Event('change', { bubbles: true }));
      setOpen(true);
      origin = [...summary.querySelectorAll('.summary-agent-row')].find(row => row.dataset.agentKey === block.agentId);
    }
    detail.thread.open(active(), block, origin);
  }, showTask(id) {
    picker.value = 'summaryAgents';
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    setOpen(true);
    detail.tasks.show(id);
  } };
  icons();
}
function refreshChatSummary({ activity = true } = {}) {
  const host = $('#workspaceSummaryHost');
  if (!host || host.hidden || !$('#workspaceShell').classList.contains('workspace-open') || !state) return;
  const session = active();
  window.chatSummary.detail.render(session, { activity });
  const provider = state.settings.providers.find(item => item.id === (session?.providerId || state.settings.defaultProviderId));
  const project = $('#summaryProject'), projectPath = $('#summaryProjectPath');
  if (project) project.textContent = session?.project ? basename(session.project) : i18n.translate('未绑定');
  if (projectPath) projectPath.textContent = session?.project || i18n.translate('从下方添加项目');
  const copy = $('#summaryCopyPath');
  if (copy) {
    copy.hidden = !session?.project;
    copy.onclick = async () => { if (!session?.project) return; try { await navigator.clipboard.writeText(session.project); notice('已复制项目路径'); } catch { notice('复制失败', true); } };
  }
  const modelLabel = $('#summaryModel'); if (modelLabel) modelLabel.textContent = provider?.displayName || provider?.name || i18n.translate('未选择模型');
  const meta = $('#summarySessionMeta'); if (meta) meta.textContent = session ? i18n.translate('{0} 条消息', (session.messages || []).length) : '';
  const context = [...(session?.messages || [])].reverse().find(message => message.context || message.usage);
  const limit = context?.context?.limit ?? provider?.contextWindow ?? 32768;
  const used = context?.context?.estimatedTokens ?? context?.usage?.prompt_tokens ?? 0;
  const percent = Math.min(100, used / limit * 100);
  const bar = $('#summaryContextBar'); if (bar) bar.style.transform = `scaleX(${percent / 100})`;
  const text = $('#summaryContextText'); if (text) text.textContent = used ? '≈ ' + used.toLocaleString() + ' / ' + limit.toLocaleString() + ' tokens' : '等待首次请求';
  const pct = $('#summaryContextPct'); if (pct) pct.textContent = used ? Math.round(percent) + '%' : '';
}

// Context popover: the ring alone says "some usage"; clicking it shows the
// window, where auto-compact starts, and the per-part breakdown.
let contextSnapshot = { used: 0, limit: 0 };
// The usage ring is an SVG stroke: pathLength=100 makes the dash pattern read
// as whole percent, so one dashoffset value covers 0–100% without gradients.
function setRingUsage(ring, ratio) {
  const value = ring?.querySelector('.ring-value');
  if (!value) return;
  value.setAttribute('pathLength', '100');
  value.setAttribute('stroke-dasharray', '100');
  value.setAttribute('stroke-dashoffset', String(100 - Math.max(0, Math.min(1, Number(ratio) || 0)) * 100));
}
function initializeContextPopover() {
  const ring = $('#contextRing');
  if (!ring || $('#contextPopover')) return;
  const host = document.createElement('section');
  host.id = 'contextPopover'; host.className = 'context-popover'; host.hidden = true;
  host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', '上下文窗口');
  host.innerHTML = `<header><strong>上下文窗口</strong><span id="contextWindowValue">等待首次请求</span></header>
    <div class="context-segments" aria-hidden="true"><i class="used" id="contextSegmentUsed"></i><i class="buffer" id="contextSegmentBuffer"></i><i class="free" id="contextSegmentFree"></i></div>
    <div class="context-popover-row"><span id="contextUntilCompact">尚无用量</span><button type="button" id="contextCompact" class="context-compact">压缩会话</button></div>
    <button type="button" class="context-details-toggle" id="contextDetailsToggle" aria-expanded="false">${icon('chevron-right')}<span>查看详细分解</span></button>
    <ul id="contextBreakdown" class="context-breakdown" hidden></ul>`;
  $('#app').append(host);
  const close = () => { host.hidden = true; ring.setAttribute('aria-expanded', 'false'); };
  const place = () => {
    if (host.hidden) return;
    const rect = ring.getBoundingClientRect(), edge = 8, gap = 8;
    const viewportHeight = Math.max(0, innerHeight - edge * 2);
    const contentHeight = Math.min(viewportHeight, host.scrollHeight + host.offsetHeight - host.clientHeight);
    const above = Math.max(0, rect.top - gap - edge);
    const below = Math.max(0, innerHeight - rect.bottom - gap - edge);
    const up = above >= contentHeight || above >= below;
    const available = up ? above : below;
    // Open toward the available space; long breakdowns scroll inside the
    // popup rather than escaping the native window or covering its controls.
    // Apply the final height once: briefly expanding a scrolled popup clamps
    // scrollTop to zero before it shrinks back to the available space.
    host.style.maxHeight = (available >= 80 ? available : viewportHeight) + 'px';
    const top = up ? rect.top - gap - host.offsetHeight : rect.bottom + gap;
    host.style.left = Math.max(edge, Math.min(rect.right - host.offsetWidth, innerWidth - host.offsetWidth - edge)) + 'px';
    host.style.top = Math.max(edge, Math.min(top, innerHeight - host.offsetHeight - edge)) + 'px';
  };
  ring.setAttribute('aria-expanded', 'false'); ring.setAttribute('role', 'button'); ring.tabIndex = 0;
  const toggle = () => {
    if (!host.hidden) { close(); return; }
    renderContextPopover();
    host.hidden = false; ring.setAttribute('aria-expanded', 'true'); place();
  };
  ring.onclick = toggle;
  ring.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); } if (event.key === 'Escape') close(); };
  ring.style.cursor = 'pointer';
  addEventListener('pointerdown', event => { if (!host.hidden && !host.contains(event.target) && !ring.contains(event.target)) close(); }, true);
  addEventListener('resize', () => { if (!host.hidden) place(); });
  addEventListener('scroll', event => { if (!host.hidden && !host.contains(event.target)) place(); }, true);
  new ResizeObserver(() => { if (!host.hidden) place(); }).observe(host);
  host.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); close(); ring.focus(); } });
  $('#contextDetailsToggle').onclick = event => {
    const open = host.querySelector('#contextBreakdown').hidden;
    host.querySelector('#contextBreakdown').hidden = !open;
    event.currentTarget.setAttribute('aria-expanded', String(open));
    event.currentTarget.classList.toggle('open', open);
    place();
  };
  $('#contextCompact').onclick = async () => {
    close();
    const session = active(); if (!session) return;
    if (runs.has(session.id)) return notice('请等待当前任务结束后再压缩', true);
    try {
      await persist();
      const result = await api.resetSession(session.id, 'inherit');
      if (!result.ok) throw new Error(result.error || '压缩未完成');
      const index = state.sessions.findIndex(item => item.id === session.id);
      if (index >= 0) state.sessions[index] = result.session;
      if (active()?.id === session.id) renderActive(); else renderSessions();
      notice('已压缩为摘要，保留任务目标与结论');
    } catch (error) { notice(error.message, true); }
  };
  window.contextPresenter = { update(used, limit) { contextSnapshot = { used, limit }; if (!host.hidden) { renderContextPopover(); place(); } } };
  icons();
}
function renderContextPopover() {
  const host = $('#contextPopover'); if (!host) return;
  const { used, limit } = contextSnapshot;
  const autoCompact = Math.floor(limit * .6);
  const pct = limit ? Math.min(100, used / limit * 100) : 0;
  $('#contextWindowValue').textContent = used ? `${(used / 1000).toFixed(1).replace(/\.0$/, '')}k / ${(limit / 1000).toFixed(limit >= 1000000 ? 0 : 0)}k（${Math.round(pct)}%）` : '等待首次请求';
  const usedSeg = host.querySelector('#contextSegmentUsed'), bufferSeg = host.querySelector('#contextSegmentBuffer'), freeSeg = host.querySelector('#contextSegmentFree');
  const usedPct = Math.min(100, used / limit * 100), bufferPct = Math.min(100 - usedPct, Math.max(0, (autoCompact - used) / limit * 100));
  usedSeg.style.flex = String(usedPct / 100 || .001); bufferSeg.style.flex = String(bufferPct / 100 || .001); freeSeg.style.flex = String(Math.max(.001, 1 - usedPct / 100 - bufferPct / 100));
  usedSeg.hidden = !usedPct; bufferSeg.hidden = bufferPct <= .5;
  const remaining = Math.max(0, autoCompact - used);
  $('#contextUntilCompact').textContent = used ? (remaining ? `剩余 ${(remaining / 1000).toFixed(0)}k 触发自动压缩` : '已超过自动压缩阈值') : '尚无用量';
  // Manual compaction opens only once the window is 60% full; below that there
  // is nothing worth folding, and the AI compacts by itself above 75%.
  const compact = $('#contextCompact');
  if (compact) {
    const ready = limit > 0 && used >= limit * .6;
    compact.disabled = !ready;
    compact.title = ready ? '把较早的对话折叠成摘要，保留目标与结论' : '上下文达到模型窗口的 60% 后才可压缩';
  }
  const list = host.querySelector('#contextBreakdown');
  const session = active();
  const messages = session?.messages || [];
  const messageChars = messages.reduce((sum, message) => sum + String(message.content || '').length + (message.timeline?.reduce((n, item) => n + (item.kind === 'reasoning' ? item.text.length : 0), 0) ?? String(message.reasoning || '').length), 0);
  const messageTokens = Math.round(messageChars / 3.2);
  const overhead = Math.max(0, used - messageTokens);
  list.innerHTML = `<li><span>对话消息 · ${messages.length} 条</span><b>≈ ${messageTokens.toLocaleString()}</b></li>
    <li><span>系统提示、工具与规则</span><b>≈ ${overhead.toLocaleString()}</b></li>
    <li><span>自动压缩阈值（60%）</span><b>${(autoCompact / 1000).toFixed(0)}k</b></li>
    <li><span>模型窗口</span><b>${(limit / 1000).toFixed(0)}k</b></li>`;
}

function renderModelChoice() {
  const available = state.settings.providers.filter(p => p.kind !== 'demo' && !state.settings.hiddenModelIds?.includes(p.id));
  if (!available.some(p => p.id === state.settings.defaultProviderId)) { state.settings.defaultProviderId = available[0]?.id || ''; scheduleSave(); }
  // One session, one model: a session keeps its own pick, new sessions follow the default.
  const session = active();
  if (session?.providerId && !available.some(p => p.id === session.providerId)) { session.providerId = ''; scheduleSave(); }
  const select = $('#modelChoice'); select.innerHTML = '<option value="" hidden disabled>选择模型</option>' + available.map(p => `<option translate="no" value="${escape(p.id)}" data-provider="${escape(p.name || 'API')}" data-search="${escape(p.modelId)}">${escape(p.displayName || p.modelId)}</option>`).join('');
  select.value = session?.providerId || state.settings.defaultProviderId;
  const context = [...(active()?.messages || [])].reverse().find(m => m.context || m.usage);
  const limit = context?.context?.limit ?? state.settings.providers.find(p => p.id === select.value)?.contextWindow ?? 32768;
  const ring = $('#contextRing');
  const used = context?.context?.estimatedTokens ?? context?.usage?.prompt_tokens ?? 0;
  if (ring) {
    ring.title = context?.context ? `上下文约 ${used.toLocaleString()} / ${limit.toLocaleString()} tokens（压缩阈值）` : `已用 ${used.toLocaleString()} · 剩余 ${Math.max(0, limit - used).toLocaleString()}`;
    ring.setAttribute('aria-label', '上下文用量：' + ring.title);
    setRingUsage(ring, used / limit);
  }
  window.contextPresenter?.update(used, limit);
  window.chatSummary?.refresh({ activity: false });
  const strength = $('#reasoningChoice');
  if (strength) {
    const provider = state.settings.providers.find(p => p.id === select.value);
    const availability = modelModes.ultraAvailability(state.settings.modelModes, state.settings.subagents);
    const ultra = session && provider && availability.visible ? {
      ...modelModes.normalizeUltra(session.ultracode),
      ready: availability.ready,
      unavailable: '请先在子代理设置中启用子代理。',
      providers: available,
      onToggle: enabled => setSessionUltra(session.id, { enabled }),
      onEffort: effort => setSessionUltra(session.id, { effort }),
    } : null;
    window.reasoningControl.update(strength, provider, {
      level: reasoningWrites.get(provider?.id)?.level, sessionId: session?.id, ultra,
      alphaAvailable: modelModes.alphaEnabled(provider),
      alphaActive: modelModes.alphaSelected(session, provider),
    });
  }
  icons();
}
async function setSessionUltra(sessionId, change) {
  const canChange = enabling => active()?.id === sessionId && (!enabling || modelModes.ultraAvailability(state.settings.modelModes, state.settings.subagents).ready);
  if (!canChange(change.enabled)) return;
  if (change.enabled && !await confirmModelTier('ultra')) return;
  if (!canChange(change.enabled)) return;
  const session = active();
  session.ultracode = modelModes.normalizeUltra({ ...session.ultracode, ...change });
  renderModelChoice(); scheduleSave();
  return true;
}
function clearSettingsRailEntry() {
  const animation = settingsRailEntry;
  settingsRailEntry = null;
  const card = $('.settings-card');
  card.classList.remove('settings-rail-entering');
  card.style.removeProperty('--settings-rail-enter-from');
  animation?.cancel();
}
function animateSettingsRail(from) {
  // Read the real settings width before applying a temporary offset to it.
  const card = $('.settings-card');
  const offset = from - $('.settings-nav').getBoundingClientRect().width;
  if (Math.abs(offset) < 1) return;
  card.style.setProperty('--settings-rail-enter-from', offset + 'px');
  card.classList.add('settings-rail-entering');
  const animation = card.getAnimations().find(item => item.animationName === 'settings-rail-enter');
  if (!animation) { clearSettingsRailEntry(); return; }
  settingsRailEntry = animation;
  animation.onfinish = animation.oncancel = () => {
    if (settingsRailEntry === animation) clearSettingsRailEntry();
  };
}
function closeSettings(onClosed) {
  if (!$('#settings').classList.contains('open')) return;
  return withSettingsEditorExit(() => {
    if (settingsRailEntry) clearSettingsRailEntry();
    window.usageSettings.dispose();
    settingsNavigation?.clear(); window.disposeWallpaperEditor?.(); window.selectControls.close();
    $('#settings').classList.remove('open');
    $('#workspaceShell').inert = false;
    const focus = settingsReturnFocus?.getClientRects().length ? settingsReturnFocus : $('#sidebarProfile') || $('#settingsBtn');
    focus?.focus({ preventScroll: true });
    if (document.activeElement !== focus) $('#prompt')?.focus({ preventScroll: true });
    settingsReturnFocus = null;
    if (typeof onClosed === 'function') onClosed();
  });
}
function renderMcpManager(pane, { serverId } = {}) {
  const servers = state.settings.mcpServers ||= [];
  pane.innerHTML = '<div id="mcpList"></div><div class="form-actions"><button class="command" id="addMcp">' + icon('plus') + '添加 MCP</button><button class="command" id="importPluginMcp">' + icon('download') + '从已导入插件读取</button></div>';
  const edit = existing => {
    extensionSettingsUI.headerFor(pane)?.querySelector('.extension-settings-header-actions')?.setAttribute('hidden', '');
    const initialConfig = existing?.url ? { url: existing.url } : { command: existing?.command || '', args: existing?.args || [], ...(existing?.cwd ? { cwd: existing.cwd } : {}), ...(existing?.env ? { env: existing.env } : {}) };
    pane.innerHTML = `<div class="subpage-header"><button class="icon-btn" id="mcpBack" title="返回 MCP 列表">${icon('arrow-left')}</button><strong>${existing ? '编辑 MCP' : '添加 MCP'}</strong></div><form id="mcpForm"><label class="field">名称<input id="mcpName" required value="${escape(existing?.name || '')}"></label><label class="field">连接配置<textarea id="mcpConfig" rows="8" spellcheck="false" placeholder='{"command":"npx","args":["-y","package-name"]}'>${escape(JSON.stringify(initialConfig, null, 2))}</textarea></label><label class="check-row"><input id="mcpEnabled" type="checkbox" ${existing?.enabled ? 'checked' : ''}>启用</label><div class="model-footer"><button class="command" type="submit">${icon('save')}保存</button></div><p id="mcpStatus" role="status"></p></form>`;
    $('#mcpBack').onclick = () => renderMcpManager(pane);
    $('#mcpBack').setAttribute('aria-label', '返回 MCP 列表'); $('#mcpForm').classList.add('extension-settings-mcp-form');
    const form = $('#mcpForm'), submit = form.querySelector('[type=submit]'), status = $('#mcpStatus');
    settingsUI.fieldRows(form, {
      mcpName: '用于在扩展列表及工具选择器中识别这个服务。',
      mcpConfig: '输入 JSON 对象，填写本地启动命令或远程 HTTP 服务地址。',
      mcpEnabled: '开启后，应用会在使用这个服务时连接它。',
    });
    let saving = false;
    form.onsubmit = async event => {
      event.preventDefault();
      if (saving) return; saving = true; submit.disabled = true; status.textContent = '';
      const previous = state.settings.mcpServers; let candidate;
      try {
        let config; try { config = JSON.parse($('#mcpConfig').value); } catch { throw new Error('连接配置不是有效的 JSON'); }
        if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('连接配置必须是 JSON 对象');
        const name = $('#mcpName').value.trim(); if (!name) throw new Error('请填写 MCP 名称');
        if (config.url) { if (!['http:', 'https:'].includes(new URL(config.url).protocol)) throw new Error('URL 需为 HTTP(S)'); }
        else if (typeof config.command !== 'string' || !config.command.trim() || !Array.isArray(config.args) || config.args.some(arg => typeof arg !== 'string')) throw new Error('请填写 command 和字符串数组 args');
        if (config.cwd !== undefined && (typeof config.cwd !== 'string' || !config.cwd.trim())) throw new Error('cwd 必须是非空字符串');
        if (config.env !== undefined && (!config.env || typeof config.env !== 'object' || Array.isArray(config.env) || Object.entries(config.env).some(([key, value]) => !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || typeof value !== 'string'))) throw new Error('env 必须是环境变量字符串对象');
        const item = { id: existing?.id || crypto.randomUUID(), name, enabled: $('#mcpEnabled').checked, ...(config.url ? { url: config.url } : { command: config.command, args: config.args }), ...(config.cwd ? { cwd: config.cwd } : {}), ...(config.env ? { env: config.env } : {}) };
        candidate = [...previous.filter(server => server.id !== item.id), item]; state.settings.mcpServers = candidate;
        await persist(); if (form.isConnected) renderMcpManager(pane);
      } catch (error) { if (candidate && state.settings.mcpServers === candidate) state.settings.mcpServers = previous; status.textContent = error.message; }
      finally { saving = false; submit.disabled = false; }
    }; icons();
  };
  const toolbar = extensionSettingsUI.toolbar(pane, { label: '搜索 MCP 服务', placeholder: '搜索 MCP 服务' });
  for (const [id, glyph, text, title] of [['importPluginMcp', 'download', '', '从已导入插件读取 MCP'], ['addMcp', 'plus', '添加', '添加 MCP']]) { const control = pane.querySelector('#' + id); control.className = 'extension-settings-action'; control.innerHTML = icon(glyph) + (text ? `<span>${text}</span>` : ''); control.title = title; control.setAttribute('aria-label', title); toolbar.controls.append(control); }
  pane.querySelector('.form-actions').remove(); pane.querySelector('#mcpList').className = 'extension-settings-list';
  const heading = document.createElement('h4'); heading.className = 'extension-settings-group-title'; heading.innerHTML = '已配置<span id="mcpCount" class="extension-settings-count"></span>'; pane.prepend(heading);
  const render = () => {
    const list = pane.querySelector('#mcpList'); if (!list) return; list.replaceChildren();
    const query = toolbar.input.value.trim().toLocaleLowerCase(), filtered = servers.filter(server => `${server.name} ${server.url || [server.command, ...(server.args || [])].join(' ')}`.toLocaleLowerCase().includes(query));
    pane.querySelector('#mcpCount').textContent = String(filtered.length);
    for (const server of filtered) {
      const endpoint = server.url || [server.command, ...(server.args || [])].join(' '), row = document.createElement('div'); row.className = 'extension-settings-row'; row.dataset.mcpId = server.id;
      row.innerHTML = `<button class="extension-row" title="编辑 ${escape(server.name)}"><span class="extension-settings-symbol">${icon('plug-zap')}</span><span class="extension-copy"><strong translate="no">${escape(server.name)}</strong><small title="${escape(endpoint)}" translate="no">${escape(endpoint)}</small></span></button><button class="extension-settings-status" role="switch" aria-checked="${Boolean(server.enabled)}" aria-label="启用 ${escape(server.name)}" title="点击${server.enabled ? '停用' : '启用'}">${server.enabled ? '已启用' : '已停用'}</button><button class="extension-settings-more" aria-label="${escape(server.name)} 的更多操作" aria-haspopup="menu" aria-expanded="false" title="更多操作">${icon('ellipsis')}</button>`;
      row.querySelector('.extension-row').onclick = () => edit(server);
      const toggle = row.querySelector('[role=switch]'); toggle.onclick = async () => { const previous = server.enabled; server.enabled = !previous; toggle.disabled = true; try { await persist(); } catch (error) { server.enabled = previous; notice(error.message, true); } finally { render(); [...pane.querySelectorAll('[data-mcp-id]')].find(item => item.dataset.mcpId === server.id)?.querySelector('[role=switch]')?.focus({ preventScroll: true }); } };
      const more = row.querySelector('.extension-settings-more'); more.onclick = () => extensionSettingsUI.menu(pane, more, [{ label: '编辑 MCP', icon: 'pencil', run: () => edit(server) }, { label: '删除 MCP', icon: 'trash-2', danger: true, run: async () => { const previous = state.settings.mcpServers; state.settings.mcpServers = servers.filter(item => item.id !== server.id); try { await persist(); renderMcpManager(pane); } catch (error) { state.settings.mcpServers = previous; throw error; } } }]); list.append(row);
    }
    if (!filtered.length) list.innerHTML = `<p class="extension-settings-empty">${query ? '没有匹配的 MCP 服务' : '暂无 MCP 服务'}</p>`; icons();
  }; toolbar.input.oninput = render; render();
  $('#addMcp').onclick = () => edit();
  $('#importPluginMcp').onclick = async () => {
    const control = toolbar.controls.querySelector('#importPluginMcp'); if (control.disabled) return; control.disabled = true; control.setAttribute('aria-busy', 'true');
    let previous, candidate;
    try {
      const found = await api.importPluginMcp(); previous = state.settings.mcpServers;
      const known = new Set(previous.map(server => server.name)), added = found.filter(server => { if (known.has(server.name)) return false; known.add(server.name); return true; });
      if (added.length) { candidate = [...previous, ...added]; state.settings.mcpServers = candidate; await persist(); }
      if (pane.isConnected && pane.querySelector('#mcpList')) renderMcpManager(pane);
      notice(added.length ? `已添加 ${added.length} 个 MCP 配置` : 'MCP 配置已存在，无需重复添加');
    } catch (error) { if (candidate && state.settings.mcpServers === candidate) state.settings.mcpServers = previous; notice(error.message, true); }
    finally { control.disabled = false; control.removeAttribute('aria-busy'); }
  };
  const selectedServer = serverId && servers.find(server => server.id === serverId);
  if (selectedServer) edit(selectedServer);
  icons();
}
// Program settings. The former 雾球动画 / 雾球响应强度 rows controlled an orb
// that no longer exists anywhere in the markup or stylesheets, so they are gone
// rather than left as switches that do nothing. Brand motion replaces them with
// a control that actually drives the sidebar artwork.
function renderGeneralSettings(body) {
  const s = state.settings;
  body.innerHTML = '';
  const general = settingsUI.section(body, { title: '启动与窗口' });
  const startupRow = document.createElement('label'); startupRow.className = 'setting-row';
  const linux = api.platform === 'linux', mac = api.platform === 'darwin';
  const startupDetail = linux ? 'Linux 版请在桌面环境的自动启动设置中添加 Aelunae。' : mac ? '选择登录系统后是否自动打开已安装的 Aelunae。' : '选择登录系统后是否自动打开 Aelunae，或最小化到任务栏。';
  startupRow.innerHTML = '<span><strong>开机启动</strong><small>' + startupDetail + '</small></span>';
  const startupSelect = document.createElement('select'); startupSelect.id = 'startupMode';
  startupSelect.setAttribute('aria-label', '开机启动');
  const startupOptions = [['off', '关闭'], ['normal', '正常启动'], ['minimized', '最小化启动']];
  startupSelect.innerHTML = startupOptions.slice(0, linux ? 1 : mac ? 2 : 3).map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
  startupSelect.disabled = linux;
  const startupValue = () => linux ? 'off' : mac && s.startupMode === 'minimized' ? 'normal' : s.startupMode || 'off';
  startupSelect.value = startupValue();
  startupSelect.onchange = async () => { try { s.startupMode = await api.setStartup(startupSelect.value); } catch (error) { notice(error.message, true); startupSelect.value = startupValue(); } };
  startupRow.append(startupSelect); general.append(startupRow);

  // What the titlebar's X means. Tray-resident by default (a running turn is
  // never killed by a stray click); "直接关闭进程" quits the whole app.
  const closeRow = document.createElement('div'); closeRow.className = 'setting-row';
  closeRow.innerHTML = '<div><strong>关闭窗口时</strong><small>隐藏到后台时，进行中的任务可以继续运行；直接关闭进程会退出应用。</small></div>';
  const closeModes = document.createElement('div'); closeModes.className = 'settings-chips';
  const clampClose = () => (['hide', 'quit'].includes(s.closeAction) ? s.closeAction : 'hide');
  for (const [id, label] of [['hide', '隐藏到后台'], ['quit', '直接关闭进程']]) {
    const choice = settingsUI.action(label, () => { s.closeAction = id; scheduleSave(); paintClose(); }, { variant: clampClose() === id ? 'primary' : '' });
    choice.dataset.closeAction = id; choice.setAttribute('aria-pressed', String(clampClose() === id)); closeModes.append(choice);
  }
  const paintClose = () => closeModes.querySelectorAll('[data-close-action]').forEach(chip => { const on = chip.dataset.closeAction === clampClose(); chip.classList.toggle('primary', on); chip.setAttribute('aria-pressed', String(on)); });
  closeRow.append(closeModes); general.append(closeRow);

  const prefs = settingsUI.section(body, { title: '界面与交互' });
  const languageRow = document.createElement('label'); languageRow.className = 'setting-row';
  languageRow.innerHTML = '<span><strong>界面语言</strong><small>切换后立即更新应用界面，不影响会话内容或模型回答使用的语言。</small></span>';
  const languageSelect = document.createElement('select'); languageSelect.id = 'settingsLanguage';
  languageSelect.setAttribute('aria-label', '界面语言');
  languageSelect.innerHTML = aelunaeLocales.languages.map(({id: value, name: label}) => `<option value="${value}" translate="no">${label}</option>`).join('');
  languageSelect.value = s.language || 'zh-CN';
  languageSelect.onchange = () => changeLanguage(languageSelect.value);
  languageRow.append(languageSelect); prefs.append(languageRow);
  settingsTheme(prefs);
  renderProgramExtras(prefs);
  const rows = body.querySelectorAll('.setting-row');
  ['power','app-window','globe','sun-moon','message-square'].forEach((glyph, i) => {
    rows[i]?.firstElementChild?.insertAdjacentHTML('afterbegin', icon(glyph));
  });
  icons();
}

function renderSubagentSettings(body) {
  const s = state.settings;
  s.subagents = { enabled: s.subagents?.enabled !== false, providerId: s.subagents?.providerId || '', concurrency: Math.max(1, Math.min(8, Number(s.subagents?.concurrency) || 2)) };
  body.innerHTML = '';
  const section = settingsUI.section(body, { title: '并行执行', icon: 'git-branch', note: '子代理以只读方式访问文件、网页与 Skills，并行处理独立任务。' });
  settingsUI.switchRow(section, { label: '启用子代理', note: '允许模型把独立任务交给子代理并行处理', value: s.subagents.enabled, onChange: value => { s.subagents.enabled = value; renderModelChoice(); scheduleSave(); } });
  const modelRow = settingsUI.row(section, { label: '子代理模型', note: '留空时跟随当前会话的主模型' });
  const select = document.createElement('select'); select.id = 'subagentPageProvider';
  select.setAttribute('aria-label', '子代理模型');
  select.innerHTML = '<option value="">跟随主模型</option>' + state.settings.providers.filter(item => item.kind !== 'demo').map(item => `<option value="${escape(item.id)}">${escape(item.displayName || item.modelId)}</option>`).join('');
  select.value = s.subagents.providerId;
  select.onchange = () => { s.subagents.providerId = select.value; scheduleSave(); };
  modelRow.append(select);
  settingsUI.row(section, { label: '最大并行数', note: '每轮最多启动 8 个子代理', control: (() => { const input = document.createElement('input'); input.type = 'number'; input.min = '1'; input.max = '8'; input.value = String(s.subagents.concurrency); input.onchange = () => { s.subagents.concurrency = Math.max(1, Math.min(8, Number(input.value) || 2)); input.value = String(s.subagents.concurrency); scheduleSave(); }; return input; })() });
  icons();
}

// Keep numeric routes for existing shortcuts. Appearance lives in UI Designer.
const SETTINGS_TABS = [
  { id: 0, group: '偏好设置', title: '通用', icon: 'sliders-horizontal' },
  { id: 'look', title: '外观', icon: 'palette' },
  { id: 'keys', title: '快捷键', icon: 'keyboard' },
  { id: 3, group: '智能助手', title: '模型', icon: 'layers-3' },
  { id: 9, title: '会话组', icon: 'messages-square' },
  { id: 'tasks', title: '任务运行', icon: 'clock' },
  { id: 'model-usage', title: '用量统计', icon: 'chart-column' },
  { id: 17, group: '扩展能力', title: 'Skills', icon: 'award' },
  { id: 8, title: 'MCP', icon: 'plug-zap' },
  { id: 18, title: 'Plugins', icon: 'puzzle' },
  { id: 10, title: '规则', icon: 'file-text' },
  { id: 11, group: '系统', title: '数据与隐私', icon: 'shield' },
  { id: 14, title: '关于 Aelunae', icon: 'info' },
];
const SKILLS_MARKET_PAGE = 16, SKILLS_SETTINGS_PAGE = 17, PLUGINS_SETTINGS_PAGE = 18, MONTH_SHARE_PAGE = 19;
const MODEL_USAGE_PAGE = 'model-usage';
const SESSION_GROUPS_PAGE = 20;
const SESSION_GROUPS_DESTINATION = {
  page: SESSION_GROUPS_PAGE, tab: 9, title: '预制会话组', searchTitle: '预制会话组', icon: 'messages-square',
  note: '管理预制会话组和自定义会话组。', keywords: '自定义会话组 基础提示词 任务模式 session group prompt Work Code',
  backLabel: '返回助手', back: () => showSettings(9, undefined, { focus: `[data-extension-page="${SESSION_GROUPS_PAGE}"]` }),
  render: pane => window.sessionGroupsPage.render(pane),
};
const SETTINGS_ROUTES = {
  4: { tab: 3, target: '#assignLlm' }, 5: { tab: 9 },

  14: { tab: 14 },
};
const EXTENSION_DESTINATIONS = [
  { page: SKILLS_SETTINGS_PAGE, title: 'Skills', searchTitle: 'Skills 列表', literal: true, art: 'skill', note: '导入、创建和管理已安装的 Skills。', keywords: '技能 skill library', render: renderSkillsPage },
  { page: 8, title: 'MCP', literal: true, icon: 'plug-zap', note: '连接外部工具和数据源；可以手动填写配置，也可以从已导入插件中读取。', keywords: 'MCP 服务 外部工具 MCP servers', render: renderMcpManager },
  { page: PLUGINS_SETTINGS_PAGE, title: 'Plugins', searchTitle: '插件', literal: true, art: 'plugin', note: '管理已安装的插件与内置能力。', keywords: '已安装扩展 plugins installed', render: (pane, options) => window.uiPluginMarket.renderLibrary(pane, options) },
  { page: 10, title: '规则', icon: 'list-checks', note: '管理随对话生效的长期偏好。', keywords: '长期偏好 rules', target: '#settingsRules', render: pane => {
    const rules = document.createElement('section'); rules.id = 'settingsRules'; rules.className = 'settings-module'; pane.append(rules);
    window.rulesPage.render(rules);
  } },
];
const EXTENSION_PAGES = [...EXTENSION_DESTINATIONS, SESSION_GROUPS_DESTINATION,
  { page: MONTH_SHARE_PAGE, title: 'MonthShare', keywords: '桌面操作 窗口 截图 Computer Use Share 语音 麦克风', ownHeader: true, focus: '#pluginBack',
    render: pane => renderComputerPanel(pane, () => showSettings(PLUGINS_SETTINGS_PAGE, undefined, { focus: '#openComputerUse' })) },
];
function renderSkillsPage(pane, { skillsLibrary } = {}) {
  window.skillsSettings.render(pane, {
    ...skillsLibrary,
    onReturnFromCreation: origin => showSettings(SKILLS_SETTINGS_PAGE, undefined, { skillsLibrary: origin }),
  });
}
function settingsSearchEntries() {
  const entry = (tab, title, target, keywords = '', page) => ({ tab, title, target, keywords, page });
  return [
    ...SETTINGS_TABS.filter(tab => !tab.disabled).map(tab => entry(tab.id, tab.title)),
    entry(0, '开机启动', '#startupMode', '登录 最小化 桌面 Startup launch on login'),
    entry(0, '关闭窗口时', '[data-close-action]', '关闭窗口 托盘 后台 退出 Close window tray quit'),
    entry(0, '界面语言', '#settingsLanguage', '本地化 language locale'),
    entry(0, '显示文本输入框', '#preference-showComposer', '输入栏 文字 消息 composer'),
    entry('look', '主题模式', '[data-settings-theme]', '外观 浅色 深色 壁纸 动画 Designer'),
    entry('tasks', '任务运行', '#settingsRuntime', '时限 重试 轮次 验证 runtime'),
    ...Object.entries(window.runtimeSettings.fields).map(([key, field]) => entry('tasks', field.label, `[data-runtime-setting="${key}"]`, field.labelEn)),
    entry('look', '文本框样式', null, '文本框 输入框 输入栏 textbox composer', 13),
    entry(3, '主模型', '#assignLlm', '对话模型 默认模型 主页模型 primary model default'),
    entry(3, '附属模型', '#assignAux', '标题 辅助模型 auxiliary model'),
    entry(3, '服务商与模型', '#modelPane', '模型管理 模型服务商 provider llm'),
    entry(3, '添加服务商', '#addModel', '添加模型 API 本地 云端 add provider'),
    entry(3, '用量', '#settingsUsage', '模型用量 Token 消耗 缓存 统计 chart usage cache tokens', MODEL_USAGE_PAGE),
    ...EXTENSION_PAGES.map(item => entry(item.tab ?? (item.page === MONTH_SHARE_PAGE ? 18 : item.page), item.searchTitle || item.title, item.target, item.keywords, item.page)),
    entry(8, '添加 MCP', '#addMcp', '工具 外部服务 Add MCP', 8),
    ...(api.platform === 'win32' ? [
      entry(18, '桌面显示与模式', '#computerShowFrame', '紫框 光标状态 执行反馈 单目标 多目标', MONTH_SHARE_PAGE),
      entry(18, '窗口视频流', '#computerStreamMode', 'MonthShare 游戏 连续画面 视觉 Window video stream gameplay', MONTH_SHARE_PAGE),
      entry(18, '坐标辅助输入模型', '#computerCoordinateEnabled', 'MonthShare OmniParser 坐标 紫框 Coordinate assistance', MONTH_SHARE_PAGE),
      entry(18, '程序记忆', '#computerMemoryList', 'MonthShare Program Memory', MONTH_SHARE_PAGE),
    ] : []),
    entry(11, '归档会话', '#archiveSearch', '历史对话 恢复 删除 archive sessions'),
    entry(14, '版本', '#settingsAbout', '版本号 关于 about version', 14),
    entry(14, '检查更新', '#appUpdateStatus', '重启 升级 检查版本 update', 14),
  ];
}
let settingsNavigation;
function extensionDestinationButton(item, id) {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'extension-destination';
  if (id) button.id = id;
  button.dataset.extensionPage = item.page;
  const titleId = `extension-destination-title-${item.page}`, noteId = `extension-destination-note-${item.page}`;
  button.setAttribute('aria-labelledby', titleId);
  button.setAttribute('aria-describedby', noteId);
  button.innerHTML = `<span class="extension-destination-icon" aria-hidden="true">${item.art ? window.extensionArt.tile(item.art) : icon(item.icon)}</span><span class="extension-destination-copy"><strong id="${titleId}"${item.literal ? ' translate="no"' : ''}>${escape(item.title)}</strong><small id="${noteId}">${escape(item.note)}</small></span><span class="extension-destination-arrow" aria-hidden="true">${icon('chevron-right')}</span>`;
  button.onclick = () => showSettings(item.page);
  return button;
}
function revealExtensionTarget(host, selector) {
  const match = host.querySelector(selector);
  if (match?.matches('button, input, a[href], select, textarea')) match.focus();
  else if (match) settingsUI.reveal(host, selector);
}
function renderExtensionPage(host, item, target, options) {
  const backLabel = item.backLabel;
  const header = item.ownHeader ? '' : !item.back ? '<header><h3 id="settingsExtensionTitle">' + escape(item.page === 10 ? '规则' : item.title) + '</h3></header>' : `<header class="extension-settings-page-header"><div class="extension-settings-page-title"><button type="button" id="settingsExtensionBack" class="icon-btn" aria-label="${escape(backLabel)}" title="${escape(backLabel)}">${icon('arrow-left')}</button><span class="settings-heading"><h3 id="settingsExtensionTitle"${item.literal ? ' translate="no"' : ''}>${escape(item.title)}</h3></span></div></header>`;
  host.innerHTML = `${header}<div id="settingsBody" class="settings-extension-body${item.wide ? ' settings-workshop-body' : ''}"><section id="settingsExtensionPane"${header ? ' aria-labelledby="settingsExtensionTitle"' : ''}></section></div>`;
  host.scrollTop = 0;
  const back = host.querySelector('#settingsExtensionBack');
  if (back) {
    back.onclick = item.back;
    back.focus({ preventScroll: true });
  }
  item.render(host.querySelector('#settingsExtensionPane'), options);
  icons();
  if (options.focus) host.querySelector(options.focus)?.focus();
  else if (item.focus) host.querySelector(item.focus)?.focus({ preventScroll: true });
  if (target) revealExtensionTarget(host, target);
}
function renderModelPage(body, page) {
  if (page === MODEL_USAGE_PAGE) {
    const pane = document.createElement('section'); pane.id = 'settingsUsage'; pane.className = 'usage-settings';
    pane.setAttribute('aria-labelledby', 'usageHeading');
    body.append(pane); window.usageSettings.render(pane);
  } else showModelManager();
}
function withSettingsEditorExit(next) {
  return window.skillsSettings.withEditorExit(() => window.settingsLibrary.withEditorExit(next));
}
function openNotifiedSession(sessionId) {
  const open = () => {
    const target = state.sessions.find(session => session.id === sessionId && !session.archivedAt);
    if (!target || target.mode === lifetimeMode.id && !state.builtinPlugins?.lifetime) return;
    const previous = active();
    if (previous) previous.draft = $('#prompt').value;
    closeTopMenus();
    window.marketplace?.close({ returnFocus: false });

    state.settings.taskMode = target.mode;
    state.activeSessionId = target.id;
    showSessionList(); renderActive(); scheduleSave();
  };
  if ($('#settings').classList.contains('open')) return closeSettings(open);
  open();
}
function openMarketplace(section) {
  closeTopMenus();
  const open = () => {

    window.marketplace.open(section);
  };
  if ($('#settings').classList.contains('open')) return closeSettings(open);
  open();
}
function showSettings(page = settingsPage, target, options = {}) {
  if (page === 1) return api.openUiDesigner('general');
  if (page === 12) return api.openUiDesigner('home');
  if (page === 7) return api.openLunadeus();
  if (page === 13) return api.openUiDesigner('home');
  if (page === 15 || page === SKILLS_MARKET_PAGE) return openMarketplace(page === 15 ? 'plugins' : 'skills');
  if (page === 6) page = PLUGINS_SETTINGS_PAGE;
  return withSettingsEditorExit(() => renderSettingsPage(page, target, options));
}
function settingsTheme(body) {
  const buttons = ['light', 'dark'].map((mode, i) => {
    const button = settingsUI.action(['浅色','深色'][i], () => {
      state.settings.theme = mode;
      applyTheme(); scheduleSave();
    }, { icon: i ? 'moon' : 'sun' });
    button.dataset.settingsTheme = mode;
    return button;
  });
  settingsUI.actionRow(body, { label: '主题模式', actions: buttons });
  syncSettingsTheme();
}
function syncSettingsTheme() {
  for (const button of document.querySelectorAll('[data-settings-theme]')) {
    const selected = state.settings.theme === button.dataset.settingsTheme;
    button.setAttribute('aria-pressed', String(selected));
    button.classList.toggle('primary', selected);
  }
}
function renderLook(body) {
  const group = settingsUI.section(body, { title: '工作区外观' });
  settingsTheme(group);
  settingsUI.actionRow(group, { label: '主题配色与动态效果', actions: [settingsUI.action('UI Designer', () => showSettings(1), { icon: 'arrow-up-right' })] });
  settingsUI.actionRow(group, { label: '壁纸、侧边栏与输入框', actions: [settingsUI.action('自定义主页', () => showSettings(12), { icon: 'arrow-up-right' })] });
  settingsUI.actionRow(group, { label: '文本框样式', actions: [settingsUI.action('字体与光标', () => showSettings(13), { icon: 'sparkles' })] });
}
function renderShortcuts(body) {
  const list = settingsUI.section(body, { title: '键盘操作' });
  for (const [title, key] of [['搜索设置', api.platform === 'darwin' ? '⌘ K' : 'Ctrl K'], ['清空搜索或返回工作区', 'Esc'], ['发送消息', 'Enter'], ['输入换行', 'Shift Enter'], ['紧急停止电脑操控', api.platform === 'darwin' ? 'Control Option Esc' : 'Ctrl Alt Esc']]) {
    const row = document.createElement('div');
    row.className = 'setting-row';
    row.innerHTML = '<strong>' + title + '</strong><kbd>' + key + '</kbd>';
    list.append(row);
  }
}
function setupSettingsShell() {
  const settings = $('#settings'), fold = $('#settingsFold'), search = $('#settingsSearch');
  const collapse = value => {
    settings.classList.toggle('folded', value);
    fold.setAttribute('aria-expanded', String(!value));
    fold.title = value ? '展开侧边栏' : '折叠侧边栏';
    fold.setAttribute('aria-label', fold.title);
  };
  settings.addEventListener('settingsnavigate', () => { if (narrow.matches) collapse(true); });
  const narrow = matchMedia('(max-width:620px)');
  narrow.addEventListener('change', () => collapse(narrow.matches));
  fold.onclick = () => collapse(!settings.classList.contains('folded'));
  $('.settings-search').onclick = e => {
    if (!e.target.closest('button')) { collapse(false); search.focus(); }
  };
  $('.settings-search kbd').textContent = api.platform === 'darwin' ? '⌘ K' : 'Ctrl K';
  document.addEventListener('keydown', event => {
    if (!settings.classList.contains('open') || event.isComposing || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || document.querySelector('dialog[open]')) return;
    event.preventDefault(); event.stopPropagation(); collapse(false); search.focus(); search.select();
  }, true);
  $('#launchDesigner').onclick = () => showSettings(1);
  $('#settingsAccount').onclick = () => closeSettings(() => {
    $('#sidebarProfile').click();
    $('#sidebarProfileMenu > div > button:last-child')?.click();
  });
}
function renderSettingsPage(page, target, options = {}) {
  const route = SETTINGS_ROUTES[page];
  const extension = EXTENSION_PAGES.find(item => item.page === page);
  const meta = SETTINGS_TABS.find(item => item.id === (extension ? (extension.tab ?? (page === MONTH_SHARE_PAGE ? PLUGINS_SETTINGS_PAGE : page)) : (route?.tab ?? page)));
  if (!meta || meta.disabled) return;
  window.marketplace?.close({ returnFocus: false });
  $('#approvalMenu').hidden = true; $('#approvalBtn').setAttribute('aria-expanded', 'false');
  window.disposeWallpaperEditor?.();
  window.selectControls.close();
  const opening = !$('#settings').classList.contains('open');
  const railFrom = opening && window.motionBudget?.animate ? $('#drawer').getBoundingClientRect().width : null;
  if (opening) settingsReturnFocus = document.activeElement;
  settingsPage = page; $('#settings').classList.add('open'); $('#workspaceShell').inert = true;
  if (railFrom !== null) animateSettingsRail(railFrom);
  settingsNavigation?.select(meta.id);
  $('#settings').dispatchEvent(new Event('settingsnavigate'));
  const account = $('#settingsAccount');
  account.replaceChildren(...Array.from(document.querySelectorAll('#sidebarProfile .profile-avatar, #sidebarProfile .profile-name'), el => el.cloneNode(true)));
  account.insertAdjacentHTML('beforeend', icon('chevron-right'));
  const host = $('.settings-content');
  host.dataset.page = page;
  window.usageSettings.dispose();
  if (extension) { renderExtensionPage(host, extension, target, options); return; }
  host.innerHTML = `<header><span class="settings-heading"><h3>${meta.title}</h3></span></header><div id="settingsBody"></div>`;
  const body = $('#settingsBody');
  const module = id => { const node = document.createElement('section'); node.id = id; node.className = 'settings-module'; body.append(node); return node; };
  if (meta.id === 'look') renderLook(body);
  if (meta.id === 0) renderGeneralSettings(body);
  if (meta.id === 'tasks') window.renderRuntimeSettings(body, state.settings, scheduleSave);
  if (meta.id === 'keys') renderShortcuts(body);
  if (meta.id === 3 || page === MODEL_USAGE_PAGE) renderModelPage(body, page);
  if (meta.id === 9) {
    const section = settingsUI.section(module('settingsSessionGroupEntry'), { title: '会话组', card: false });
    section.append(extensionDestinationButton(SESSION_GROUPS_DESTINATION));
  }
  if (meta.id === 11) {
    const archives = module('settingsArchives');
    renderArchivedSessions(archives);
    window.i18n.apply(archives);
  }
  if (meta.id === 14) renderAbout(module('settingsAbout'));
  icons();
  host.scrollTop = 0;
  const anchor = target || route?.target;
  if (options.focus) host.querySelector(options.focus)?.focus();
  if (!$('#settings').contains(document.activeElement)) $('#closeSettings').focus({ preventScroll: true });
  if (anchor) settingsUI.reveal(body, anchor);
}
function renderAbout(body) {
  body.innerHTML = '';
  const hero = document.createElement('div');
  hero.className = 'about-hero';
  const platform = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' }[api.platform] || api.platform;
  hero.innerHTML = `
    <div class="about-copy">${window.brandArt.markup()}<span class="subtle">本地与云端模型工作台</span></div>
    <div class="about-meta">
      <span translate="no">Crescent Test</span>
      <span id="appActualVersion">版本 …</span>
      <span translate="no"><i data-lucide="monitor"></i>${escape(platform)}</span>
    </div>`;
  body.append(hero);
  window.brandArt.mount(hero);
  window.i18n.apply(hero);

  const updates = settingsUI.section(body, { title: '应用更新', icon: 'download' });
  window.releaseUpdates.mountAbout(updates);
  window.i18n.apply(updates);

  const info = settingsUI.section(body, { title: '运行信息', icon: 'info' });
  info.classList.add('about-facts');
  const archived = state.sessions.filter(session => session.archivedAt).length;
  const facts = [
    ['layers-3', '模型数量', `${state.settings.providers.length} 个已配置`],
    ['list-checks', '规则', `${(state.settings.rules || []).filter(rule => rule.enabled).length} 条已启用`],
    ['messages-square', '会话', `${state.sessions.length - archived} 个进行中 · ${archived} 个已归档`],
  ];
  for (const [icon, label, value] of facts) {
    const fact = document.createElement('div');
    fact.innerHTML = `<span><i data-lucide="${icon}"></i>${escape(label)}</span><strong>${escape(value)}</strong>`;
    info.append(fact);
  }
  icons();
  window.i18n.apply(body);
}
function renderArchivedSessions(body) {
  body.innerHTML = `<div class="archive-toolbar"><div><h4>全部归档</h4><span id="archiveCount" class="subtle"></span></div><label class="archive-search">${icon('search')}<input type="search" id="archiveSearch" data-field-shell placeholder="搜索归档会话" aria-label="搜索归档会话"></label></div><div id="archiveGroups"></div>`;
  const render = () => {
    const query = $('#archiveSearch').value.trim().toLocaleLowerCase();
    const archived = state.sessions.filter(s => taskModes.matches(s, state.settings.taskMode, state.settings.sessionGroups) && s.archivedAt && `${s.title} ${s.project || ''}`.toLocaleLowerCase().includes(query));
    $('#archiveCount').textContent = String(archived.length);
    const host = $('#archiveGroups'); host.replaceChildren();
    if (!archived.length) host.innerHTML = `<p class="empty-inline">${query ? '没有匹配项' : '暂无归档会话'}</p>`;
    const groups = new Map();
    for (const s of archived) { const key = s.project || ''; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(s); }
    for (const [project, sessions] of groups) {
      const group = document.createElement('section'); group.className = 'archive-group';
      const heading = document.createElement('h4'); heading.textContent = project ? basename(project) : '独立会话'; heading.title = project; group.append(heading);
      for (const s of sessions) {
        const row = document.createElement('div'); row.className = 'setting-row archive-row';
        const label = document.createElement('span'); label.textContent = s.title; label.setAttribute('translate', 'no');
        const actions = document.createElement('div'); actions.className = 'archive-actions';
        actions.append(button('pencil', '重命名会话', () => renameSession(s, render)), button('archive-restore', '恢复会话', () => { delete s.archivedAt; scheduleSave(); renderSessions(); render(); }), button('trash-2', '删除会话', async () => {
          if (!await appConfirm({ title: '永久删除会话？', message: `“${s.title}”删除后无法恢复。`, accept: '删除会话', icon: 'trash-2' })) return;
          state.sessions = state.sessions.filter(item => item.id !== s.id); scheduleSave(); render();
        }));
        row.append(label, actions); group.append(row);
      }
      host.append(group);
    }
    icons();
    window.i18n.apply(host);
  };
  $('#archiveSearch').oninput = render; render();
  window.i18n.apply(body);
}
// Known services, so adding a model is a pick-then-paste-key flow instead of
// typing an endpoint from memory. Brand SVGs are bundled for offline use.
const PROVIDER_PRESETS = [
  { name: 'DeepSeek', displayName: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', modelId: 'deepseek-chat' },
  { name: '火山引擎', displayName: '火山引擎 · 豆包', baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', modelId: 'doubao-seed-1-6' },
  { name: 'MiniMax CN', displayName: 'MiniMax', baseUrl: 'https://api.minimax.chat/v1', modelId: 'MiniMax-Text-01' },
  { name: 'MiniMax Global', displayName: 'MiniMax Global', baseUrl: 'https://api.minimaxi.com/v1', modelId: 'MiniMax-Text-01' },
  { name: '阿里云', displayName: '阿里云 · 百炼', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', modelId: 'qwen-plus' },
  { name: 'Bigmodel', displayName: 'Bigmodel · 智谱', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', modelId: 'glm-4-plus' },
  { name: 'Kimi CN', displayName: 'Kimi', baseUrl: 'https://api.moonshot.cn/v1', modelId: 'kimi-k2-0711-preview' },
  { name: 'Kimi Global', displayName: 'Kimi Global', baseUrl: 'https://api.moonshot.ai/v1', modelId: 'kimi-k2-0711-preview' },
  { name: 'Z.ai', displayName: 'Z.ai', baseUrl: 'https://api.z.ai/api/paas/v4', modelId: 'glm-4.5' },
  { name: 'Xiaomi MIMO', displayName: '小米 MIMO', baseUrl: 'https://api.xiaomi.com/v1', modelId: 'mimo-7b-rl' },
  { name: '硅基流动', displayName: '硅基流动', baseUrl: 'https://api.siliconflow.cn/v1', modelId: 'Qwen/Qwen3-8B' },
  { name: 'BytePlus', displayName: 'BytePlus', baseUrl: 'https://ark.ap-southeast.bytepluses.com/api/v3', modelId: 'seed-1-6-250615' },
  { name: '腾讯云', displayName: '腾讯云 · 混元', baseUrl: 'https://api.hunyuan.cloud.tencent.com/v1', modelId: 'hunyuan-turbos-latest' },
  { name: 'OpenRouter', displayName: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', modelId: 'anthropic/claude-sonnet-4.5' },
  { name: 'AWS', displayName: 'AWS Bedrock', baseUrl: 'https://bedrock-runtime.us-east-1.amazonaws.com/v1', modelId: '' },
  { name: 'PPIO', displayName: 'PPIO', baseUrl: 'https://api.ppinfra.com/v3/openai', modelId: 'deepseek/deepseek-v3' },
  { name: 'Ollama', displayName: 'Ollama', kind: 'ollama', baseUrl: 'http://127.0.0.1:11434/v1', modelId: 'qwen3:8b' },
  { name: '本地模型文件', displayName: '本地模型文件', kind: 'local-file', baseUrl: 'http://127.0.0.1:8080/v1', modelId: '' },
];
const PROVIDER_ICONS = {
  DeepSeek: 'deepseek', '火山引擎': 'volcengine', 'MiniMax CN': 'minimax',
  'MiniMax Global': 'minimax', '阿里云': 'alibabacloud', Bigmodel: 'zhipu',
  'Kimi CN': 'moonshot', 'Kimi Global': 'moonshot', 'Z.ai': 'zai',
  'Xiaomi MIMO': 'xiaomimimo', '硅基流动': 'siliconcloud', BytePlus: 'bytedance',
  '腾讯云': 'tencentcloud', OpenRouter: 'openrouter', AWS: 'aws', PPIO: 'ppio', Ollama: 'ollama',
};
function renderProviderPicker(focusName = null) {
  const body = $('#settingsBody');
  body.innerHTML = `<div class="subpage-header"><button class="icon-btn" id="modelsBack" title="返回模型列表">${icon('arrow-left')}</button><strong>添加服务商</strong></div><div id="providerPresets" class="provider-icon-grid"></div>`;
  $('#modelsBack').onclick = () => renderModelManager();
  const grid = $('#providerPresets');
  for (const item of [...PROVIDER_PRESETS, { name: '自定义配置', custom: true }]) {
    const entry = document.createElement('button');
    entry.type = 'button'; entry.className = 'provider-icon-button';
    entry.dataset.provider = item.custom ? 'custom' : item.name;
    entry.title = item.name; entry.setAttribute('aria-label', item.name);
    const asset = PROVIDER_ICONS[item.name];
    entry.innerHTML = asset
      ? `<span class="provider-brand-icon" aria-hidden="true" style="--provider-icon: url('./assets/providers/${asset}.svg')"></span>`
      : icon(item.custom ? 'settings-2' : 'file-box');
    const name = document.createElement('span'); name.className = 'provider-name'; name.textContent = item.name;
    entry.append(name);
    entry.onclick = () => { renderProviders(null, item.custom ? {} : item); $('#providerName').focus({ preventScroll: true }); };
    grid.append(entry);
  }
  body.scrollTop = 0;
  icons();
  body.closest('.settings-content').scrollTop = 0;
  if (focusName) [...grid.children].find(entry => entry.dataset.provider === focusName)?.focus({ preventScroll: true });
}
function renderProviders(editing = null, preset = null) {
  return editing || preset ? renderProviderEditor(editing, preset) : renderProviderPicker();
}
async function loadWindows() {
  const host = $('#windowList'), refresh = $('#refreshWindows'); refresh.disabled = true; host.textContent = '正在读取窗口…';
  try {
    const windows = await api.listWindows(); host.replaceChildren();
    for (const w of windows) {
      const row = document.createElement('button'); row.className = 'window-row'; row.setAttribute('translate', 'no'); row.innerHTML = icon('app-window') + `<span>${escape(w.name)}</span>`; row.title = w.name;
      row.onclick = async () => {
        row.disabled = true;
        try { const capture = await api.captureWindow(w.id); captureSelection = capture; $('#captureTitle').textContent = capture.name; $('#captureImage').src = capture.image; $('#captureDialog').showModal(); }
        catch (error) { notice(error.message, true); } finally { row.disabled = false; }
      }; host.append(row);
    }
    if (!windows.length) host.textContent = '没有可截图的窗口'; icons();
  } catch (error) { host.textContent = error.message; } finally { refresh.disabled = false; }
}
function resizePrompt() { const p = $('#prompt'); p.style.height = '32px'; const next = Math.min(p.scrollHeight, 124); p.style.height = next + 'px'; if (next >= 124) p.scrollTop = p.scrollHeight; }
// The transcript shows only the foreground session. Derive elapsed time from its
// start timestamp so reselecting a session or restoring the window catches up.
let elapsedTimer;
function updateElapsedLabel() {
  const current = runs.get(state?.activeSessionId);
  if (!current) return;
  const timer = document.querySelector('#messages .agent-request-card [data-expires-at]');
  if (timer) timer.textContent = questionCountdown(Number(timer.dataset.expiresAt));
  const label = document.querySelector(`[data-message-id="${current.messageId}"] [data-live-duration]`);
  if (label) {
    const elapsed = duration(Date.now() - current.startedAt);
    if (label.textContent !== elapsed) label.textContent = elapsed;
  }
}
function syncElapsedClock() {
  if (document.hidden || !runs.has(state?.activeSessionId)) {
    clearInterval(elapsedTimer);
    elapsedTimer = null;
  } else {
    updateElapsedLabel();
    elapsedTimer ??= setInterval(updateElapsedLabel, 1000);
  }
}
document.addEventListener('visibilitychange', syncElapsedClock);
function setBusy(busy = Boolean(run)) {
  syncElapsedClock();
  $('#app').classList.toggle('generating', busy);
  icons();
}
// Queued messages are a list, not a single slot: composing while a reply runs
// must add a turn, never replace the one already waiting.
function queuedList(session) {
  if (!session) return [];
  if (Array.isArray(session.queued)) return session.queued;
  // Older saves stored one object; adopt it instead of dropping it.
  if (session.queued && typeof session.queued === 'object') { session.queued = [session.queued]; return session.queued; }
  session.queued = []; return session.queued;
}
function queuePending(s) {
  const text = $('#prompt').value.trim();
  if (!text && !s.attachments?.length) return;
  const list = queuedList(s);
  list.push({ id: crypto.randomUUID(), text: text || '请查看这些附件。', attachments: structuredClone(s.attachments || []) });
  s.attachments = [];
  s.draft = ''; $('#prompt').value = ''; resizePrompt(); renderAttachments(); scheduleSave(); renderQueued();
  notice(list.length > 1 ? `已加入待命（第 ${list.length} 条）` : '已加入待命，当前回复结束后自动发送');
}
let expandedQueueSession = null;
function renderQueued() {
  const host = $('#queuedTask'); if (!host) return;
  const session = active(), list = queuedList(session), toggle = $('#queuedToggle'), rows = $('#queuedList');
  const multiple = list.length > 1;
  if (!multiple || expandedQueueSession !== session?.id) expandedQueueSession = null;
  const expanded = Boolean(expandedQueueSession);
  host.hidden = !list.length;
  toggle.hidden = !multiple;
  toggle.setAttribute('aria-expanded', String(expanded));
  if (multiple) toggle.querySelector('span').textContent = i18n.translate('待发任务（{0}）', list.length);
  const head = host.querySelector('.queued-head');
  head.querySelector('.queued-text').textContent = expanded ? '' : list[0]?.text || '';
  head.querySelector('.queued-actions').hidden = expanded;
  rows.hidden = !expanded;
  if (!expanded) { if (rows.childElementCount) rows.replaceChildren(); return; }
  // Reuse rows on refresh so keyboard focus and wheel position survive incoming events.
  const existing = new Map(Array.from(rows.children, row => [row.dataset.queueId, row]));
  for (const [index, item] of list.entries()) {
    item.id ||= crypto.randomUUID();
    let row = existing.get(item.id);
    if (!row) {
      row = document.createElement('li'); row.dataset.queueId = item.id;
      const label = document.createElement('span'); label.className = 'queued-text'; label.translate = false;
      const actions = head.querySelector('.queued-actions').cloneNode(true); actions.hidden = false;
      actions.querySelectorAll('[id]').forEach(button => button.removeAttribute('id'));
      row.append(label, actions);
    }
    existing.delete(item.id);
    if (row.firstElementChild.textContent !== item.text) row.firstElementChild.textContent = item.text;
    if (rows.children[index] !== row) rows.insertBefore(row, rows.children[index] || null);
  }
  existing.forEach(row => row.remove());
}
async function stopActiveResponse({ sendQueued = false } = {}) {
  const session = active(), current = runs.get(session?.id);
  if (!current) return false;
  current.stopRequested = true;
  current.sendQueuedAfterStop = sendQueued;
  current.request = null;
  current.progress = '正在停止';
  window.backgroundTasks?.clear(current);
  const message = session.messages.find(item => item.id === current.messageId);
  if (message) {
    message.inProgress = false; message.status = '已停止生成';
    responseState.finish(message, 'canceled');
    renderMessages(message.id);
  }
  // Before runAgent is dispatched, cancellation is local. The pending send
  // checks this flag after persistence, so an early click cannot be lost.
  if (!current.dispatched) return true;
  return api.cancelAgent(session.id, current.runId);
}
// Only an interrupted run may hold a successor until its input devices are
// released. No voice command is added to the text queue or saved as a draft.
let shareLink = null;
function rejectShareCommand({ shareId, voiceEpoch, utterance }, busy = false) {
  api.monthShareSession('voice-rejected', { shareId, voiceEpoch, utterance, busy }).catch(showError);
}
function onShareEvent(value) {
  if (value.meter) {
    if (shareLink?.id === value.id) {
      window.shareComposer.meter(value.meter);
      $('#monthShareSection')?.updateMeter?.(value.meter);
    }
    return;
  }
  if (value.resetVoice) {
    if (!shareLink || shareLink.id !== value.id || shareLink.sessionId !== value.sessionId ||
        value.voiceEpoch <= shareLink.voiceEpoch) return;
    shareLink.voiceEpoch = value.voiceEpoch;
    const current = runs.get(value.sessionId);
    if (!current) return;
    current.voiceReplacement = null;
    // Before begin() the main process has no run id yet. Its epoch still
    // invalidates a voice request being persisted or already crossing IPC.
    if (value.resetVoice !== 'pending' &&
        (current.runId === value.runId || (!value.runId && current.voiceEpoch != null && current.voiceEpoch < value.voiceEpoch))) {
      current.voiceInterrupted = true;
      current.stopRequested = true;
    }
    return;
  }
  if (!value.command) {
    if (shareLink && (!value.active || value.id !== shareLink.id)) {
      const current = runs.get(shareLink.sessionId);
      if (current) current.voiceReplacement = null;
    }
    shareLink = value.active ? value : null;
    window.shareComposer.update(value, active()?.id);
    if (active()) window.modeSwitcher.sync();
    $('#monthShareSection')?.updateShare?.(value);
    if (value.error) notice(value.error, true);
    return;
  }
  if (!shareLink || value.id !== shareLink.id || value.voiceEpoch !== shareLink.voiceEpoch || value.sessionId !== shareLink.sessionId) return;
  const ref = { shareId: value.id, voiceEpoch: value.voiceEpoch, utterance: value.utterance };
  const current = runs.get(value.sessionId);
  if (current?.request) {
    rejectShareCommand(ref);
    notice('请在对话中处理待确认事项，本条语音未发送。', true);
    return;
  }
  if ((current && !current.voiceInterrupted) || turnHistoryBusy || preparingSend) {
    rejectShareCommand(ref, true);
    return;
  }
  const command = { sessionId: value.sessionId, ...ref, item: { text: value.command, attachments: [] } };
  if (current) current.voiceReplacement = command;
  else send(command).catch(showError);
}

async function send(resume = null) {
  const voice = Boolean(resume?.shareId);
  if (voice && (shareLink?.id !== resume.shareId || shareLink?.voiceEpoch !== resume.voiceEpoch || shareLink?.sessionId !== resume.sessionId)) return;
  // Wait to remove a queued item until validation succeeds and its turn starts.
  if (preparingSend || turnHistoryBusy) {
    if (voice) rejectShareCommand(resume, true);
    if (!resume && active()) queuePending(active());
    return;
  }
  let s = resume ? state.sessions.find(item => item.id === resume.sessionId) : active();
  if (!s || !loaded || (resume && !voice && !queuedList(s).includes(resume.item))) {
    if (voice) rejectShareCommand(resume);
    return;
  }
  const text = resume ? resume.item.text : $('#prompt').value.trim();
  if (!resume && /^\/appointment(?:\s|$)/i.test(text) && !window.appointmentUI.isAvailable(s)) return notice('请先启用约定插件');
  if (!resume && window.mainSlash && await window.mainSlash.consume(text)) return;
  // Command handling can yield. A newly selected session owns its own composer.
  if (!resume && (active() !== s || $('#prompt').value.trim() !== text)) return;
  // A running turn no longer gets cancelled by composed text: the message waits
  // as a queued task. An empty Enter is still the stop gesture.
  if (runs.has(s.id)) {
    if (voice) rejectShareCommand(resume, true);
    if (resume) return;
    const pending = $('#prompt').value.trim();
    if (!pending && !(s.attachments || []).length) { stopActiveResponse().catch(showError); return; }
    queuePending(s); return;
  }
  const sendAttachments = () => (resume ? resume.item.attachments : s.attachments) || [];
  if (!text && !sendAttachments().length) return;
  const providerId = s.providerId || state.settings.defaultProviderId;
  const provider = state.settings.providers.find(p => p.id === providerId && p.kind !== 'demo' && !state.settings.hiddenModelIds?.includes(p.id));
  if (!provider && !agentCommands.isSelenodesignerIndex({ content: text, files: sendAttachments() })) {
    if (voice) rejectShareCommand(resume);
    return notice('请先添加并启用模型服务商');
  }
  if (s.pendingUndo) {
    if (voice) rejectShareCommand(resume);
    if (resume) return notice('请先恢复或关闭上一次撤销');
    const sessionId = s.id;
    const typed = $('#prompt').value;
    if (!await performTurnHistory('dismiss') || active().id !== sessionId) return;
    // Dismissing replaces the session object in state.sessions, so re-point at
    // the live one — otherwise the new message lands on an orphaned copy that
    // is never persisted and agent-run sees a stale/empty session. renderActive
    // also refills the prompt from the restored draft, so put the typed text back.
    s = active();
    $('#prompt').value = typed;
  }
  const list = resume && !voice ? queuedList(s) : null;
  const queuedIndex = list?.indexOf(resume.item) ?? -1;
  if (list && queuedIndex < 0) return;
  const attachments = sendAttachments();
  const images = attachments.filter(item => item.data), files = attachments.filter(item => !item.data);
  if (images.length && !provider?.vision) return notice('请选择支持图片输入的模型');
  const user = { id: crypto.randomUUID(), role: 'user', content: text || '请查看这些附件。', attachmentsOnly: !text, images, files, project: s.project, time: new Date().toISOString() };
  s.messages.push(user); s.updatedAt = user.time; if (s.messages.filter(message => message.role === 'user').length === 1 && s.title === '未命名会话') s.autoTitlePending = true;
  if (list) {
    list.splice(queuedIndex, 1);
    if (active().id === s.id) renderQueued();
  } else if (!voice) {
    s.attachments = []; s.draft = '';
    if (s === active()) { $('#prompt').value = ''; resizePrompt(); }
  }
  const reply = { id: crypto.randomUUID(), role: 'assistant', replyTo: user.id, content: '', timeline: [], inProgress: true, time: new Date().toISOString() };
  const current = { runId: crypto.randomUUID(), sessionId: s.id, messageId: reply.id, startedAt: Date.now(), startedForeground: active().id === s.id };
  if (resume?.item?.lunadeusTaskId) current.lunadeusTaskId = String(resume.item.lunadeusTaskId);
  // The live run also holds callbacks and UI state. Send only its identifiers across IPC.
  const request = { runId: current.runId, sessionId: current.sessionId, messageId: current.messageId, userMessageId: user.id };
  if (shareLink?.sessionId === s.id) request.shareId = shareLink.id;
  if (voice) current.voiceEpoch = request.voiceEpoch = resume.voiceEpoch;
  if (resume?.item?.lunadeus) {
    user.lunadeus = reply.lunadeus = true;
    if (resume.item.lunadeusTaskId) user.lunadeusTaskId = reply.lunadeusTaskId = resume.item.lunadeusTaskId;
  }
  runs.set(s.id, current);
  if (active().id === s.id) setBusy(true);
  try {
    // Persist the placeholder with its request before any side effects can start.
    s.messages.push(reply);
    await persist(true); if (active().id === s.id) renderActive();
    if (request.shareId && (request.shareId !== shareLink?.id || (voice && request.voiceEpoch !== shareLink?.voiceEpoch))) current.stopRequested = true;
    if (current.stopRequested) { reply.status = '已停止生成'; reply.content = reply.status; return; }
    current.dispatched = true;
    const result = await api.runAgent(request);
    // Reconcile outcomes if the invoke reply overtakes the last streamed events.
    for (const event of result.completedEvents || []) receiveAgentEvent(event);
    reply.undo = result.undo;
    if (result.ok && !current.stopRequested) {
      if (typeof result.finalContent === 'string') reply.finalContent = result.finalContent;
      reply.content = result.content; reply.usage = result.usage; reply.elapsed = result.elapsed;
      reply.turnUsage = result.totalUsage || reply.turnUsage;
      const streamed = responseState.timeline(reply).filter(block => block.kind === 'prose').map(block => block.text).join('');
      if (reply.content.startsWith(streamed) && reply.content.length > streamed.length) responseState.append(reply, { type: 'token', delta: reply.content.slice(streamed.length) });
      responseState.reconcileFinal(reply);
      if (active().id === s.id) renderModelChoice();
    } else { reply.error = !current.stopRequested && !result.canceled; reply.status = current.stopRequested ? '已停止生成' : result.error; if (!reply.content) reply.content = reply.status; }
  } catch (error) {
    if (voice && !current.stopRequested) rejectShareCommand(resume);
    reply.error = !current.stopRequested; if (current.stopRequested) { reply.status = '已停止生成'; if (!reply.content) reply.content = reply.status; } else reply.content = error.message; if (!s.messages.includes(reply)) s.messages.push(reply); }
  finally {
    window.backgroundTasks?.clear({ sessionId: s.id, runId: current.runId });
    clearTimeout(current.renderTimer);
    reply.inProgress = false; reply.elapsed ??= Date.now() - current.startedAt;
    responseState.finish(reply, reply.error ? 'failed' : reply.status ? 'canceled' : 'done');
    if (runs.get(s.id) === current) runs.delete(s.id);
    const foreground = active().id === s.id;
    if (foreground) { setBusy(); renderMessages(); }
    renderSessions();
    void persist(true).catch(() => {});
    const nextQueued = current.sendQueuedAfterStop || queuedList(s)[0];
    if (current.voiceReplacement) {
      // send() verifies the Share id and epoch again after cleanup.
      const replacement = current.voiceReplacement;
      queueMicrotask(() => send(replacement).catch(showError));
    } else if (nextQueued && ((!current.stopRequested && !reply.status && !reply.error) || current.sendQueuedAfterStop)) {
      queueMicrotask(() => send({ sessionId: s.id, item: nextQueued }).catch(error => { if (active().id === s.id) notice(error.message, true); }));
    }
  }
}
// Lunadeus may request a task cancellation without touching the foreground
// composer. Keep the lookup here because only the renderer owns live run IDs.
window.cancelLunadeusTask = taskId => {
  const current = [...runs.values()].find(item => item.lunadeusTaskId === String(taskId));
  if (!current) return false;
  current.stopRequested = true;
  void api.cancelAgent(current.sessionId, current.runId).catch(() => {});
  return true;
};
function isImageItem(item) { return Boolean(item?.data && /^data:image\//.test(item.data)); }
// Every image has its own visible tile and opens at its position in the viewer.
function imageCollection(items, { removable = false, onChange = null } = {}) {
  const collection = document.createElement('div');
  collection.className = 'image-collection';
  items.forEach((item, index) => {
    const tile = document.createElement('div');
    tile.className = 'image-grid-tile';
    const open = button('image', item.name || '预览图片', () => window.imageView.open(item.data, item.name, { items, index, localizeControls: true }));
    open.className = 'image-grid-open';
    const image = document.createElement('img');
    image.src = item.data;
    image.alt = item.name || '图片';
    image.decoding = 'async';
    image.dataset.quickAskImageId = item.id || '';
    open.replaceChildren(image);
    tile.append(open);
    if (removable) tile.append(button('x', '移除附件', () => onChange?.(item), 'attachment-remove'));
    collection.append(tile);
  });
  return collection;
}

function attachmentTile(item, remove) {
  const tile = document.createElement('div'); tile.className = 'attachment-tile';
  const preview = document.createElement('button'); preview.className = 'attachment-preview'; preview.title = '预览 ' + item.name; preview.setAttribute('aria-label', preview.title);
  preview.innerHTML = item.data && /^data:image\/(png|jpeg|webp|gif);base64,/.test(item.data) ? `<img src="${escape(item.data)}" alt="${escape(item.name)}">` : icon(classifyFile(item.name).icon);
  preview.onclick = () => {
    if (item.data && window.imageView) { window.imageView.open(item.data, item.name); return; }
    $('#filePreviewTitle').textContent = item.name; $('#filePreviewBody').replaceChildren(); const content = document.createElement('pre'); content.textContent = (item.text || '') + (item.truncated ? '\n[内容已截取前 100,000 字符]' : ''); $('#filePreviewBody').append(content); $('#filePreviewDialog').showModal();
  };
  const name = document.createElement('span'); name.className = 'attachment-name'; name.textContent = item.name; name.title = item.name;
  tile.append(preview, name); if (remove) tile.append(button('x', '移除附件', remove, 'attachment-remove')); return tile;
}
function addAttachments(session, items) {
  session.attachments ||= [];
  for (const item of items) { if (session.attachments.length >= 8 || (item.data && session.attachments.filter(x => x.data).length >= 4)) { notice('每条消息最多 8 个附件，其中图片最多 4 张'); break; } session.attachments.push(item); }
  scheduleSave(); if (active().id === session.id) renderAttachments();
}
async function importDroppedFiles(files) {
  // Pin the target by id: the import awaits, and the user may switch sessions
  // or delete this one while a large file is still being read.
  const targetId = active()?.id;
  for (const file of [...files].slice(0, 8)) {
    try {
      if (file.size > (/\.(?:mp3|wav|m4a|flac|ogg|aac|mp4|mov|webm|mkv|avi)$/i.test(file.name) ? 200 : 20) * 1024 * 1024) throw new Error('文件过大（文档 20 MB、音视频 200 MB 以内）');
      const item = await api.importAttachment(file.name, new Uint8Array(await file.arrayBuffer()), file);
      const session = state.sessions.find(s => s.id === targetId);
      if (!session) throw new Error('原会话已删除，附件已丢弃');
      addAttachments(session, [item]);
    } catch (error) { notice(error.message, true); }
  }
}
function renderAttachments() {
  const host = $('#attachmentStrip'); host.replaceChildren();
  const list = active().attachments || [];
  const images = list.filter(isImageItem), files = list.filter(item => !isImageItem(item));
  if (images.length) host.append(imageCollection(images, { removable: true, onChange: item => { const index = active().attachments.indexOf(item); if (index >= 0) active().attachments.splice(index, 1); scheduleSave(); renderAttachments(); } }));
  for (const item of files) {
    host.append(attachmentTile(item, () => { const index = active().attachments.indexOf(item); if (index >= 0) active().attachments.splice(index, 1); scheduleSave(); renderAttachments(); }));
  } icons();
}
function renderModelManager() { showSettings(3); }
function prepareRememberedShare() {
  const session = active();
  if (!state?.settings?.computerUse?.shareAutoPrepare || !session || session.archivedAt || runs.has(session.id)) return;
  const sessionId = session.id;
  setTimeout(() => {
    if (!loaded || active()?.id !== sessionId || !state.settings.computerUse?.shareAutoPrepare || runs.has(sessionId)) return;
    // The remembered path only prepares the local recognizer. Microphone and
    // desktop control still start after the user clicks the wave button.
    api.monthShareSession('prepare', sessionId).catch(() => {});
  }, 0);
}
function applyDesignerMaterials() {
  const settings = state?.settings, app = $('#app'); if (!settings || !app) return;
  const opacity = value => (100 - Math.min(100, Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 100))) + '%';
  app.style.setProperty('--home-pane-alpha', opacity(settings.homeTransparency));
  app.style.setProperty('--composer-glass-alpha', opacity(settings.composerTransparency));
}
function applyUiDesignerSnapshot(snapshot) {
  if (!state?.settings || !snapshot || snapshot.revision <= (state.uiDesignerRevision || 0)) return;
  state.uiDesignerRevision = snapshot.revision;
  const settings = state.settings;
  // A cross-window write updates only its own fields, not unrelated edits that
  // may be waiting for the workspace autosave debounce.
  const fields = snapshot.changed || [];
  for (const key of fields) if (Object.hasOwn(snapshot, key)) {
    if (key === 'textBoxTypography') settings.textBox = window.typography.normalize({ ...settings.textBox, ...snapshot.textBoxTypography });
    else settings[key] = snapshot[key];
  }
  if (fields.some(key => ['theme', 'bg', 'accent', 'wallpaperId', 'wallpapers', 'sidebarFrosted', 'sidebarTransparency'].includes(key))) applyTheme();
  if (fields.some(key => ['homeTransparency', 'composerTransparency'].includes(key))) applyDesignerMaterials();
  if (fields.includes('motion')) {
    if (snapshot.motion === 'auto') window.motionBudget?.clear(); else window.motionBudget?.set(snapshot.motion);
  }
  if (fields.includes('showComposer')) {
    applyDisplayPreferences();
    const composer = $('#preference-showComposer'); if (composer) composer.checked = settings.showComposer !== false;
  }
  if (fields.includes('closeAction')) {
    const value = settings.closeAction === 'quit' ? 'quit' : 'hide';
    document.querySelectorAll('[data-close-action]').forEach(button => {
      const on = button.dataset.closeAction === value;
      button.classList.toggle('primary', on); button.setAttribute('aria-pressed', String(on));
    });
  }
  if (fields.includes('textBoxTypography')) {
    window.typography.apply(settings.textBox);
  }
  if (fields.includes('runtime') && settingsPage === 'tasks' && $('#settings').classList.contains('open')) renderSettingsPage(settingsPage);
}
async function initialize(initialState) {
  api.onUiDesignerSettingsChanged?.(applyUiDesignerSnapshot);
  api.onUiDesignerOpenSettings?.(page => {
    showSettings(page);
  });
  api.onSchedulesChanged?.(value => window.sessionSchedules?.update(value));
  api.onScheduleResult?.(receiveScheduleResult);
  api.onSessionModelUsage?.(({ sessionId, usage }) => {
    const owner = state?.sessions.find(item => item.id === sessionId);
    if (!owner || !usage || (owner.modelUsage?.revision || 0) >= usage.revision) return;
    owner.modelUsage = usage;
    if (state.activeSessionId === sessionId) window.chatSummary?.refresh({ activity: false });
  });
  $('#closeSettings').onclick = closeSettings;
  $('#contextRing').title = '已用 0 · 剩余等待首次请求';
  initializeContextPopover();
  $('#settingsBtn').innerHTML = icon('settings');
  $('.titlebar').append($('#navToggle'));
  initializeSidebar();
  $('#app').insertAdjacentHTML('beforeend', `<dialog id="sessionRenameDialog"><form id="sessionRenameForm"><label class="field">会话名称<input id="sessionRenameInput" maxlength="100" required></label><div class="form-actions"><button class="command" type="submit">${icon('check')}保存</button><button class="command" type="button" id="cancelSessionRename">取消</button></div></form></dialog>`);
  $('#cancelSessionRename').onclick = () => $('#sessionRenameDialog').close();
  initializeAgentRequestInteractions();
  initializeMessageInteractions();
  window.conversationHistory.initialize();
  initializeComposerPlan();
  $('.composer').insertAdjacentHTML('beforebegin', '<div id="turnUndoBar" class="turn-undo-bar" role="group" aria-label="对话撤销" hidden><button id="restoreTurn" class="turn-restore" title="恢复对话和文件">' + icon('redo-2') + '<span>撤销刚刚的行为</span></button><button id="dismissTurnUndo" class="icon-btn" title="关闭" aria-label="关闭">' + icon('x') + '</button></div>');
  $('#restoreTurn').onclick = () => performTurnHistory('restore');
  $('#dismissTurnUndo').onclick = () => performTurnHistory('dismiss');
  initializeResponseControls();
  // Queued task bar: a message composed while the model is still replying.
  const queuedBar = document.createElement('div'); queuedBar.id = 'queuedTask'; queuedBar.hidden = true;
  queuedBar.innerHTML = `<div class="queued-head">${icon('clock')}<button type="button" id="queuedToggle" aria-expanded="false" aria-controls="queuedList" hidden><span></span>${icon('chevron-down')}</button><span class="queued-text" translate="no"></span><span class="queued-actions"><button type="button" class="icon-btn" data-queue-action="edit" id="queuedEdit" title="放回输入框" aria-label="放回输入框">${icon('pencil')}</button><button type="button" class="icon-btn" data-queue-action="send" id="queuedSend" title="打断并立即发送" aria-label="打断并立即发送">${icon('square-arrow-up')}</button><button type="button" class="icon-btn" data-queue-action="delete" id="queuedDelete" title="删除待发消息" aria-label="删除待发消息">${icon('trash-2')}</button></span></div><ol id="queuedList" hidden></ol>`;
  $('#composerPlan').after(queuedBar);
  $('#queuedToggle').onclick = () => { expandedQueueSession = expandedQueueSession ? null : active().id; renderQueued(); };
  queuedBar.onkeydown = event => {
    if (event.key === 'Escape' && !event.isComposing && expandedQueueSession) {
      event.stopPropagation(); expandedQueueSession = null; renderQueued(); $('#queuedToggle').focus();
    }
  };
  queuedBar.onclick = event => {
    const button = event.target.closest('[data-queue-action]'); if (!button) return;
    const session = active(), list = queuedList(session), row = button.closest('[data-queue-id]');
    const item = row ? list.find(item => item.id === row.dataset.queueId) : list[0];
    if (!item) return;
    if (button.dataset.queueAction === 'send') {
      const pending = runs.has(session.id) ? stopActiveResponse({ sendQueued: item }) : send({ sessionId: session.id, item });
      pending.catch(showError); return;
    }
    const prompt = $('#prompt');
    if (button.dataset.queueAction === 'delete') {
      const index = list.indexOf(item), focused = document.activeElement === button;
      list.splice(index, 1);
      renderQueued(); scheduleSave();
      if (focused) {
        const rows = $('#queuedList');
        const next = !list.length ? prompt : rows.hidden ? $('#queuedDelete')
          : rows.children[Math.min(index, list.length - 1)]?.querySelector('[data-queue-action="delete"]');
        next?.focus();
      }
      return;
    }
    if (prompt.value.trim() || session.attachments?.length) {
      notice(i18n.translate('请先处理当前草稿，再编辑待发消息')); prompt.focus(); return;
    }
    list.splice(list.indexOf(item), 1);
    session.draft = prompt.value = item.text;
    session.attachments = item.attachments || [];
    resizePrompt(); renderAttachments(); scheduleSave(); renderQueued(); prompt.focus();
  };
  initializeProjectPicker();
  initializeProjectGitMenu();
  $('#app').insertAdjacentHTML('beforeend', '<dialog id="filePreviewDialog"><header><strong id="filePreviewTitle"></strong><button class="icon-btn" id="closeFilePreview" title="关闭预览">' + icon('x') + '</button></header><div id="filePreviewBody"></div></dialog>');
  $('#closeFilePreview').onclick = () => $('#filePreviewDialog').close();
  window.imageView.bindDialog();
  initializeSessionSidebar();
  window.modeSwitcher.initialize();
  initializeTitlebar();
  $('#app').insertAdjacentHTML('beforeend', '<div id="notice" role="status" hidden></div><dialog id="captureDialog"><header><span id="captureTitle"></span><button id="closeCapture" class="icon-btn" title="关闭截图">' + icon('x') + '</button></header><img id="captureImage" alt="目标窗口截图"></dialog>');
  setupSettingsShell();
  settingsNavigation = settingsUI.navigation($('.settings-nav'), SETTINGS_TABS, settingsSearchEntries(), showSettings);
  $('#captureDialog').insertAdjacentHTML('beforeend', '<button class="command" id="attachCapture">' + icon('image-plus') + '添加到消息</button>');
  $('#attachCapture').onclick = () => { if (!captureSelection) return; const s = active(); s.attachments ||= []; if (s.attachments.length >= 4) return notice('每条消息最多 4 张图片'); s.attachments.push({ name: captureSelection.name, data: captureSelection.image }); scheduleSave(); renderAttachments(); $('#captureDialog').close(); closeSettings(); };
  // The composer keeps no camera button: window capture already lives in
  // Settings → MonthShare, and the extra glyph crowded the input row.
  $('#reasoningChoice').onchange = async () => {
    const session = active();
    const provider = state.settings.providers.find(p => p.id === $('#modelChoice').value);
    if (!provider || !session) { renderModelChoice(); return; }
    const select = $('#reasoningChoice');
    const reasoningLevel = select.value;
    const isAlpha = reasoningLevel === modelModes.ALPHA;
    const alphaActive = modelModes.alphaSelected(session, provider);
    const previousLevel = reasoningWrites.get(provider.id)?.level ?? provider.reasoningLevel ?? '';
    if (isAlpha ? alphaActive : !alphaActive && reasoningLevel === previousLevel) return;
    if (isAlpha && !alphaActive) {
      renderModelChoice();
      if (!await confirmModelTier('alpha')) return;
      if (active()?.id !== session.id || $('#modelChoice').value !== provider.id) return;
    }
    if (isAlpha && !alphaActive) {
      if (!modelModes.alphaEnabled(state.settings.providers.find(p => p.id === provider.id))) return;
      session.thinkingAlphaProviderId = provider.id;
    } else if (alphaActive && !isAlpha) {
      delete session.thinkingAlphaProviderId;
    }
    // Ultra controls delegation, not provider effort. Moving the main rail
    // (including selecting Alpha) doesn't turn off parallel work.
    if (isAlpha !== alphaActive) { renderModelChoice(); scheduleSave(); }
    if (isAlpha) return;
    const pending = reasoningWrites.get(provider.id);
    if (reasoningLevel === (pending?.level ?? provider.reasoningLevel ?? '')) { renderModelChoice(); return; }
    const request = { level: reasoningLevel };
    // Range keys can commit several steps before the first IPC returns. Never
    // let an earlier save reset the active control or overwrite a later step.
    request.done = (pending?.done ?? Promise.resolve()).then(async () => {
      const current = state.settings.providers.find(p => p.id === provider.id);
      if (!current || (reasoningLevel && !reasoningConfig.uiOptions(current).some(choice => choice.value === reasoningLevel))) return;
      const updated = await api.saveProvider({ ...current, reasoningLevel });
      state.settings.providers = state.settings.providers.map(p => p.id === updated.id ? updated : p);
    }).catch(error => {
      if (reasoningWrites.get(provider.id) === request) notice('推理强度保存失败：' + error.message, true);
    }).finally(() => {
      if (reasoningWrites.get(provider.id) === request) { reasoningWrites.delete(provider.id); renderModelChoice(); }
    });
    reasoningWrites.set(provider.id, request);
    renderModelChoice();
  };
  $('#app').append($('#approvalMenu'));
  window.addEventListener('resize', positionApprovalMenu);
  document.addEventListener('scroll', positionApprovalMenu, true);
  new ResizeObserver(positionApprovalMenu).observe($('.composer'));
  $('#approvalBtn').onclick = () => {
    window.selectControls.close();
    $('#approvalMenu').hidden = !$('#approvalMenu').hidden;
    $('#approvalBtn').setAttribute('aria-expanded', String(!$('#approvalMenu').hidden));
    document.querySelectorAll('[data-approval]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.approval === (state.settings.approvalMode || 'ask'))));
    positionApprovalMenu();
  };
  $('#approvalBtn').onkeydown = event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if ($('#approvalMenu').hidden) $('#approvalBtn').click();
      $('#approvalMenu button')?.focus();
    }
  };
  $('#approvalMenu').onkeydown = event => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = [...$('#approvalMenu').querySelectorAll('button')];
    if (!items.length) return;
    event.preventDefault();
    const current = items.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next].focus();
  };
  document.querySelectorAll('[data-approval]').forEach(b => b.onclick = async () => {
    $('#approvalMenu').hidden = true; $('#approvalBtn').setAttribute('aria-expanded', 'false');
    if (b.dataset.approval === 'all' && state.settings.approvalMode !== 'all' && !await confirmAutomaticExecution()) return;
    const previous = state.settings.approvalMode; state.settings.approvalMode = b.dataset.approval;
    try { await persist(); syncApprovalLabel(); }
    catch (error) { state.settings.approvalMode = previous; notice(error.message, true); }
    $('#approvalBtn').focus();
  });
  // The button is built later by the workspace panel (bottom-left rail), so
  // bind through a delegation-safe check rather than assuming it exists yet.
  document.addEventListener('click', event => { if (event.target.closest('#languageBtn')) { event.preventDefault(); showLanguageMenu(); } });
  const syncLanguageLabel = () => { const button = $('#languageBtn'); if (button) { const name = aelunaeLocales.languages.find(item => item.id === state?.settings?.language)?.name || '简体中文'; button.title = i18n.translate('语言：{0}', name); button.setAttribute('aria-label', button.title); button.setAttribute('aria-haspopup', 'dialog'); button.removeAttribute('aria-expanded'); } };
  window.syncLanguageLabel = syncLanguageLabel;
  syncLanguageLabel();
  document.addEventListener('click', e => { if (!e.target.closest('#languageBtn,.popover')) closeTopMenus(); });
  document.querySelectorAll('[data-window-action]').forEach(b => b.onclick = () => api.windowAction(b.dataset.windowAction));
  document.addEventListener('click', e => { if (!e.target.closest('#approvalBtn,#approvalMenu')) { $('#approvalMenu').hidden = true; $('#approvalBtn').setAttribute('aria-expanded', 'false'); } });
  $('#navToggle').onclick = () => setDrawerOpen(!$('#drawer').classList.contains('open'));
  $('#newSession').onclick = () => {
    window.marketplace?.close({ returnFocus: false });
    if (state.settings.taskMode === lifetimeMode.id) return;

    showSessionList();
    active().draft = $('#prompt').value;
    const empty = session => !session.archivedAt && taskModes.matches(session, state.settings.taskMode, state.settings.sessionGroups) && !session.messages?.length && !session.pendingUndo && !runs.has(session.id);
    let session = empty(active()) ? active() : state.sessions.find(empty);
    if (!session) { session = newSession(); state.sessions.unshift(session); }
    state.activeSessionId = session.id; scheduleSave(); renderActive(); $('#prompt').focus();
  };
  $('#settingsBtn').onclick = () => { closeTopMenus(); showSettings(0); };
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { state.settings.theme = b.dataset.mode; state.settings.bg = b.dataset.mode === 'light' ? 'paper' : 'ink'; applyTheme(); scheduleSave(); });
  document.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { state.settings.bg = b.dataset.bg; state.settings.theme = lightBackgrounds.includes(b.dataset.bg) ? 'light' : 'dark'; applyTheme(); scheduleSave(); });
  $('#uploadFiles').onclick = async () => {
    const id = active()?.id;
    if (!id) return;
    try {
      const { items, errors } = await api.chooseAttachments();
      const session = state.sessions.find(item => item.id === id && !item.archivedAt);
      if (items.length && session) addAttachments(session, items);
      if (errors.length) notice(errors.join('\n'), true);
    } catch (error) { showError(error); }
  };
  $('#composerHook').onclick = () => {
    const session = active();
    const reply = session?.messages.findLast(message => message.role === 'assistant' && !message.scheduleTaskId &&
      !message.inProgress && !message.error && !message.status && message.id !== runs.get(session.id)?.messageId &&
      typeof (message.finalContent || message.content) === 'string' && (message.finalContent || message.content).trim());
    if (!reply) return notice('当前会话暂无可引用的回复');
    hookReply(session.id, responseState.presentation(reply, responseState.timeline(reply), false).answer);
  };
  $('#sendMessage').onclick = () => {
    if (window.shareComposer.prepared(active()?.id)) {
      if (!preparingSend && !turnHistoryBusy && !runs.has(active().id)) window.shareComposer.activate(active().id);
    } else send().catch(showError);
  };
  $('#modelChoice').onchange = () => { const s = active(); if (!s) return; s.providerId = $('#modelChoice').value; scheduleSave(); renderModelChoice(); };
  $('#prompt').oninput = () => { active().draft = $('#prompt').value; scheduleSave(); resizePrompt(); };
  $('#prompt').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send().catch(showError); } };
  $('#closeCapture').onclick = () => $('#captureDialog').close();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) { if (document.querySelector('dialog[open]')) return; if (!$('#settings').classList.contains('open') && window.marketplace?.close()) { e.preventDefault(); return; } if (!$('#approvalMenu').hidden) { $('#approvalMenu').hidden = true; $('#approvalBtn').setAttribute('aria-expanded', 'false'); $('#approvalBtn').focus(); return; } closeSettings(); closeTopMenus(); } });
  bindFileDrop($('.composer-wrap'), files => { if (loaded) importDroppedFiles(files); });
  $('#prompt').addEventListener('paste', event => { if (event.clipboardData.files.length) { event.preventDefault(); importDroppedFiles(event.clipboardData.files); } });
  window.addEventListener('beforeunload', () => { if (loaded) { window.workspacePanel?.capture(); window.conversationHistory?.capture(); api.saveState(state); } });
  api?.onStorageError?.(message => notice(message, true));
  window.releaseUpdates.start({ notice, showAbout: () => showSettings(14, '#appUpdateStatus'), closeAbout: closeSettings });
  api?.onMonthShareEvent?.(onShareEvent);
  api?.onComputerState(({ active }) => {
    $('#app').classList.toggle('computer-active', active);
    $('#computerFeedbackSection')?.refreshShortcutStatus?.();
    if (!active && api.platform !== 'win32') resetComputerStage();
  });
  receiveAgentEvent = event => {
    const current = runFor(event.runId);
    if (!current || (event.sessionId && event.sessionId !== current.sessionId)) return;
    // Completed effects still belong in history, but no buffered output or new
    // request may revive a turn after the user pressed Stop.
    if (current.stopRequested && !['tool_result', 'file_change', 'file_drafts_clear', 'approval_resolved', 'request_resolved', 'subagent_start', 'subagent_done', 'subagent_retired', 'usage', 'steering_applied'].includes(event.type)) return;
    event = { ...event, sessionId: current.sessionId, runId: current.runId };
    const foreground = current.sessionId === state.activeSessionId;
    const label = text => { current.progress = text; };
    current.seenEvents ||= new Set();
    if (event.sequence && current.seenEvents.has(event.sequence)) return;
    if (event.sequence) current.seenEvents.add(event.sequence);
    if (event.type === 'tool_start' || event.type === 'tool_result') {
      current.activeTools ||= new Set();
      if (event.type === 'tool_start') { current.activeTools.add(event.callId); window.backgroundTasks?.start(event); }
      else {
        current.activeTools.delete(event.callId);
        window.backgroundTasks?.finish(event);
        if (!current.stopRequested && event.name === 'terminal' && !event.failed) {
          try { window.backgroundTasks?.terminal({ ...event, status: JSON.parse(event.result) }); } catch { /* Activity logs may truncate inline output. */ }
        }
      }
    }
    if (event.type === 'command_status') {
      window.backgroundTasks?.terminal(event);
      if (event.status.state === 'complete') label('后台命令已完成');
      else if (event.status.state === 'timed_out') label('后台命令已超时并停止');
      else if (event.status.state === 'failed') label('后台命令执行失败');
    }
    const message = state.sessions.find(s => s.id === current.sessionId)?.messages.find(m => m.id === current.messageId);
    if (!message) return;
    responseState.append(message, event);
    if (!['token', 'reasoning', 'context_usage', 'usage', 'status', 'terminal_output', 'file_draft'].includes(event.type)) window.taskPanel.invalidate(message);
    if (foreground && ['subagent_start', 'subagent_done', 'subagent_retired'].includes(event.type)) window.chatSummary?.refresh();
    if (event.type === 'subagent_event' && event.event.type === 'file_change') { event = { ...event.event, runId: event.runId, sessionId: event.sessionId }; }
    if (event.type === 'session_title') { const target = state.sessions.find(item => item.id === event.sessionId); if (target && target.autoTitlePending && !target.titleManuallySet) { target.title = event.title; target.autoTitlePending = false; target.autoTitleGenerated = true; renderSessions(); scheduleSave(); } return; }
    if (event.type === 'context_usage') {
      message.context = event;
      if (foreground) {
        window.chatSummary?.refresh({ activity: false });
        setRingUsage($('#contextRing'), event.estimatedTokens / event.limit);
        $('#contextRing').title = `上下文约 ${event.estimatedTokens.toLocaleString()} / ${event.limit.toLocaleString()} tokens`;
        window.contextPresenter?.update(event.estimatedTokens, event.limit);
      }
    }
    if (event.type === 'usage') { message.usage = event.usage; if (event.turnUsage) message.turnUsage = event.turnUsage; }
    if (event.type === 'provider_retry') label(`连接重试 ${event.attempt}/${event.limit} · ${(event.waitMs / 1000).toFixed(1)} 秒后继续`);
    if (event.type === 'computer_stage' && foreground) updateComputerStage(event.step, event.detail);
    if (event.type === 'tool_result' && foreground && event.desktopTiming) recordComputerTiming(event.desktopTiming);
    if (event.type === 'computer_reasoning' && foreground) updateComputerReasoning(event);
    if (event.type === 'provider_switched') { label('已切换模型 · ' + event.modelId + (event.reasoningLevel ? ' · 思考 ' + event.reasoningLevel : '')); if (foreground) notice('后续请求将使用 ' + event.modelId); }
    if (event.type === 'session_continued') {
      // M03: main archived the long session and seeded a continuation. Mirror it
      // so the renderer never saves a stale copy back over the archive.
      const archived = state.sessions.find(item => item.id === event.archivedId);
      if (archived) archived.archivedAt = new Date().toISOString();
      const nextId = event.continuationSessionId || event.nextSession?.id;
      const next = state.sessions.find(item => item.id === nextId);
      if (!next) {
        if (event.nextSession) state.sessions.unshift(structuredClone(event.nextSession));
      }
      if (foreground && nextId && current.sessionId === event.archivedId) { state.activeSessionId = nextId; renderActive(); }
      renderSessions(); scheduleSave();
    }
    if (event.type === 'approval' || event.type === 'question') { current.request = event; if (foreground) renderMessages(message.id); label(event.type === 'approval' ? '等待审批' : '等待回答'); }
    if (['approval_resolved', 'request_resolved'].includes(event.type) && current.request?.id === event.id) {
      current.request = null;
      responseState.append(message, { type: 'request_answer', id: event.id, approved: event.approved, text: event.type === 'approval_resolved' ? '已按当前审批模式允许' : [...(event.selected || []), event.text].filter(Boolean).join('；') || (event.approved ? '已允许' : '已拒绝') });
      if (foreground) renderMessages(message.id);
    }
    if (event.type === 'round') { message.round = event.round; message.maxRounds = event.maxRounds; }
    if (event.type === 'execution_review') message.executionReview = event.review;
    if (event.type === 'steering_applied') {
      (message.steering ||= []).push(event.text);
      void persist(true).catch(() => {});
      if (foreground) renderMessages(message.id);
    }
    if (event.type === 'plan') message.plan = event.steps;
    if (event.type === 'file_change') {
      message.changes ||= [];
      message.changes.push({ path: event.path, action: event.action, before: String(event.before || ''), after: String(event.after || '') });
    }
    if (event.type === 'file_change') refreshSessionFiles(current.sessionId);
    if (event.type === 'file_change') queueProjectGitRefresh(current.sessionId);
    if (event.type === 'subagent_start' || event.type === 'subagent_retired' ||
        (event.type === 'tool_start' && ['terminal', 'computer', 'desk', 'browser', 'mcp', 'files'].includes(event.name) &&
          !['read', 'list', 'search'].includes(event.arguments?.action) && !current.firstActionRecorded)) {
      // Preserve the roster and the first potentially unfinished operation.
      if (event.type === 'tool_start') current.firstActionRecorded = true;
      void persist(true).catch(() => {});
    } else if (['tool_result', 'file_change', 'plan', 'subagent_done', 'command_status'].includes(event.type)) {
      // Frequent events can starve the trailing autosave for an entire run.
      if (Date.now() - (current.checkpointAt || 0) >= 3000) {
        current.checkpointAt = Date.now();
        void persist(true).catch(() => {});
      } else scheduleSave();
    }
    if (event.type === 'status') label(event.message);
    if (['token', 'reasoning', 'status', 'round', 'response_end', 'context_usage', 'plan', 'file_change', 'tool_start', 'tool_result', 'command_status', 'subagent_start', 'subagent_event', 'subagent_done', 'question', 'approval'].includes(event.type)) {
      if (event.type === 'token') { message.content += event.delta; }
      // Coalesce tokens per run so one session cannot block another session's paint.
      if (foreground && !current.renderTimer) {
        const tier = motion().tier;
        const throttle = tier === 'lite' ? 140 : tier === 'balanced' ? 110 : 80;
        current.renderTimer = setTimeout(() => {
          current.renderTimer = null;
          if (runs.get(current.sessionId) === current && active()?.id === current.sessionId) renderMessages(message.id);
        }, throttle);
      }
    }
  };
  api?.onAgentEvent(receiveAgentEvent);
  // The motion tier (full/balanced/lite) is decided by src/motion-budget.js
  // from device capacity and short samples of foreground frame pacing.
  // The renderer also uses it to limit stream paint cadence.
  const motion = () => window.motionBudget || { tier: 'full', animate: true };
  icons();
  state = initialState; state.settings = { ...defaults, ...state.settings }; document.documentElement.lang = state.settings.language;
  applyDesignerMaterials();
  // A saved manual tier outranks detection; "auto" (or nothing) keeps it.
  if (['full', 'balanced', 'lite'].includes(state.settings.motion)) window.motionBudget?.set(state.settings.motion);
  state.sessions ||= []; state.sessions.forEach(s => { s.messages ||= []; s.messages.forEach(message => { if (message.inProgress) { message.inProgress = false; message.status = '上次执行已中断'; responseState.finish(message, 'canceled'); } }); });
  taskModes.normalizeState(state);
  if (!active() || active().archivedAt || active().mode !== state.settings.taskMode) {
    state.activeSessionId = state.settings.modeSessions[state.settings.taskMode] || '';
  }
  ensureActiveSession();
  if (!state.settings.providers.some(p => p.id === state.settings.defaultProviderId)) state.settings.defaultProviderId = '';
  loaded = true; applySidebarWidth(state.settings.sidebarWidth); setDrawerOpen(state.settings.sidebarOpen ?? innerWidth >= 760, false); applyTheme(); applyDisplayPreferences(); window.typography.apply(state.settings.textBox); window.startLunadeusBridge(); window.workspacePanel.initialize();
  if (state.settings.summaryOpen) {
    const current = active();
    if (current) current.workspaceLayout = { ...current.workspaceLayout, tab: 'summary', open: true, docked: false };
    delete state.settings.summaryOpen;
    scheduleSave();
  }
  initializeChatSummary();
  window.editorMode.initialize();
  window.sessionSchedules?.initialize($('#summarySchedules'));
  i18n.set(state.settings.language); window.appointmentUI.initialize(); renderActive(); syncApprovalLabel(); window.uiPluginMarket?.apply();
  prepareRememberedShare();
  api?.onTaskNotificationOpen?.(openNotifiedSession);
}
