function initializeTitlebar() {
  const app = $('#app'), bar = $('.titlebar'), nav = $('#navToggle'), shell = $('#workspaceShell'), settingsPageEl = $('#settings');
  if (!app || !bar || !nav || !shell || !settingsPageEl || bar.dataset.homeTitlebarReady === 'true') return;
  bar.dataset.homeTitlebarReady = 'true';
  const history = [];
  let position = -1, navigating = false, openedView = '', editor = null, selection = null, textRange = null;

  const back = button('arrow-left', '上一会话', () => navigate(-1));
  const forward = button('arrow-right', '下一会话', () => navigate(1));
  back.id = 'historyBack'; forward.id = 'historyForward';
  back.disabled = forward.disabled = true;
  const navigation = document.createElement('div'); navigation.className = 'title-navigation';
  navigation.setAttribute('role', 'group'); navigation.setAttribute('aria-label', '会话导航');
  navigation.append(nav, back, forward);

  const tools = document.createElement('div'); tools.className = 'titlebar-tools';
  tools.setAttribute('role', 'group'); tools.setAttribute('aria-label', '窗口工具');
  const menuButton = button('ellipsis', '会话操作', () => openedView ? close(true) : open());
  menuButton.id = 'titlebarMenuToggle'; menuButton.dataset.titleMenu = 'all';
  menuButton.setAttribute('aria-haspopup', 'menu'); menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-controls', 'titleMenu');
  menuButton.onmousedown = event => { rememberEditor(); event.preventDefault(); };
  menuButton.onkeydown = event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); open(); }
  };
  const menubar = document.createElement('div'); menubar.className = 'title-menus';
  menubar.append(menuButton);

  // Keep the settings caption in place. The Skills editor can make this bar
  // inert, so the independent window controls and their handlers stay outside.
  bar.prepend(navigation);
  bar.append(tools, menubar);

  const menu = document.createElement('div');
  menu.id = 'titleMenu'; menu.className = 'title-menu';
  menu.setAttribute('popover', 'manual'); menu.setAttribute('role', 'menu');
  app.append(menu);

  const otherPage = () => shell.matches('[data-market-open]');
  const blocked = () => app.inert || bar.inert || app.matches('.settings-open') || Boolean($('#settings.open, dialog[open]'));
  const expanded = control => control?.getAttribute('aria-expanded') === 'true';
  function returnToSession() {
    window.marketplace?.close({ returnFocus: false });
  }
  function selectMode(mode) {
    returnToSession();
    window.modeSwitcher.select(mode);
  }

  // workspace-panel creates the real button after state loading. Move it once,
  // keeping its click handler, aria-controls and session-owned open state.
  function workspaceLabel() {
    return !otherPage() && expanded($('#workspaceToggle')) ? '收起右侧工作区' : '展开右侧工作区';
  }
  function syncWorkspace() {
    const control = $('#workspaceToggle');
    if (!control) return;
    control.setAttribute('aria-label', control.title || workspaceLabel());
    const label = menu.querySelector('[data-title-command="workspace-toggle"] .title-menu-label');
    if (label) label.textContent = workspaceLabel();
  }
  const workspaceObserver = new MutationObserver(syncWorkspace);
  function adoptWorkspace() {
    const control = $('#workspaceToggle');
    if (!control || tools.contains(control)) return;
    tools.append(control);
    workspaceObserver.disconnect();
    workspaceObserver.observe(control, { attributes: true, attributeFilter: ['aria-expanded', 'title'] });
    syncWorkspace();
  }
  const actionsHost = $('.app-toolbar .top-actions');
  function adoptToolbarControls() {
    adoptWorkspace();
    // editor-mode mounts later. Move the original button with its click handler.
    const designer = actionsHost?.querySelector('#editorModeBtn');
    if (!designer) return;
    designer.type = 'button';
    designer.title = 'UI Designer';
    designer.setAttribute('aria-label', '打开 UI Designer');
    if (!tools.contains(designer)) tools.append(designer);
  }
  if (actionsHost) new MutationObserver(adoptToolbarControls).observe(actionsHost, { childList: true });
  adoptToolbarControls();
  function toggleWorkspace() {
    const reveal = otherPage();
    returnToSession();
    const control = $('#workspaceToggle');
    if (!reveal || !expanded(control)) control?.click();
  }

  function openSearch() {
    close(); returnToSession(); showSessionList();
    // In the narrow layout the workspace occupies the drawer's entire column.
    if (innerWidth <= 760 && expanded($('#workspaceToggle'))) $('#workspaceToggle').click();
    if (!expanded(nav)) nav.click();
    if ($('#sidebarSearchRow').hidden) $('#sidebarSearch').click();
    $('#sessionSearch').focus({ preventScroll: true });
  }
  const action = (id, label, run, extra = {}) => ({ id, label, run, ...extra });
  const submenu = (view, label) => ({ view, label });
  const edit = (id, label) => action(id, label, () => api.appCommand(id), { restoreEditor: true });
  const mode = ({ id, label }) => action(id, label + ' 模式', () => selectMode(id), { radio: true, checked: window.modeSwitcher.current() === id });
  const views = {
    root: {
      title: '会话操作',
      items: () => [
        action('search', '搜索会话', openSearch, { shortcut: 'Ctrl K' }), null,
        ...taskModes.definitions.map(mode), null,
        action('workspace-toggle', workspaceLabel(), toggleWorkspace, { arrow: true }), null,
        submenu('commands', '更多命令'),
      ],
    },
    commands: {
      title: '更多命令', parent: 'root',
      items: () => [
        action('new', '新对话', () => $('#newSession').click()),
        action('project', '打开项目文件夹', () => { returnToSession(); $('#folderBtn').click(); }),
        action('attach', '添加附件', () => { returnToSession(); $('#uploadFiles').click(); }),
        action('save', '保存会话', () => persist()), null,
        submenu('edit', '编辑'), submenu('display', '显示'), null,
        action('settings', '设置', () => $('#settingsBtn').click()),
        action('models', '模型管理', () => showSettings(3)),
        action('plugins', '插件与 Skills', () => showSettings(6)),
        null,
        action('about', '关于 Aelunae', () => showSettings(14)),
        action('licenses', '第三方许可', () => api.appCommand('licenses')),
        action('close', '关闭窗口', () => api.windowAction('close')),
      ],
    },
    edit: {
      title: '编辑', parent: 'commands',
      items: () => [edit('undo', '撤销'), edit('redo', '重做'), null, edit('cut', '剪切'), edit('copy', '复制'), edit('paste', '粘贴'), edit('selectAll', '全选')],
    },
    display: {
      title: '显示', parent: 'commands',
      items: () => [
        action('sidebar', '会话侧栏', () => nav.click(), { checked: expanded(nav) }),
        action('bottom', '终端', () => { returnToSession(); window.workspacePanel.toggleBottom(); }, { checked: expanded($('#workspaceBottomToggle')) }), null,
        action('zoomIn', '放大', () => api.appCommand('zoomIn')),
        action('zoomOut', '缩小', () => api.appCommand('zoomOut')),
        action('zoomReset', '实际大小', () => api.appCommand('zoomReset')),
        action('fullscreen', '切换全屏', () => api.appCommand('fullscreen')),
      ],
    },
  };

  function rememberEditor() {
    if (openedView) return;
    editor = document.activeElement;
    selection = typeof editor?.selectionStart === 'number'
      ? [editor.selectionStart, editor.selectionEnd, editor.selectionDirection] : null;
    const selected = window.getSelection();
    textRange = !selection && selected?.rangeCount ? selected.getRangeAt(0).cloneRange() : null;
  }
  function restoreEditor() {
    if (!editor?.isConnected) return;
    editor.focus({ preventScroll: true });
    if (selection) editor.setSelectionRange(...selection);
    else if (textRange?.startContainer?.isConnected) {
      const selected = window.getSelection(); selected.removeAllRanges(); selected.addRange(textRange);
    }
  }
  function close(restore = false) {
    if (menu.matches(':popover-open')) menu.hidePopover();
    openedView = ''; menuButton.setAttribute('aria-expanded', 'false');
    if (restore) restoreEditor();
    editor = selection = textRange = null;
  }
  function render(view) {
    const config = views[view], previous = openedView;
    openedView = view;
    menu.setAttribute('aria-label', config.title);
    const head = document.createElement('header'); head.className = 'title-menu-head';
    if (config.parent) {
      const backButton = button('chevron-left', '返回', () => render(config.parent), 'title-menu-back');
      head.append(backButton);
    }
    head.append(config.title);
    const rows = document.createElement('div'); rows.className = 'title-menu-items';
    for (const item of config.items()) {
      if (!item) {
        const line = document.createElement('div'); line.className = 'title-menu-separator';
        line.setAttribute('role', 'separator'); rows.append(line); continue;
      }
      const row = document.createElement('button'); row.type = 'button';
      const role = item.radio ? 'menuitemradio' : typeof item.checked === 'boolean' ? 'menuitemcheckbox' : 'menuitem';
      row.setAttribute('role', role);
      if (item.checked !== undefined) row.setAttribute('aria-checked', String(item.checked));
      const label = document.createElement('span'); label.className = 'title-menu-label';
      label.textContent = item.label; row.append(label);
      if (item.view || item.arrow || item.shortcut) {
        const tail = document.createElement('span');
        tail.className = item.shortcut ? 'title-menu-shortcut' : 'title-menu-arrow';
        tail.textContent = item.shortcut || '›';
        if (!item.shortcut) tail.setAttribute('aria-hidden', 'true');
        row.append(tail);
      } else if (item.checked) row.insertAdjacentHTML('beforeend', icon('check'));
      if (item.view) {
        row.dataset.titleSubmenu = item.view; row.setAttribute('aria-haspopup', 'menu');
        row.onclick = () => render(item.view);
      } else {
        row.dataset.titleCommand = item.id;
        row.onclick = async () => {
          close(item.restoreEditor);
          try { await item.run(); } catch (error) { notice(error.message, true); }
        };
      }
      rows.append(row);
    }
    menu.replaceChildren(head, rows);
    if (!menu.matches(':popover-open')) menu.showPopover();
    menuButton.setAttribute('aria-expanded', 'true');
    const anchor = menuButton.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(anchor.right, innerWidth - 8) - menu.offsetWidth) + 'px';
    menu.style.top = bar.getBoundingClientRect().bottom + 2 + 'px';
    menu.scrollTop = 0;
    (rows.querySelector(`[data-title-submenu="${previous}"]`) || rows.querySelector('button')).focus();
  }
  function open(view = 'root') {
    if (blocked()) return;
    rememberEditor(); render(view);
  }
  menu.addEventListener('keydown', event => {
    const buttons = [...menu.querySelectorAll('.title-menu-items > button')], index = buttons.indexOf(document.activeElement);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length;
      buttons[next]?.focus();
    } else if (event.key === 'ArrowRight' && document.activeElement?.dataset.titleSubmenu) {
      event.preventDefault(); render(document.activeElement.dataset.titleSubmenu);
    } else if (event.key === 'ArrowLeft' && views[openedView]?.parent) {
      event.preventDefault(); render(views[openedView].parent);
    } else if (event.key === 'Escape') {
      event.preventDefault(); event.stopPropagation(); close(true);
    } else if (event.key === 'Tab') close();
  });
  document.addEventListener('pointerdown', event => {
    if (openedView && !menu.contains(event.target) && !menubar.contains(event.target)) close();
  }, true);
  document.addEventListener('keydown', event => {
    if ((!event.ctrlKey && !event.altKey) || event.defaultPrevented || event.isComposing || event.shiftKey || event.metaKey || blocked()) return;
    const key = event.key.toLowerCase();
    if (event.ctrlKey && !event.altKey && key === 'k') {
      if (app.classList.contains('editor-mode') ||
          event.target.closest?.('.CodeMirror, .cm-editor, [contenteditable="true"], #workspaceTerminalInput')) return;
      event.preventDefault(); openSearch();
    } else if (event.altKey && !event.ctrlKey) {
      const view = { w: 'commands', e: 'edit', v: 'display' }[key];
      if (view) { event.preventDefault(); open(view); }
    }
  });
  const closeIfOpen = () => { if (openedView) close(); };
  menu.addEventListener('toggle', () => { if (!menu.matches(':popover-open')) closeIfOpen(); });
  window.addEventListener('resize', closeIfOpen);
  window.addEventListener('blur', closeIfOpen);
  const pageObserver = new MutationObserver(() => { if (openedView && blocked()) close(); });
  pageObserver.observe(settingsPageEl, { attributes: true, attributeFilter: ['class'] });
  pageObserver.observe(app, { attributes: true, attributeFilter: ['class', 'inert'] });
  pageObserver.observe(bar, { attributes: true, attributeFilter: ['inert'] });
  new MutationObserver(closeIfOpen).observe(shell, { attributes: true, attributeFilter: ['data-market-open'] });

  function reachable(direction) {
    for (let index = position + direction; index >= 0 && index < history.length; index += direction) {
      if (state.sessions.some(session => session.id === history[index] && !session.archivedAt && taskModes.matches(session, state.settings.taskMode, state.settings.sessionGroups))) return index;
    }
    return -1;
  }
  function sync(id) {
    if (!navigating && history[position] !== id) {
      history.splice(position + 1); history.push(id);
      if (history.length > 100) history.shift();
      position = history.length - 1;
    }
    back.disabled = reachable(-1) < 0; forward.disabled = reachable(1) < 0;
  }
  function navigate(direction) {
    if (blocked()) return;
    const next = reachable(direction); if (next < 0) return;
    close(); returnToSession(); showSessionList();
    position = next; state.activeSessionId = history[position]; navigating = true;
    try { renderActive(); scheduleSave(); } finally { navigating = false; }
  }
  window.titlebarNavigation = { sync };
}
