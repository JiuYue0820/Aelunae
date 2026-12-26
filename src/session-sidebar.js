'use strict';

let sessionMenuId = null, sessionMenuAnchor = null;

// Monochrome paths from the desktop rail artwork (Tabler), in their original view boxes.
const railPaths = {
  new: 'M11.92 3.67H5.5C5.01 3.67 4.55 3.86 4.2 4.2C3.86 4.55 3.67 5.01 3.67 5.5V16.5C3.67 16.99 3.86 17.45 4.2 17.8C4.55 18.14 5.01 18.33 5.5 18.33H16.5C16.99 18.33 17.45 18.14 17.8 17.8C18.14 17.45 18.33 16.99 18.33 16.5V10.08M16.5 1.83V7.33M13.75 4.58H19.25M7.33 11H12.83M7.33 14.67H11',
  search: 'M17.5 17.5L12.5 12.5M2.5 8.33C2.5 9.1 2.65 9.86 2.94 10.57C3.24 11.27 3.67 11.92 4.21 12.46C4.75 13 5.39 13.43 6.1 13.72C6.81 14.02 7.57 14.17 8.33 14.17C9.1 14.17 9.86 14.02 10.57 13.72C11.27 13.43 11.92 13 12.46 12.46C13 11.92 13.43 11.27 13.72 10.57C14.02 9.86 14.17 9.1 14.17 8.33C14.17 7.57 14.02 6.81 13.72 6.1C13.43 5.39 13 4.75 12.46 4.21C11.92 3.67 11.27 3.24 10.57 2.94C9.86 2.65 9.1 2.5 8.33 2.5C7.57 2.5 6.81 2.65 6.1 2.94C5.39 3.24 4.75 3.67 4.21 4.21C3.67 4.75 3.24 5.39 2.94 6.1C2.65 6.81 2.5 7.57 2.5 8.33Z',
  pin: 'M12.5 3.75L9.17 7.08L5.83 8.33L4.58 9.58L10.42 15.42L11.67 14.17L12.92 10.83L16.25 7.5M7.5 12.5L3.75 16.25M12.08 3.33L16.67 7.92',
  folder: 'M4.17 3.33H7.5L10 5.83H15.83C16.28 5.83 16.7 6.01 17.01 6.32C17.32 6.63 17.5 7.06 17.5 7.5V14.17C17.5 14.61 17.32 15.03 17.01 15.35C16.7 15.66 16.28 15.83 15.83 15.83H4.17C3.72 15.83 3.3 15.66 2.99 15.35C2.68 15.03 2.5 14.61 2.5 14.17V5C2.5 4.56 2.68 4.13 2.99 3.82C3.3 3.51 3.72 3.33 4.17 3.33Z',
};
function railIcon(name) {
  const size = name === 'new' ? 22 : 20;
  return `<svg class="rail-glyph" aria-hidden="true" viewBox="0 0 ${size} ${size}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${railPaths[name]}" stroke-width="${size === 22 ? 1.558 : 1.417}"/></svg>`;
}

function closeSessionMenu(restoreFocus = false) {
  const menu = $('#sessionMenu'), anchor = sessionMenuAnchor;
  if (menu?.matches(':popover-open')) menu.hidePopover();
  anchor?.setAttribute('aria-expanded', 'false');
  anchor?.closest('.session-row')?.classList.remove('menu-open');
  sessionMenuId = null; sessionMenuAnchor = null;
  if (restoreFocus && anchor?.isConnected) anchor.focus();
}

function focusSessionAction(id) {
  const row = [...document.querySelectorAll('.session-row')].find(item => item.dataset.sessionId === id);
  (row?.querySelector('.session-more') || $('#navToggle')).focus();
}

function showSessionMenu(session, anchor) {
  if (sessionMenuId === session.id) return closeSessionMenu(true);
  closeSessionMenu(); window.selectControls.close(); closeTopMenus();
  const menu = $('#sessionMenu');
  menu.querySelector('[data-session-action=delete]').disabled = session.id === lifetimeMode.sessionId;
  sessionMenuId = session.id; sessionMenuAnchor = anchor;
  anchor.setAttribute('aria-expanded', 'true'); anchor.closest('.session-row').classList.add('menu-open');
  menu.showPopover();
  window.sidebarPopup.position(menu, anchor, 'end');
  menu.querySelector('button').focus({ preventScroll: true });
}

function slideSection(element, open) {
  element.hidden = !open;
  window.motionBudget?.reveal(element, open);
}

function renameSession(session, afterSave = () => {}) {
  const dialog = $('#sessionRenameDialog');
  $('#sessionRenameInput').value = session.title;
  $('#sessionRenameForm').onsubmit = event => {
    event.preventDefault(); const title = $('#sessionRenameInput').value.trim();
    if (!title || !state.sessions.includes(session)) return;
    session.title = title; session.titleManuallySet = true; session.autoTitlePending = false; scheduleSave(); renderSessions(); afterSave(); dialog.close(); focusSessionAction(session.id);
  };
  dialog.showModal(); $('#sessionRenameInput').select();
}

function ensureActiveSession() {
  if (state.sessions.some(session => session.id === state.activeSessionId && !session.archivedAt && taskModes.matches(session, state.settings.taskMode, state.settings.sessionGroups))) return;
  let next = state.sessions.find(session => !session.archivedAt && taskModes.matches(session, state.settings.taskMode, state.settings.sessionGroups));
  if (!next) { next = newSession(); state.sessions.unshift(next); }
  state.activeSessionId = next.id;
}

function archiveSession(session) {
  if (session.id === lifetimeMode.sessionId) return;
  if (!state.sessions.includes(session) || window.sessionEligibility.isBlank(session)) return;
  if (runs.has(session.id)) return notice('请先停止该会话的生成');
  session.archivedAt = new Date().toISOString();
  ensureActiveSession(); scheduleSave(); renderActive(); focusSessionAction(state.activeSessionId);
}

function deleteSession(session) {
  if (session.id === lifetimeMode.sessionId) return;
  if (runs.has(session.id)) return notice('请先停止该会话的生成');
  const dialog = $('#sessionDeleteDialog');
  $('#sessionDeleteName').textContent = session.title;
  $('#confirmSessionDelete').onclick = () => {
    if (runs.has(session.id)) { dialog.close(); return notice('请先停止该会话的生成'); }
    state.sessions = state.sessions.filter(item => item.id !== session.id);
    ensureActiveSession(); scheduleSave(); renderActive(); dialog.close(); focusSessionAction(state.activeSessionId);
  };
  dialog.showModal(); $('#cancelSessionDelete').focus();
}

function toggleSessionPin(session) {
  if (session.pinnedAt) delete session.pinnedAt;
  else session.pinnedAt = new Date().toISOString();
  scheduleSave(); renderSessions();
  const row = [...document.querySelectorAll('.session-row')].find(item => item.dataset.sessionId === session.id);
  row?.querySelector('.session-pin')?.focus();
}

function renderSessions() {
  // Re-rendering while a row menu is open must not dismiss it under the pointer:
  // only close when the session that owns the menu is gone.
  if (sessionMenuId && !state.sessions.some(session => session.id === sessionMenuId)) closeSessionMenu();
  const host = $('#sessionList'), scroll = host.scrollTop;
  // Build both sections offscreen and publish the complete list once.
  const fragment = document.createDocumentFragment();
  const focused = document.activeElement;
  const previousRow = host.contains(focused) && focused.closest('[data-session-id]');
  const focusIndex = previousRow ? [...previousRow.querySelectorAll('button')].indexOf(focused) : -1;
  let focusAfterRefresh, menuAfterRefresh;
  const query = String(window.sessionQuery || '').toLowerCase();
  const sessions = state.sessions.filter(session => !session.archivedAt && taskModes.matches(session, state.settings.taskMode, state.settings.sessionGroups) && (!query || String(session.title || '').toLowerCase().includes(query)));
  const sectionState = state.settings.sidebarSections || {};
  const collapsedGroups = state.settings.collapsedSessionGroups || [];
  const rowFor = session => {
    const row = document.createElement('div'); row.className = 'session-row' + (session.id === state.activeSessionId ? ' current' : ''); row.dataset.sessionId = session.id;
    const unnamed = session.title === '未命名会话' && !session.titleManuallySet;
    const title = unnamed ? i18n.translate('未命名会话') : session.title;
    const open = document.createElement('button'); open.className = 'session-open'; open.title = title;
    const scheduleBadge = window.sessionSchedules?.badge(session.id) || '';
    open.innerHTML = `<span class="session-leading${runs.has(session.id) ? ' session-running' : ''}" aria-hidden="true">${runs.has(session.id) ? icon('loader-circle') : session.pinnedAt ? railIcon('pin') : session.branchFrom ? icon('git-branch') : ''}</span><span class="session-title" ${unnamed ? "data-default-session-title" : ""} translate="no">${escape(title)}</span>`;
    if (!runs.has(session.id) && session.appointmentIcon) {
      const glyph = open.querySelector('.session-leading');
      const drawing = lifetimeMode.appointmentIconPath(session.appointmentIconPath);
      if (drawing) {
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.8');
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', drawing);
        svg.append(path);
        glyph.replaceChildren(svg);
      } else if (['handshake', 'cake', 'gift', 'calendar-heart', 'bookmark', 'sparkles'].includes(session.appointmentIcon)) {
        glyph.innerHTML = icon(session.appointmentIcon);
      }
    }
    if (scheduleBadge) open.querySelector('.session-title').insertAdjacentHTML('beforebegin', scheduleBadge);
    if (session.id === state.activeSessionId && !window.marketplace?.visible()) open.setAttribute('aria-current', 'page');
    open.onclick = () => { window.marketplace?.close({ returnFocus: false }); showSessionList(); state.activeSessionId = session.id; scheduleSave(); renderActive(); };
    const actions = document.createElement('div'); actions.className = 'session-actions';
    const pin = button(session.pinnedAt ? 'pin-off' : 'pin', session.pinnedAt ? '取消置顶' : '置顶会话', () => toggleSessionPin(session));
    pin.classList.add('session-pin'); pin.setAttribute('aria-pressed', String(Boolean(session.pinnedAt)));
    const archive = button('archive', '归档会话', () => archiveSession(session));
    archive.disabled = session.id === lifetimeMode.sessionId || window.sessionEligibility.isBlank(session);
    const more = button('ellipsis', '更多操作', () => showSessionMenu(session, more)); more.classList.add('session-more');
    more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-controls', 'sessionMenu');
    actions.append(pin, archive, more); row.append(open, actions);
    if (session.id === sessionMenuId) menuAfterRefresh = more;
    if (focusIndex >= 0 && session.id === previousRow.dataset.sessionId) focusAfterRefresh = row.querySelectorAll('button')[focusIndex];
    row.oncontextmenu = event => { event.preventDefault(); showSessionMenu(session, more); };
    return row;
  };
  const section = (key, label) => {
    const section = document.createElement('section'); section.className = 'session-section'; section.dataset.section = key;
    const toggle = document.createElement('button'); toggle.className = 'session-section-toggle';
    const expanded = !!query || sectionState[key] !== false;
    toggle.innerHTML = `<span>${label}</span>${icon('chevron-down')}`; toggle.setAttribute('aria-expanded', String(expanded));
    const content = document.createElement('div'); content.id = 'session-section-' + key; content.hidden = !expanded;
    toggle.setAttribute('aria-controls', content.id);
    toggle.onclick = () => {
      const open = content.hidden; slideSection(content, open); toggle.setAttribute('aria-expanded', String(open));
      if (query) return;
      state.settings.sidebarSections ||= {}; state.settings.sidebarSections[key] = open; scheduleSave();
    };
    section.append(toggle, content); fragment.append(section); return content;
  };
  const pinned = sessions.filter(session => session.pinnedAt).sort((a, b) => String(b.pinnedAt).localeCompare(String(a.pinnedAt)));
  if (pinned.length) {
    const content = section('pinned', '置顶'); pinned.forEach(session => content.append(rowFor(session)));
  }
  const groups = new Map(), recent = [];
  for (const session of sessions) {
    if (session.pinnedAt) continue;
    if (!session.project) { recent.push(session); continue; }
    if (!groups.has(session.project)) groups.set(session.project, []);
    groups.get(session.project).push(session);
  }
  if (recent.length) {
    const content = section('recent', '最近会话');
    recent.forEach(session => content.append(rowFor(session)));
  }
  if (!sessions.length) fragment.append(Object.assign(document.createElement('p'), {
    className: 'session-empty', textContent: query ? '没有匹配的会话' : '暂无会话'
  }));
  const projects = groups.size ? section('projects', '工作区') : null;
  let index = 0;
  for (const [project, list] of groups) {
    const group = document.createElement('section'); group.className = 'session-group';
    const label = document.createElement('button'); label.className = 'group-label'; label.title = project;
    label.innerHTML = `${railIcon('folder')}<span translate="no">${escape(basename(project) || project)}</span><small translate="no">${list.length}</small>`;
    const rows = document.createElement('div'); rows.className = 'session-tree'; rows.id = 'session-group-' + index++;
    rows.hidden = !query && collapsedGroups.includes(project);
    label.setAttribute('aria-controls', rows.id); label.setAttribute('aria-expanded', String(!rows.hidden));
    label.onclick = () => {
      const open = rows.hidden; slideSection(rows, open); label.setAttribute('aria-expanded', String(open));
      if (query) return;
      const collapsed = new Set(state.settings.collapsedSessionGroups || []);
      if (open) collapsed.delete(project); else collapsed.add(project);
      state.settings.collapsedSessionGroups = [...collapsed]; scheduleSave();
    };
    list.forEach(session => rows.append(rowFor(session))); group.append(label, rows); projects.append(group);
  }
  host.replaceChildren(fragment);
  if (sessionMenuId) {
    if (menuAfterRefresh) {
      sessionMenuAnchor = menuAfterRefresh;
      sessionMenuAnchor.setAttribute('aria-expanded', 'true');
      sessionMenuAnchor.closest('.session-row').classList.add('menu-open');
    } else closeSessionMenu();
  }
  icons(); host.scrollTop = scroll;
  focusAfterRefresh?.focus({ preventScroll: true });
}

function showSessionList() {
  directoryVersion++; directoryView = null; clearTimeout(directoryRefreshTimer);
  $('#directoryPane').hidden = true; $('#sessionList').hidden = false;
}

function initializeSessionSidebar() {
  $('#drawer .drawer-inner').innerHTML = `
    <header class="sidebar-head">
      <div class="sidebar-head-row">
        <button type="button" class="sidebar-new" id="newSession" title="新对话" aria-label="新对话">${railIcon('new')}<span>新对话</span></button>
        <span class="sidebar-mode-slot" role="group" aria-label="选择任务模式"></span>
      </div>
    </header>
    <nav class="sidebar-shortcuts" aria-label="快捷入口">
      <button type="button" class="sidebar-command" id="sidebarSearch" title="搜索会话" aria-keyshortcuts="Control+k">
        ${railIcon('search')}<span>搜索</span><kbd translate="no" aria-hidden="true">Ctrl K</kbd>
      </button>
      <div class="sidebar-search" id="sidebarSearchRow" hidden>
        ${railIcon('search')}<input id="sessionSearch" aria-label="搜索会话" placeholder="搜索会话" aria-controls="sessionList">
        <button type="button" class="icon-btn" id="sidebarSearchClose" aria-label="关闭" title="关闭">${icon('x')}</button>
      </div>
      <button type="button" class="sidebar-command" id="sidebarMarketplace" aria-controls="marketplace">
        ${window.extensionArt.tile('market', { navigation: true })}<span><span class="rail-zh-prefix">扩展</span>市场</span>
      </button>
    </nav>
    <button type="button" class="sidebar-command" id="sidebarMore" title="更多" aria-label="更多" aria-haspopup="menu" aria-expanded="false"></button>
    <div id="sidebarMoreMenu" class="sidebar-more-menu" popover="auto" role="menu" aria-label="更多">
      <button role="menuitem" id="sidebarCustomize">${icon('sliders-horizontal')}<span>自定义</span></button>
      <button role="menuitem" id="sidebarModels">${icon('layers-3')}<span>模型管理</span></button>
      <button role="menuitem" id="sidebarPlugins">${icon('blocks')}<span>扩展</span></button>
      <button role="menuitem" id="sidebarArchives">${icon('archive')}<span>归档会话</span></button>
    </div>
    <div id="sessionList"></div>
    <section id="directoryPane" hidden>
      <button class="icon-btn" id="directoryBack" title="返回会话" aria-label="返回会话">${icon('arrow-left')}</button>
      <p id="directoryName"></p><div id="directoryEntries"></div>
    </section>
    <div class="rail-sky" aria-hidden="true"></div>`;
  $('#app').insertAdjacentHTML('beforeend', `<div id="sessionMenu" class="session-menu" popover="auto" role="menu" aria-label="会话操作">${[['sparkles','ask','Ask Aelunae'],['pencil','rename','重命名'],['eraser','reset-clear','清空对话（不保留）'],['git-merge','reset-inherit','重置并继承摘要'],['folder-tree','files','文件视图'],['copy','copy','复制会话 ID'],['folder-open','reveal','在资源管理器打开'],['trash-2','delete','删除会话']].map(([name, action, label]) => `${action === 'copy' ? '<div class="menu-separator" aria-hidden="true"></div>' : ''}${action === 'delete' ? '<div class="menu-separator" aria-hidden="true"></div>' : ''}<button role="menuitem" tabindex="-1" data-session-action="${action}"${action === 'delete' ? ' class="danger"' : ''}>${icon(name)}<span>${label}</span></button>`).join('')}</div><dialog id="sessionDeleteDialog" class="app-confirm"><button class="icon-btn dialog-dismiss" aria-label="关闭">${icon('x')}</button><h3>删除会话</h3><p id="sessionDeleteName" translate="no"></p><p>删除后无法恢复。</p><div class="form-actions"><button class="command confirm-cancel" id="cancelSessionDelete">取消</button><button class="command confirm-accept danger" id="confirmSessionDelete">${icon('triangle-alert')}<span>删除会话</span></button></div></dialog>`);
  const moreButton = $('#sidebarMore'), moreMenu = $('#sidebarMoreMenu');
  moreButton.setAttribute('aria-controls', moreMenu.id);
  const closeMore = () => { if (moreMenu.matches(':popover-open')) moreMenu.hidePopover(); moreButton.setAttribute('aria-expanded', 'false'); };
  window.sidebarPopup.bind(moreMenu, moreButton, 'end');
  moreButton.onclick = () => {
    if (moreMenu.matches(':popover-open')) { closeMore(); return; }
    moreMenu.showPopover(); moreButton.setAttribute('aria-expanded', 'true');
    window.sidebarPopup.position(moreMenu, moreButton, 'end');
    moreMenu.querySelector('button')?.focus({ preventScroll: true });
  };
  moreMenu.onkeydown = event => {
    const items = [...moreMenu.querySelectorAll('button:not(:disabled)')], index = items.indexOf(document.activeElement);
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeMore(); moreButton.focus(); }
    else if (event.key === 'Tab') { closeMore(); moreButton.focus(); }
    else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[next]?.focus();
    }
  };
  moreMenu.addEventListener('toggle', () => { if (!moreMenu.matches(':popover-open')) moreButton.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('pointerdown', event => { if (moreMenu.matches(':popover-open') && !moreMenu.contains(event.target) && !moreButton.contains(event.target)) closeMore(); }, true);
  const withMenu = handler => () => { closeMore(); handler(); };
  $('#sidebarModels').onclick = withMenu(() => showSettings(3));
  $('#sidebarPlugins').onclick = withMenu(() => showSettings(6));
  $('#sidebarArchives').onclick = withMenu(() => showSettings(11));
  $('#sidebarMarketplace').onclick = () => { closeMore(); openMarketplace(); };
  $('#sidebarCustomize').onclick = withMenu(() => showSettings(0));
  const search = $('#sidebarSearch'), searchRow = $('#sidebarSearchRow'), searchInput = $('#sessionSearch');
  search.setAttribute('aria-controls', searchRow.id);
  search.setAttribute('aria-expanded', 'false');
  const setSearch = open => {
    search.hidden = open; searchRow.hidden = !open;
    search.setAttribute('aria-expanded', String(open));
    if (open) { searchInput.focus(); return; }
    searchInput.value = ''; window.sessionQuery = ''; renderSessions(); search.focus();
  };
  search.onclick = () => setSearch(true);
  $('#sidebarSearchClose').onclick = () => setSearch(false);
  searchInput.onfocus = () => { if (!$('#directoryPane').hidden) showSessionList(); };
  searchInput.oninput = () => { window.sessionQuery = searchInput.value.trim(); renderSessions(); };
  searchInput.onkeydown = event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault(); event.stopPropagation(); setSearch(false);
  };
  $('#cancelSessionDelete').onclick = () => $('#sessionDeleteDialog').close();
  const menu = $('#sessionMenu');
  menu.addEventListener('toggle', event => { if (event.newState === 'closed' && !menu.matches(':popover-open')) closeSessionMenu(); });
  menu.onkeydown = event => {
    const items = [...menu.querySelectorAll('button')], index = items.indexOf(document.activeElement);
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeSessionMenu(true); }
    else if (event.key === 'Tab') closeSessionMenu(true);
    else if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[next].focus();
    }
  };
  menu.querySelectorAll('[data-session-action]').forEach(item => item.onclick = async () => {
    const session = state.sessions.find(value => value.id === sessionMenuId); closeSessionMenu(true);
    if (!session) return;
    try {
      switch (item.dataset.sessionAction) {
        case 'ask': await api.openQuickAsk(); break;
        case 'rename': renameSession(session); break;
        case 'files': setDrawerOpen(true); await browseDirectory(session, ''); break;
        case 'copy': await api.copyText(session.id); notice('会话 ID 已复制'); break;
        case 'reveal': await persist(); await fileAction(session, '', 'open'); break;
        case 'reset-clear':
        case 'reset-inherit': {
          const inherit = item.dataset.sessionAction === 'reset-inherit';
          const ok = await appConfirm({ title: inherit ? '重置并继承摘要？' : '清空对话？', message: inherit ? '会把当前对话压缩成一段摘要放入新对话，保留任务目标与结论，模式与项目设置不变。' : '会删除当前对话的全部消息，模式与项目设置不变。此操作无法撤销。', accept: inherit ? '重置并继承' : '清空对话', icon: inherit ? 'git-merge' : 'eraser' });
          if (!ok) break;
          const result = await api.resetSession(session.id, inherit ? 'inherit' : 'clear');
          // Adopt the main process's snapshot so a stale renderer copy is never
          // saved back over the reset.
          const index = state.sessions.findIndex(item => item.id === session.id);
          if (index >= 0 && result.session) state.sessions[index] = result.session;
          if (inherit && !result.summary) notice('原对话为空，已直接清空');
          if (active().id === session.id) { renderActive(); refreshSessionFiles(session.id); }
          notice(inherit ? '已重置并继承摘要' : '对话已清空');
          break;
        }
        case 'delete': deleteSession(session); break;
      }
    } catch (error) { notice(error.message, true); }
  });
  $('#sessionList').addEventListener('scroll', () => closeSessionMenu(), { passive: true });
  window.addEventListener('resize', () => closeSessionMenu());
}
