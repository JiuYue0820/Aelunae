window.workspacePanel = (() => {
  let ready = false, sessionId, project, tab = 'home', directory = '', selected = '', request = 0, listing = 0;
  let browserReady = false, browserFile = '', browserBoundsFrame, reloadTimer, listTimer, previewTimer;
  let browserDownloads = [], downloadPanelOpen = false;
  let fileListDirty = true, fileListLoading = false, chatDocked = false, chatMain, mainPane;
  let restoring = false, sessionGeneration = 0, browserTarget = null;
  let browserRevealPending = false, lastBrowserBounds;
  const browserActivityIds = new Set();
  const openedViews = new Set();
  const views = [['files', 'files', '文件'], ['chat', 'messages-square', '侧边对话'], ['browser', 'globe', '浏览器'], ['terminal', 'terminal', '终端']];
  const launchOrder = ['files', 'browser', 'terminal', 'chat'];
  const workspaceTabs = ['files', 'browser', 'terminal'];
  let terminalOwner = null, terminalStopping = false;
  const commandHistory = new WeakMap();
  let historyOffset = 0, historyDraft = '';
  const terminalLogs = new Map();
  const terminalSegments = new Map();
  const documents = new Map();
  const pendingDrafts = new Map();
  const layout = () => session()?.workspaceLayout || {};
  function capture() {
    const current = session();
    if (!ready || !current || restoring) return;
    const record = docs().get(selected);
    if (record && editor) record.position = { anchor: editor.view.state.selection.main.anchor, head: editor.view.state.selection.main.head, scroll: editor.view.scrollDOM.scrollTop };
    current.workspaceLayout = {
      ...layout(), version: 1, open: $('#workspaceShell').classList.contains('workspace-open'), docked: chatDocked,
      tab, views: [...openedViews], directory, selected, browserTarget,
      bottomOpen: $('#workspaceShell').classList.contains('bottom-open'),
      bottomHeight: Number($('#workspaceShell').style.getPropertyValue('--bottom-height').replace('px', '')) || layout().bottomHeight || 220,
      files: [...docs()].filter(([, value]) => !value.item.draft).map(([path, value]) => ({ path, edit: value.edit, position: value.position })),
      filter: $('#workspaceFileFilter').value, terminalDraft: $('#workspaceTerminalInput').value,
      terminalOutput: terminalLogs.get(sessionId) || '',
      terminalSegments: terminalSegments.get(sessionId) || [],
    };
  }
  function remember() { capture(); if (!restoring) scheduleSave(); }
  let editor, saving = false, pdfCleanup, previewRender = 0;
  const docs = () => { if (!documents.has(sessionId)) documents.set(sessionId, new Map()); return documents.get(sessionId); };
  function rememberDraft(record) {
    const current = session(); if (!current) return;
    current.workspaceDrafts ||= {};
    if (record.dirty) current.workspaceDrafts[record.item.relative] = { text: record.text, item: record.item };
    else delete current.workspaceDrafts[record.item.relative];
    scheduleSave();
  }
  function fileTabs() {
    const host = $('#workspaceFileTabs'); if (!host) return; host.replaceChildren();
    for (const [relative, record] of docs()) {
      const row = document.createElement('div'); row.className = 'work-file-tab'; row.classList.toggle('active', tab === 'files' && relative === selected);
      const choose = document.createElement('button'); choose.className = 'work-file-tab-label'; choose.title = relative; choose.setAttribute('role', 'tab'); choose.setAttribute('aria-selected', String(tab === 'files' && relative === selected));
      const name = basename(relative), extension = name.match(/\.[^.]+$/)?.[0] || '';
      choose.setAttribute('aria-label', name + (record.dirty ? '，未保存' : ''));
      choose.innerHTML = icon(record.item.icon || classifyFile(relative).icon) + `<span class="work-tab-name" translate="no">${escape(extension ? name.slice(0, -extension.length) : name)}</span>${extension ? `<span class="work-tab-extension" translate="no">${escape(extension)}</span>` : ''}${record.dirty ? '<span class="work-tab-dirty" aria-hidden="true">•</span>' : ''}`;
      choose.onclick = () => record.dirty || record.item.draft ? showItem(record.item) : preview(relative);
      const close = button('x', '关闭 ' + basename(relative), () => {
        if (record.dirty) { $('#workspaceCloseFileDialog').dataset.path = relative; $('#workspaceCloseFileName').textContent = basename(relative); $('#workspaceCloseFileDialog').showModal(); return; }
        removeTab(relative);
      });
      row.append(choose, close); host.append(row);
    }
    icons();
    $('#workspaceContent').classList.toggle('has-files', docs().size > 0);
  }
  function removeTab(relative, automatic = false) {
    docs().delete(relative); if (session()?.workspaceDrafts) { delete session().workspaceDrafts[relative]; scheduleSave(); }
    if (selected === relative) { request++; previewRender++; pdfCleanup?.(); pdfCleanup = null; selected = ''; editor?.destroy(); editor = null; const next = automatic ? null : [...docs().values()].at(-1); if (next) showItem(next.item); else { $('#workspacePreview').hidden = true; $('#workspaceFilesView').classList.remove('has-preview'); } }
    fileTabs(); remember();
    if (tab === 'home') refreshStart().catch(showError);
  }
  function newFile() { $('#workspaceNewFileName').value = directory ? directory.replace(/\\/g, '/') + '/' : ''; $('#workspaceNewFileDialog').showModal(); $('#workspaceNewFileName').focus(); }
  async function saveFile() {
    const record = docs().get(selected), id = sessionId;
    if (!record?.dirty || saving || record.item.paging && (!record.item.paging.done || record.item.size > 1000000)) return false;
    saving = true; $('#workspaceFileSave').disabled = true;
    try {
      const text = record.text;
      const item = await api.saveWorkspaceFile(id, selected, { text, revision: record.item.revision });
      record.item = item; record.dirty = record.text !== text;
      if (id === sessionId) { rememberDraft(record); showItem(item); scheduleList(); }
      return true;
    } catch (error) { showError(error); return false; }
    finally { saving = false; if (id === sessionId) $('#workspaceFileSave').disabled = !docs().get(selected)?.dirty; }
  }
  const follow = () => Boolean(layout().follow);
  // Win32 treats both separators alike. On Unix a backslash can be part of a file name.
  const filePathKey = value => api.platform === 'win32' && value ? value.replace(/\\/g, '/') : value;
  const sameFile = (left, right) => Boolean(left && right && filePathKey(left) === filePathKey(right));
  function openTabPath(relative) {
    if (sameFile(selected, relative)) return selected;
    if (api.platform !== 'win32' || docs().has(relative)) return relative;
    for (const path of docs().keys()) if (sameFile(path, relative)) return path;
    return relative;
  }
  const currentFile = relative => sameFile(selected, relative) && docs().has(selected);
  const canStreamFile = relative => follow() && !restoring && tab === 'files' && currentFile(relative) && $('#workspaceShell').classList.contains('workspace-open');
  const showError = error => notice(String(error.message || error).replace(/^Error invoking remote method '[^']+': (?:Error: )?/, ''), true);
  const session = () => state.sessions.find(s => s.id === sessionId);
  function dockChat(value) {
    if (chatDocked === value) return;
    const focus = document.activeElement;
    window.conversationHistory?.beforeRender();
    chatDocked = value;
    $('#workspaceShell').classList.toggle('chat-docked', value);
    $('#workspaceChatHost').hidden = !value;
    $('#workspaceRestoreChat').hidden = !value;
    $('#workspaceHeading').hidden = !value;
    if (value) expandWorkspace(false);
    if (value) {
      $('#workspaceChatHost').append(chatMain);
      mainPane.append($('#workspaceContent'));
    } else {
      mainPane.append(chatMain);
      $('#workspacePanel').append($('#workspaceContent'));
    }
    if (focus?.isConnected && focus !== document.body) focus.focus({ preventScroll: true });
    window.conversationHistory?.refresh();
    bounds(); remember();
  }
  function viewTabs() {
    const host = $('#workspaceViewTabs'); host.replaceChildren();
    for (const [id, glyph, label] of [...openedViews].map(id => views.find(view => view[0] === id))) {
      const row = document.createElement('div'); row.className = 'work-view-tab';
      const choose = document.createElement('button'); choose.dataset.workTab = id; choose.setAttribute('role', 'tab');
      choose.setAttribute('aria-selected', String(tab === id)); choose.setAttribute('aria-controls', id === 'files' ? 'workspaceFilesView' : 'workspace-' + id);
      choose.tabIndex = tab === id ? 0 : -1; choose.innerHTML = icon(glyph) + `<span>${label}</span>`;
      choose.onclick = () => showTab(id);
      choose.onkeydown = event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault(); const ids = [...openedViews], index = ids.indexOf(id);
        const next = event.key === 'Home' ? ids[0] : event.key === 'End' ? ids.at(-1) : ids[(index + (event.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
        showTab(next); host.querySelector(`[data-work-tab="${next}"]`).focus();
      };
      const close = button('x', '关闭' + label, () => { openedViews.delete(id); if (tab === id) showTab([...openedViews].at(-1) || 'home'); else viewTabs(); });
      row.append(choose, close); host.append(row);
    }
    if (tab === 'home' || tab === 'summary') {
      const home = tab === 'home';
      const row = document.createElement('div'); row.className = 'work-view-tab work-current-page';
      const title = document.createElement('button');
      title.setAttribute('role', 'tab'); title.setAttribute('aria-selected', 'true');
      title.setAttribute('aria-controls', home ? 'workspace-home' : 'workspaceSummaryHost');
      title.innerHTML = icon(home ? 'compass' : 'list-detail') + '<span>' + (home ? '起始页' : '面板') + '</span>';
      title.onclick = () => $(home ? '#workspaceSearch' : '#summaryView').focus();
      const close = button('x', home ? '关闭起始页' : '关闭面板', () => {
        const previous = [...openedViews].at(-1);
        if (previous || !home) showTab(previous || 'home');
        else { open(false); $('#workspaceToggle').focus(); }
      });
      row.append(title, close); host.append(row);
    }
    const add = button('plus', '打开工作区入口', () => {
      showTab('home');
      $('#workspaceSearch').focus();
    });
    add.id = 'workspaceAddView'; add.hidden = tab === 'home'; host.append(add);
    $('#workspaceContent').classList.add('has-view-tabs');
    icons(); remember();
    revealCurrentTab();
  }
  function revealCurrentTab() {
    const bar = $('.work-topbar');
    if (!bar?.clientWidth) return;
    const current = bar.querySelector('[aria-selected=true]');
    if (current) current.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function open(value = true, save = true) {
    if (!value) { expandWorkspace(false); clearSearch(); dockChat(false); setDownloadsOpen(false); }
    const shell = $('#workspaceShell'), panel = $('#workspacePanel');
    const changed = shell.classList.contains('workspace-open') !== value;
    shell.classList.toggle('workspace-open', value);
    $('#workspaceToggle').setAttribute('aria-expanded', String(value));
    $('#workspaceToggle').title = value ? '收起右侧工作区' : '展开右侧工作区';
    panel.inert = !value;
    if (changed) window.motionBudget?.reveal(panel, value && save && tab !== 'browser');
    if (save) remember();
    if (value) {
      refreshFileList();
      if (tab === 'home') refreshStart().catch(showError);
      if (tab === 'summary') window.chatSummary?.refresh();
    }
    width(); bounds(); terminalControls();
  }
  function width(value = layout().width || 520) {
    const available = $('#workspaceShell').clientWidth - ($('#drawer').classList.contains('open') ? $('#drawer').clientWidth + 8 : 0);
    const size = Math.round(Math.max(260, Math.min(Number(value) || 520, available - 320, innerWidth * .55)));
    $('#workspaceShell').style.setProperty('--workspace-width', size + 'px');
    $('#workspaceResizer').setAttribute('aria-valuenow', size); bounds(); return size;
  }
  function showTab(next, reveal = true) {
    if (next === 'terminal' && terminalPosition() === 'bottom') { bottom(true); focusTerminal(); return; }
    if (next === 'browser' && !browserReady && browserTarget && !restoring) { navigate({ action: 'restore', ...browserTarget }, reveal); return; }
    if (next !== 'home') clearSearch();
    if (next === 'home' || next === 'summary') dockChat(false);
    if (next === 'chat') { dockChat(true); next = tab === 'home' || tab === 'summary' ? 'files' : tab; }
    if (next !== tab) { request++; clearTimeout(previewTimer); }
    if (next !== 'browser') setDownloadsOpen(false);
    tab = next;
    if (tab === 'browser') window.motionBudget?.reveal($('#workspacePanel'), false);
    $('#workspaceContent').dataset.activeView = next;
    if (workspaceTabs.includes(next)) openedViews.add(next);
    $('#summaryToggle').setAttribute('aria-expanded', String(next === 'summary'));
    document.querySelectorAll('[data-work-view]').forEach(el => { el.hidden = el.dataset.workView !== next; });
    fileTabs(); viewTabs(); terminalControls();
    if (reveal) open(); else refreshFileList();
    if (reveal && next === 'terminal') focusTerminal();
    bounds();
  }
  function revealBrowser() {
    if (restoring) { browserRevealPending = true; return; }
    browserRevealPending = false;
    browserReady = true;
    dockChat(false);
    showTab('browser');
  }
  let frameRequest;
  function clearBrowserFrame() {
    if (!frameRequest) return;
    frameRequest = null;
    $('#workspaceBrowserStage img')?.remove();
  }
  async function coverBrowser(stage, id) {
    const request = { ready: false };
    frameRequest = request;
    try {
      const frame = await api.workspaceBrowserBounds({ sessionId: id, overlayFrame: true });
      if (!frame || request !== frameRequest) return;
      const image = new Image();
      image.alt = '';
      image.draggable = false;
      image.src = frame;
      await image.decode();
      if (request === frameRequest && sessionId === id) stage.replaceChildren(image);
    } catch {
      // A page may close during capture. The menu must remain usable.
    } finally {
      if (request === frameRequest) { request.ready = true; bounds(); }
    }
  }
  function bounds() {
    if (!ready || browserBoundsFrame) return;
    if (!browserReady && !browserActivityIds.size && lastBrowserBounds?.sessionId === sessionId && lastBrowserBounds?.visible === false) return;
    browserBoundsFrame = requestAnimationFrame(() => {
      browserBoundsFrame = null;
      const stage = $('#workspaceBrowserStage'), r = stage.getBoundingClientRect();
      const activeView = browserReady && tab === 'browser' && $('#workspaceShell').classList.contains('workspace-open') && !document.hidden;
      const overlaps = el => { const b = el.getBoundingClientRect(); return !el.hidden && b.width > 0 && b.height > 0 && getComputedStyle(el).visibility !== 'hidden' && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top; };
      const showing = activeView && r.width > 0 && r.height > 0 && getComputedStyle(stage).visibility !== 'hidden'
        && !$('#settings').classList.contains('open');
      const covered = showing && (document.querySelector('dialog[open]') ||
        [...document.querySelectorAll(':popover-open,.popover,.approval-menu,.context-popover,.ui-menu,#workspaceMatches')].some(overlaps));
      if (!covered) clearBrowserFrame();
      else if (!frameRequest && lastBrowserBounds?.visible && lastBrowserBounds.sessionId === sessionId) {
        void coverBrowser(stage, sessionId);
      }
      // Keep the native view visible until its replacement is decoded. Recheck
      // coverage each frame so a quick dismissal cannot hide the page later.
      if (frameRequest && !frameRequest.ready) return;
      const visible = showing && !covered;
      const activityIds = !restoring && !browserRevealPending ? [...browserActivityIds] : [];
      const geometry = { sessionId, x: r.x, y: r.y, width: r.width, height: r.height, visible, scale: window.devicePixelRatio };
      if (!activityIds.length && lastBrowserBounds && Object.keys(geometry).every(key => geometry[key] === lastBrowserBounds[key])) return;
      lastBrowserBounds = geometry;
      for (const id of activityIds) browserActivityIds.delete(id);
      // Layout lands before this frame; no CSS transition changes the stage's
      // geometry. The main process sets these bounds before acknowledging input.
      api.workspaceBrowserBounds({ ...geometry, activityIds }).catch(() => {
        if (lastBrowserBounds === geometry) lastBrowserBounds = undefined;
      });
    });
  }
  async function sync() {
    if (!ready || !active()) return;
    const next = active();
    if (sessionId === next.id && project === next.project) return;
    capture(); restoring = true; clearBrowserFrame(); clearSearch(); expandWorkspace(false);
    if (browserActivityIds.size) api.workspaceBrowserBounds({ sessionId, activityIds: [...browserActivityIds], ignored: true }).catch(() => {});
    browserActivityIds.clear(); browserRevealPending = false;
    const generation = ++sessionGeneration;
    sessionId = next.id; project = next.project;
    if (!next.workspaceLayout && next.messages?.length) next.workspaceLayout = { open: Boolean(state.settings.workspaceOpen), width: state.settings.workspaceWidth || 520, follow: Boolean(state.settings.workspaceFollow) };
    const saved = structuredClone(next.workspaceLayout || {});
    const terminalOpen = saved.bottomOpen || saved.tab === 'terminal' || saved.views?.includes('terminal');
    mountTerminal();
    if (terminalPosition() === 'bottom') {
      if (saved.tab === 'terminal') saved.tab = saved.files?.length ? 'files' : 'home';
      saved.views = saved.views?.filter(view => view !== 'terminal');
    } else if (terminalOpen) {
      saved.views = [...new Set([...(saved.views || []), 'terminal'])];
      if (saved.bottomOpen) saved.tab = 'terminal';
    }
    bottom(Boolean(terminalOpen && terminalPosition() === 'bottom'), false); bottomHeight(saved.bottomHeight);
    fileSplit(saved.fileSplit);
    directory = saved.directory || ''; selected = ''; browserReady = false; browserFile = ''; browserTarget = saved.browserTarget || null; browserDownloads = []; downloadPanelOpen = false; request++; listing++;
    clearTimeout(listTimer); listTimer = null; clearTimeout(previewTimer); clearTimeout(reloadTimer);
    fileListDirty = true; fileListLoading = false;
    $('#workspaceFiles').replaceChildren(); $('#workspaceDirectory').replaceChildren();
    editor?.destroy(); editor = null; previewRender++; pdfCleanup?.(); pdfCleanup = null;
    for (const [path, draft] of Object.entries(next.workspaceDrafts || {})) if (!docs().has(path)) docs().set(path, { ...draft, dirty: true, edit: true });
    openedViews.clear();
    for (const view of saved.views || []) if (workspaceTabs.includes(view)) openedViews.add(view);
    dockChat(false);
    showTab(saved.tab === 'summary' || workspaceTabs.includes(saved.tab) ? saved.tab : 'home', false);
    open(Boolean(saved.open), false); dockChat(Boolean(saved.open && saved.docked && workspaceTabs.includes(saved.tab)));
    $('#workspaceFollow').setAttribute('aria-pressed', String(follow())); $('#workspaceFollow').classList.remove('is-starting');
    $('#workspaceFileFilter').value = saved.filter || '';
    fileTabs();
    $('#workspaceFilesView').classList.remove('has-preview'); $('#workspacePreview').hidden = true;
    $('#workspaceBrowserUrl').value = ''; $('#workspaceBrowserStatus').textContent = '输入网址'; renderDownloads();
    if (!terminalSegments.has(sessionId)) {
      const segments = window.terminalFormat.normalize(saved.terminalSegments?.length ? saved.terminalSegments : saved.terminalOutput || '');
      terminalSegments.set(sessionId, segments);
      terminalLogs.set(sessionId, segments.map(item => item.text).join(''));
    }
    $('#workspaceTerminalOutput').innerHTML = window.terminalFormat.render(terminalSegments.get(sessionId));
    $('#workspaceTerminalInput').value = saved.terminalDraft || '';
    const location = $('#workspaceTerminalProject');
    location.textContent = basename(project) || i18n.translate('会话文件');
    location.title = project || location.textContent;
    historyOffset = 0; historyDraft = '';
    syncTerminalState();
    const output = $('#workspaceTerminalOutput');
    output.scrollTop = output.scrollHeight;
    bounds();
    const id = sessionId;
    try {
      await persist(); if (generation !== sessionGeneration) return;
      await api.watchWorkspace(id); if (generation !== sessionGeneration) return;
      const paths = saved.files || [];
      const restored = await Promise.all(paths.map(async entry => {
        const cached = documents.get(id)?.get(entry.path);
        if (cached?.dirty) return [entry.path, cached];
        try { const item = await api.readProjectFile(id, entry.path); return [entry.path, { item, text: item.text || '', dirty: false, edit: entry.edit, position: entry.position }]; }
        catch { return null; }
      }));
      if (generation !== sessionGeneration) return;
      const dirty = [...docs()].filter(([, value]) => value.dirty);
      documents.set(id, new Map([...restored.filter(Boolean), ...dirty]));
      const record = docs().get(saved.selected);
      if (record) showItem(record.item, session(), undefined, { reveal: false });
      showTab(saved.tab === 'summary' || workspaceTabs.includes(saved.tab) ? saved.tab : 'home', false);
      open(Boolean(saved.open), false); dockChat(Boolean(saved.open && saved.docked && workspaceTabs.includes(saved.tab))); fileTabs();
      if (fileListVisible()) await list();
      if (generation !== sessionGeneration) return;
      if (saved.tab === 'browser' && saved.open && browserTarget && !browserRevealPending) await navigate({ action: 'restore', ...browserTarget }, false);
    } catch (error) { if (generation === sessionGeneration) showError(error); }
    finally { if (generation === sessionGeneration) { restoring = false; if (browserRevealPending) revealBrowser(); refreshFileList(); remember(); } }
  }
  async function list(relative = directory) {
    clearTimeout(listTimer); listTimer = null; fileListDirty = false; fileListLoading = true;
    const navigated = directory !== relative;
    directory = relative; const current = ++listing, id = sessionId;
    if (navigated) remember();
    // Breadcrumb: one segment per path part, each jumps back to that folder.
    // The root segment is the project name; the last one is the current spot.
    const root = basename(session()?.project) || '会话文件';
    const directoryLabel = $('#workspaceDirectory');
    directoryLabel.classList.add('work-breadcrumb');
    const parts = String(relative || '').split('/').filter(Boolean);
    directoryLabel.title = relative || session()?.project || '会话文件';
    directoryLabel.textContent = '';
    const segment = (text, path, last) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'work-crumb' + (last ? ' current' : '');
      button.textContent = text; button.title = path || root;
      button.disabled = Boolean(last);
      if (!last) button.onclick = () => list(path);
      return button;
    };
    directoryLabel.append(segment(root, ''));
    parts.forEach((part, index) => {
      const chevron = document.createElement('span');
      chevron.className = 'work-crumb-sep'; chevron.setAttribute('aria-hidden', 'true');
      chevron.innerHTML = icon('chevron-right');
      directoryLabel.append(chevron, segment(part, parts.slice(0, index + 1).join('/'), index === parts.length - 1));
    });
    icons();
    $('#workspaceUp').disabled = !relative;
    try {
      const entries = await api.listDirectory(id, relative);
      if (current !== listing || id !== sessionId) return;
      const host = $('#workspaceFiles'), scroll = host.scrollTop; host.replaceChildren();
      for (const entry of entries) {
        if ($('#workspaceFileFilter').value && !entry.name.toLowerCase().includes($('#workspaceFileFilter').value.toLowerCase())) continue;
        const row = document.createElement('button'); row.className = 'work-file'; row.dataset.path = entry.relative;
        if (!entry.directory && !entry.link) row.dataset.quickAskFile = entry.relative;
        row.setAttribute('aria-current', String(sameFile(entry.relative, selected))); row.title = entry.name;
        row.innerHTML = icon(entry.icon) + `<span translate="no">${escape(entry.name)}</span><small>${entry.directory ? '' : fileSize(entry.size)}</small>`;
        row.onclick = () => entry.directory ? list(entry.relative) : preview(entry.relative);
        host.append(row);
      }
      if (!entries.length) { const empty = document.createElement('p'); empty.className = 'directory-empty'; empty.textContent = '空目录'; host.append(empty); }
      icons(); host.scrollTop = scroll;
    } catch (error) { if (current === listing) { $('#workspaceFiles').textContent = error.message; if (relative) directory = ''; } }
    finally {
      if (current === listing) {
        fileListLoading = false;
        if (fileListDirty) scheduleList();
      }
    }
  }
  function fileListVisible() { return tab === 'files' && $('#workspaceShell').classList.contains('workspace-open'); }
  function canRefreshFileList() { return sessionId && !restoring && fileListDirty && !fileListLoading && fileListVisible(); }
  function refreshFileList() { if (canRefreshFileList()) void list(); }
  function scheduleList() {
    fileListDirty = true;
    if (tab === 'home' && !startRefresh) startRefresh = setTimeout(() => refreshStart().catch(showError), 350);
    if (!listTimer && canRefreshFileList()) listTimer = setTimeout(() => { listTimer = null; refreshFileList(); }, 140);
  }
  function showItem(item, source = session(), location, options = {}) {
    if (!ready) return false;
    if (source?.id !== sessionId) { notice('请先切换到文件所属会话'); return true; }
    const previous = docs().get(selected);
    if (previous && editor) previous.position = { anchor: editor.view.state.selection.main.anchor, head: editor.view.state.selection.main.head, scroll: editor.view.scrollDOM.scrollTop };
    const relative = openTabPath(item.relative);
    if (relative !== item.relative) item = { ...item, relative };
    const saved = docs().get(relative);
    if (saved?.dirty && item.draft) return true;
    if (item.draft && saved?.item.draft && selected === item.relative && editor && tab === 'files') {
      saved.item = item; saved.text = item.text;
      const view = editor.view, old = view.state.doc.toString(), stick = view.scrollDOM.scrollHeight - view.scrollDOM.scrollTop - view.scrollDOM.clientHeight < 60;
      if (old !== item.text) view.dispatch({ changes: { from: 0, to: old.length, insert: item.text } });
      if (stick) view.scrollDOM.scrollTop = view.scrollDOM.scrollHeight;
      $('#workspaceFileStatus').textContent = item.complete ? '等待审批 · 尚未写入' : '生成中 · 尚未写入';
      return true;
    }
    if (saved?.dirty && saved.item.revision !== item.revision) saved.conflict = true;
    const record = saved?.dirty ? saved : { item, text: item.text?.replace(/\r\n/g, '\n') || '', dirty: false, edit: item.paging ? true : saved?.edit ?? item.kind !== 'markdown', position: saved?.position };
    if (location?.line && item.editable) record.edit = true;
    docs().set(item.relative, record); item = record.item;
    selected = item.relative; showTab('files', options.reveal !== false);
    $('#workspaceFilesView').classList.add('has-preview'); $('#workspacePreview').hidden = false;
    $('#workspacePreview').dataset.quickAskFile = item.missing || item.draft ? '' : item.relative;
    $('#workspaceFileName').textContent = item.name; $('#workspaceFileName').title = item.relative;
    $('#workspaceFileStatus').textContent = record.conflict ? '磁盘已变化 · 草稿保留' : record.dirty ? '未保存' : item.draft ? (item.complete ? '等待审批 · 尚未写入' : '生成中 · 尚未写入') : item.truncated ? '部分预览' : '';
    $('#workspaceFileSave').disabled = !record.dirty || saving;
    $('#workspaceFileEdit').hidden = !item.editable || item.draft || Boolean(item.paging);
    $('#workspaceFileEdit').setAttribute('aria-pressed', String(record.edit));
    $('#workspaceFileOpen').disabled = Boolean(item.draft);
    $('#workspaceOpenOptions').disabled = Boolean(item.draft);
    $('#workspaceFileExport').disabled = Boolean(item.draft);
    $('#workspaceFileBrowser').hidden = item.draft || !/\.(html?|pdf)$/i.test(item.name);
    const body = $('#workspacePreviewContent'), scroll = body.scrollTop, stick = body.scrollHeight - body.scrollTop - body.clientHeight < 50;
    body.setAttribute('translate', 'no');
    editor?.destroy(); editor = null; pdfCleanup?.(); pdfCleanup = null; const serial = ++previewRender;
    body.querySelectorAll('video,audio').forEach(el => el.pause()); body.replaceChildren(); body.classList.toggle('is-editor', Boolean(item.editable && record.edit));
    if (item.pdf) {
      import('./pdf-preview.js').then(async module => {
        if (serial !== previewRender) return;
        const cleanup = await module.renderPdf(body, item.pdf, () => serial === previewRender);
        if (serial === previewRender) pdfCleanup = cleanup; else cleanup();
      }).catch(error => { if (serial === previewRender) body.textContent = 'PDF：' + error.message; });
    } else if (item.html != null) {
      const article = document.createElement('article'); article.className = 'work-document';
      article.innerHTML = DOMPurify.sanitize(item.html, { FORBID_TAGS: ['iframe', 'style', 'form'], FORBID_ATTR: ['style'] }); body.append(article);
    } else if (item.data) {
      const kind = item.mime?.split('/')[0], media = document.createElement(['audio', 'video'].includes(kind) ? kind : 'img'); media.src = item.data;
      if (media.tagName === 'IMG') media.alt = item.name; else media.controls = true;
      body.append(media);
    } else if (item.editable && record.edit) {
      const editingSession = sessionId;
      editor = window.createWorkspaceEditor({ parent: body, path: item.relative, text: record.text, readOnly: Boolean(item.draft || item.paging && (!item.paging.done || item.size > 1000000)), onSave: saveFile, onChange: text => {
        if (item.draft || record.loadingAppend) return;
        if (editingSession !== sessionId) return;
        record.text = text; record.dirty = text !== (record.item.text || '').replace(/\r\n/g, '\n');
        rememberDraft(record); $('#workspaceFileSave').disabled = !record.dirty; $('#workspaceFileStatus').textContent = record.dirty ? '未保存' : ''; fileTabs();
      } });
      if (item.paging) {
        const pagedEditor = editor;
        const status = () => { $('#workspaceFileStatus').textContent = item.paging.done ? (item.size > 1000000 ? '大文件 · 只读' : '') : `已加载 ${Math.round(item.paging.next / item.paging.total * 100)}% · 下滑继续`; };
        status(); let fetching = false, failed = false;
        const loadMore = async () => {
          const scroll = pagedEditor.view.scrollDOM;
          if (fetching || failed || item.paging.done || editor !== pagedEditor || editingSession !== sessionId || scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight > 600) return;
          fetching = true;
          try {
            const chunk = await api.readFileChunk(editingSession, item.relative, item.paging.next, item.paging.version);
            if (editor !== pagedEditor || editingSession !== sessionId) return;
            const addition = chunk.text.replace(/\r\n/g, '\n'); record.loadingAppend = true;
            try { pagedEditor.view.dispatch({ changes: { from: pagedEditor.view.state.doc.length, insert: addition } }); } finally { record.loadingAppend = false; }
            record.text += addition; item.text = record.text; item.paging = chunk.paging;
            if (chunk.revision) item.revision = chunk.revision;
            if (chunk.paging.done && item.size <= 1000000) pagedEditor.setReadOnly(false);
            status();
          } catch (error) { failed = true; if (editor === pagedEditor) $('#workspaceFileStatus').textContent = error.message; }
          finally { fetching = false; if (!failed && !item.paging.done && editor === pagedEditor) requestAnimationFrame(loadMore); }
        };
        pagedEditor.view.scrollDOM.addEventListener('scroll', loadMore, { passive: true });
        requestAnimationFrame(loadMore);
      }
      if (record.position && !location?.line) {
        editor.view.dispatch({ selection: { anchor: Math.min(record.text.length, record.position.anchor || 0), head: Math.min(record.text.length, record.position.head || 0) } });
        const currentEditor = editor;
        requestAnimationFrame(() => { if (editor === currentEditor) editor.view.scrollDOM.scrollTop = record.position.scroll || 0; });
      }
    } else if (item.text != null) {
      const text = document.createElement(item.kind === 'markdown' && !item.draft ? 'div' : 'pre'); text.setAttribute('translate', 'no');
      if (text.tagName === 'DIV') { text.className = 'markdown-body'; text.innerHTML = messageMarkdown.render(record.dirty ? record.text : item.text); }
      else text.textContent = record.dirty ? record.text : item.text;
      body.append(text);
    } else { const status = document.createElement('p'); status.className = 'subtle file-preview-fallback'; status.textContent = item.previewStatus || (item.kind === 'pdf' ? 'PDF' : '此格式请使用默认程序打开'); body.append(status); }
    body.querySelectorAll('a').forEach(link => link.onclick = event => {
      event.preventDefault();
      if (link.dataset.fileReference) openMessageFileReference(link.dataset.fileReference, source).catch(showError);
      else navigate({ action: 'open', url: link.href });
    });
    body.querySelectorAll('[data-copy-code]').forEach(el => el.onclick = () => api.copyText(el.closest('.markdown-code').querySelector('code').textContent).catch(showError));
    body.scrollTop = item.draft && stick ? body.scrollHeight : scroll;
    document.querySelectorAll('.work-file').forEach(row => row.setAttribute('aria-current', String(row.dataset.path === selected)));
    if (editor && location?.line) {
      const view = editor.view, line = view.state.doc.line(Math.min(view.state.doc.lines, location.line));
      const anchor = Math.min(line.to, line.from + Math.max(0, (location.column || 1) - 1));
      view.dispatch({ selection: { anchor }, scrollIntoView: true });
      view.focus();
    }
    fileTabs(); icons(); remember(); return true;
  }
  async function preview(relative, automatic = false) {
    relative = openTabPath(relative);
    if (automatic && !currentFile(relative)) return;
    const current = ++request, id = sessionId;
    try {
      const item = await api.readProjectFile(id, relative);
      if (current !== request || id !== sessionId || automatic && !currentFile(relative)) return;
      const unsaved = docs().get(relative);
      if (automatic && unsaved?.dirty) { if (unsaved.item.revision !== item.revision) { unsaved.conflict = true; if (relative === selected) $('#workspaceFileStatus').textContent = '磁盘已变化 · 草稿保留'; } return; }
      if (automatic && tab !== 'files') { const record = docs().get(relative); if (record && !record.dirty) record.item = item; return; }
      if (item.kind === 'folder') { await list(relative); return; }
      if (automatic && selected && docs().get(selected)?.dirty && relative !== selected) { $('#workspaceFileStatus').textContent = '新文件已更新 · 编辑草稿保留'; return; }
      showItem(item, session(), undefined, { reveal: !automatic });
    } catch (error) { if (!automatic && current === request) showError(error); }
  }
  async function navigate(args, reveal = true) {
    if (args.path && /\.pdf$/i.test(args.path)) return preview(args.path);
    const id = sessionId;
    browserReady = true; showTab('browser', reveal); $('#workspaceBrowserStatus').textContent = '正在加载…';
    try {
      const pending = api.workspaceBrowser(id, args);
      bounds(); await pending;
      if (id !== sessionId) return;
      if (args.action === 'open') { browserFile = args.path || ''; browserTarget = args.path ? { path: args.path } : { url: args.url }; remember(); }
      $('#workspaceBrowserStatus').textContent = ''; bounds();
    } catch (error) { if (id === sessionId) { $('#workspaceBrowserStatus').textContent = error.message; showError(error); } }
  }
  // Only the visible log is trimmed; model history remains complete.
  // Stream metadata survives session changes and reloads.
  function appendTerminal(text, id = sessionId, stream = 'stdout') {
    const owner = state.sessions.find(item => item.id === id);
    const saved = owner?.workspaceLayout;
    const previous = terminalSegments.get(id) || terminalLogs.get(id) || (saved?.terminalSegments?.length ? saved.terminalSegments : saved?.terminalOutput) || '';
    const segments = window.terminalFormat.append(previous, text, stream);
    const value = segments.map(item => item.text).join('');
    terminalSegments.set(id, segments); terminalLogs.set(id, value);
    if (owner) { owner.workspaceLayout ||= {}; Object.assign(owner.workspaceLayout, { terminalOutput: value, terminalSegments: segments }); scheduleSave(); }
    if (id !== sessionId) return;
    const out = $('#workspaceTerminalOutput'), stick = out.scrollHeight - out.scrollTop - out.clientHeight < 40;
    out.innerHTML = window.terminalFormat.render(segments); if (stick) out.scrollTop = out.scrollHeight;
  }
  function focusTerminal() {
    if (!restoring) $('#workspaceTerminalInput').focus({ preventScroll: true });
  }
  function syncTerminalState() {
    const running = terminalOwner !== null && terminalOwner === sessionId;
    $('#workspace-terminal').classList.toggle('is-running', running);
    $('#workspaceTerminalRun').disabled = terminalOwner !== null;
    $('#workspaceTerminalRun').hidden = running;
    $('#workspaceTerminalStop').hidden = !running;
    $('#workspaceTerminalStop').disabled = terminalStopping;
  }
  function terminalKeydown(event) {
    if (event.isComposing || event.shiftKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) $('#workspaceTerminalForm').requestSubmit();
      return;
    }
    if (event.ctrlKey || event.altKey || event.metaKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const input = event.currentTarget;
    if (input.selectionStart !== input.selectionEnd) return;
    const up = event.key === 'ArrowUp';
    if (input.value.includes('\n') && input.selectionStart !== (up ? 0 : input.value.length)) return;
    const history = commandHistory.get(session());
    if (!history?.length || (!up && !historyOffset)) return;
    event.preventDefault();
    if (!historyOffset) historyDraft = input.value;
    historyOffset = Math.min(history.length, historyOffset + (up ? 1 : -1));
    input.value = historyOffset ? history.at(-historyOffset) : historyDraft;
    input.setSelectionRange(input.value.length, input.value.length);
    remember();
  }
  async function terminalSubmit(event) {
    event.preventDefault();
    const input = $('#workspaceTerminalInput'), command = input.value.trim();
    if (!command || terminalOwner !== null || !session()) return;
    const id = sessionId, history = commandHistory.get(session()) || [];
    if (history.at(-1) !== command) history.push(command);
    if (history.length > 100) history.shift();
    commandHistory.set(session(), history);
    historyOffset = 0; historyDraft = '';
    terminalOwner = id; syncTerminalState();
    input.value = ''; remember(); focusTerminal();
    appendTerminal('> ' + command + '\n', id);
    const output = $('#workspaceTerminalOutput');
    output.scrollTop = output.scrollHeight;
    try {
      const result = await api.runWorkspaceTerminal(id, command);
      const newline = terminalLogs.get(id)?.endsWith('\n') ? '' : '\n';
      appendTerminal(newline + '[' + (result.timedOut ? '超时' : '退出码 ' + result.exitCode) + ']\n', id);
    } catch (error) {
      if (terminalStopping) appendTerminal('\n[' + i18n.translate('已停止') + ']\n', id);
      else appendTerminal('\n' + error.message + '\n', id, 'stderr');
    } finally {
      terminalOwner = null; terminalStopping = false; syncTerminalState();
    }
  }
  function bottom(value, save = true) {
    $('#workspaceShell').classList.toggle('bottom-open', value);
    $('#workspaceBottom').hidden = !value; $('#workspaceBottomResizer').hidden = !value;
    terminalControls();
    if (value) bottomHeight();
    if (save) remember(); bounds();
  }
  const terminalPosition = () => state.settings.workspaceTerminalPosition === 'workspace' ? 'workspace' : 'bottom';
  function terminalVisible() {
    return terminalPosition() === 'bottom' ? $('#workspaceShell').classList.contains('bottom-open') : tab === 'terminal' && $('#workspaceShell').classList.contains('workspace-open');
  }
  function terminalControls() {
    const toggle = $('#workspaceBottomToggle'); if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(terminalVisible()));
    toggle.setAttribute('aria-controls', terminalPosition() === 'bottom' ? 'workspaceBottom' : 'workspace-terminal');
    $('#workspaceTerminalHeight').hidden = terminalPosition() !== 'bottom';
    const position = $('#workspaceTerminalPosition'), label = terminalPosition() === 'bottom' ? '移到工作区' : '移到底部';
    position.title = label; position.setAttribute('aria-label', label);
    position.innerHTML = icon(terminalPosition() === 'bottom' ? 'panel-right' : 'panel-bottom'); icons();
  }
  function mountTerminal() {
    const terminal = $('#workspace-terminal');
    if (terminalPosition() === 'bottom') { terminal.removeAttribute('data-work-view'); terminal.hidden = false; $('#workspaceBottom').append(terminal); }
    else { terminal.dataset.workView = 'terminal'; $('#workspaceContent .work-body').append(terminal); terminal.hidden = tab !== 'terminal'; }
  }
  function closeTerminal() {
    if (terminalPosition() === 'bottom') bottom(false);
    else { openedViews.delete('terminal'); showTab([...openedViews].at(-1) || 'home', false); remember(); }
  }
  function toggleTerminal() { if (terminalVisible()) closeTerminal(); else showTab('terminal'); }
  function moveTerminal() {
    const next = terminalPosition() === 'bottom' ? 'workspace' : 'bottom';
    bottom(false, false); openedViews.delete('terminal');
    state.settings.workspaceTerminalPosition = next; mountTerminal();
    if (next === 'bottom' && tab === 'terminal') showTab([...openedViews].at(-1) || 'home', false);
    showTab('terminal'); terminalControls(); remember();
  }
  function bottomHeight(value = layout().bottomHeight || 220) {
    const height = Math.round(Math.max(120, Math.min(Number(value) || 220, $('#workspaceShell').clientHeight * .48)));
    $('#workspaceShell').style.setProperty('--bottom-height', height + 'px');
    $('#workspaceBottomResizer').setAttribute('aria-valuenow', height); return height;
  }
  function formatDownloadSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB']; let value = bytes / 1024, index = 0;
    while (value >= 1024 && index < units.length - 1) { value /= 1024; index++; }
    return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[index]}`;
  }
  function setDownloadsOpen(open) {
    if (downloadPanelOpen === open) return;
    downloadPanelOpen = open;
    renderDownloads();
    if (open) void refreshDownloads();
  }
  function renderDownloads() {
    const host = $('#workspaceDownloadList'), badge = $('#workspaceDownloadBadge'), panel = $('#workspaceDownloadPanel');
    if (!host || !badge || !panel) return;
    const activeDownloads = browserDownloads.filter(item => item.state === 'progressing');
    const active = activeDownloads.length;
    const toggle = $('#workspaceDownloadToggle');
    toggle?.classList.toggle('is-downloading', active > 0);
    if (toggle) {
      const knownProgress = activeDownloads.filter(item => item.progress != null);
      const progress = knownProgress.length
        ? Math.round(knownProgress.reduce((sum, item) => sum + item.progress, 0) / knownProgress.length * 100)
        : 0;
      toggle.style.setProperty('--download-progress', `${progress}%`);
      toggle.classList.toggle('is-indeterminate', active > 0 && knownProgress.length !== active);
    }
    badge.textContent = active > 1 ? String(active) : '';
    badge.hidden = active < 2;
    panel.hidden = !downloadPanelOpen;
    toggle?.setAttribute('aria-expanded', String(downloadPanelOpen));
    host.replaceChildren();
    if (!browserDownloads.length) {
      const empty = document.createElement('p'); empty.className = 'work-download-empty'; empty.textContent = '暂无下载'; host.append(empty); return;
    }
    for (const item of [...browserDownloads].reverse()) {
      const row = document.createElement('article'); row.className = 'work-download-item';
      const heading = document.createElement('div'); heading.className = 'work-download-heading';
      const name = document.createElement('span'); name.className = 'work-download-name'; name.textContent = item.filename || '下载文件'; name.title = item.filename || '';
      const state = document.createElement('small');
      state.textContent = item.state === 'progressing' ? (item.progress == null ? formatDownloadSize(item.receivedBytes) : `${Math.round(item.progress * 100)}%`)
        : item.state === 'completed' ? '已完成' : item.state === 'cancelled' ? '已取消' : item.error || '下载失败';
      heading.append(name, state); row.append(heading);
      if (item.state === 'progressing') {
        const track = document.createElement('div'); track.className = 'work-download-track';
        const fill = document.createElement('span'); fill.className = 'work-download-fill';
        fill.style.width = item.progress == null ? '28%' : `${Math.round(item.progress * 100)}%`;
        if (item.progress == null) fill.classList.add('is-indeterminate');
        track.append(fill); row.append(track);
        const bytes = document.createElement('small'); bytes.className = 'work-download-bytes';
        bytes.textContent = `${formatDownloadSize(item.receivedBytes)}${item.totalBytes ? ` / ${formatDownloadSize(item.totalBytes)}` : ''}`; row.append(bytes);
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'work-download-action'; cancel.textContent = '取消';
        cancel.onclick = () => api.workspaceBrowser(sessionId, { action: 'cancel-download', downloadId: item.id }).catch(showError); row.append(cancel);
      } else if (item.state === 'completed' && item.savePath) {
        const reveal = document.createElement('button'); reveal.type = 'button'; reveal.className = 'work-download-action'; reveal.textContent = '在文件夹中显示';
        reveal.onclick = () => api.workspaceBrowser(sessionId, { action: 'reveal-download', downloadId: item.id }).catch(showError); row.append(reveal);
      }
      host.append(row);
    }
  }
  async function refreshDownloads() {
    const id = sessionId;
    try { const result = await api.workspaceBrowser(id, { action: 'downloads' }); if (id === sessionId) { browserDownloads = result.downloads || []; renderDownloads(); } }
    catch (error) { if (id === sessionId) showError(error); }
  }
  function onEvent(original) {
    const nested = original.type === 'subagent_event' ? original.event : original;
    if (ready && nested.type === 'terminal_output') {
      appendTerminal(nested.text, original.sessionId, nested.stream);
      return;
    }
    if (original.type === 'file_drafts_clear') {
      for (const [key, draft] of pendingDrafts) if (draft.sessionId === original.sessionId) settleDraft(key, false);
    }
    if (ready && nested.type === 'file_changed') refreshSessionFiles(original.sessionId);
    if (!ready || original.sessionId !== sessionId) {
      if (nested.type === 'browser_activity' && nested.activityId) api.workspaceBrowserBounds({ sessionId: original.sessionId, activityIds: [nested.activityId], ignored: true }).catch(() => {});
      return;
    }
    const event = original.type === 'subagent_event' ? { ...original.event, sessionId: original.sessionId } : original;
    if (event.type === 'tool_start' && event.name === 'terminal') appendTerminal('> ' + event.arguments.command + '\n');
    if (event.type === 'browser_activity') {
      if (event.action !== 'open' && !follow()) {
        if (event.activityId) api.workspaceBrowserBounds({ sessionId, activityIds: [event.activityId], ignored: true }).catch(() => {});
        return;
      }
      if (event.activityId) browserActivityIds.add(event.activityId);
      revealBrowser();
    }
    if (event.type === 'file_draft') {
      // Tracking is opt-in and only paints the file the user is viewing.
      // Background work must never choose files or open the workspace.
      if (!canStreamFile(event.path)) return;
      const key = sessionId + ':' + event.callId, relative = selected, record = docs().get(relative);
      if (!pendingDrafts.has(key)) pendingDrafts.set(key, { sessionId, path: relative, before: record });
      const item = { name: record.item.name, relative, text: event.text, draft: true, editable: true, complete: event.complete };
      if (!record.dirty) {
        request++; showItem(item, session(), undefined, { reveal: false });
      }
    }
    if (event.type === 'tool_result' && event.name === 'files') {
      settleDraft(sessionId + ':' + event.callId, !event.failed);
    }
    if (event.type === 'file_changed' || event.type === 'file_change') {
      scheduleList();
      const removed = event.removed || event.action === 'delete';
      if (removed && sameFile(selected, event.path)) { request++; if (docs().get(selected)?.dirty) $('#workspaceFileStatus').textContent = '磁盘文件已删除 · 草稿保留'; else removeTab(selected, true); }
      if (event.directory || removed) return;
      if (sameFile(browserFile, event.path)) {
        clearTimeout(reloadTimer); reloadTimer = setTimeout(() => api.refreshWorkspaceBrowser(sessionId, event.path).catch(showError), 250);
      }
      if (currentFile(event.path)) {
        const owner = sessionId;
        clearTimeout(previewTimer);
        previewTimer = setTimeout(() => {
          if (owner !== sessionId || !currentFile(event.path)) return;
          if (!(tab === 'browser' && sameFile(browserFile, event.path))) preview(selected, true);
        }, 100);
      }
    }
    if (event.type?.startsWith('workspace_download_')) {
      const item = event.download;
      if (item) {
        const index = browserDownloads.findIndex(download => download.id === item.id);
        if (index >= 0) browserDownloads[index] = item; else browserDownloads.push(item);
        browserDownloads = browserDownloads.slice(-20); renderDownloads();
      }
      return;
    }
    if (event.type === 'browser_state') {
      $('#workspaceBrowserUrl').value = event.url || '';
      $('#workspaceBrowserBack').disabled = !event.canBack; $('#workspaceBrowserForward').disabled = !event.canForward;
      if (event.local) browserFile = event.url; else browserFile = '';
      if (event.url) browserTarget = event.local ? { path: event.url } : { url: event.url };
      remember();
      $('#workspaceBrowserStatus').textContent = event.error || (event.loading ? '正在加载…' : '');
      browserReady = true; bounds();
    }
    if (event.type === 'watch_error') notice('文件追踪：' + event.message, true);
  }
  async function settleDraft(key, committed) {
    const draft = pendingDrafts.get(key); if (!draft) return; pendingDrafts.delete(key);
    const records = documents.get(draft.sessionId), current = records?.get(draft.path);
    if (!current?.item.draft) return;
    if (draft.before) records.set(draft.path, draft.before); else records.delete(draft.path);
    const foreground = draft.sessionId === sessionId && selected === draft.path && tab === 'files';
    if (foreground) {
      selected = ''; request++; editor?.destroy(); editor = null;
      $('#workspacePreview').hidden = true; $('#workspaceFilesView').classList.remove('has-preview');
      // `records` is insertion-ordered, so `.at(-1)` is the file opened first.
      // Prefer the tab the user was actually looking at before this draft.
      const previous = draft.before || [...records.entries()].reverse().find(([path]) => path !== draft.path)?.[1];
      if (previous) showItem(previous.item, session(), undefined, { reveal: false });
      fileTabs();
    }
    const generation = request;
    try {
      const item = await api.readProjectFile(draft.sessionId, draft.path);
      if (records.has(draft.path) && !records.get(draft.path)?.dirty && !records.get(draft.path)?.item.draft) {
        records.set(draft.path, { item, text: item.text || '', dirty: false, edit: Boolean(item.paging) || item.kind !== 'markdown' });
        if (foreground && draft.sessionId === sessionId && request === generation && tab === 'files' && currentFile(draft.path)) showItem(item, session(), undefined, { reveal: false });
      }
    } catch { /* A rejected new file has no disk version. */ }
    if (draft.sessionId === sessionId) { fileTabs(); scheduleList(); remember(); }
  }
  function fileSplit(value = layout().fileSplit ?? 30) {
    const ratio = Math.max(18, Math.min(55, Number(value) || 30));
    $('#workspaceFilesView').style.setProperty('--file-list-ratio', ratio + '%');
    $('#workspaceFileResizer')?.setAttribute('aria-valuenow', Math.round(ratio)); return ratio;
  }
  function expandWorkspace(value) {
    const control = $('#workspaceExpand');
    if (control.getAttribute('aria-pressed') === String(value)) return;
    $('#workspaceShell').classList.toggle('work-expanded', value);
    control.setAttribute('aria-pressed', String(value));
    control.title = i18n.translate(value ? '还原工作区' : '放大工作区');
    control.setAttribute('aria-label', control.title);
    control.innerHTML = icon(value ? 'minimize-2' : 'maximize-2');
    icons(); bounds();
  }

  let startVersion = 0, startRefresh;
  async function refreshStart() {
    clearTimeout(startRefresh); startRefresh = null;
    const version = ++startVersion, generation = sessionGeneration, id = sessionId, current = session();
    if (tab !== 'home' || !current || !$('#workspaceShell').classList.contains('workspace-open')) return;
    const list = $('#workspaceRecent'), location = $('#workspaceLocation');
    location.textContent = basename(directory) || basename(current.project) || i18n.translate('会话文件');
    $('#workspaceOpenDirectory').title = directory || current.project || location.textContent;
    const files = new Map(), seen = new Set(), folders = new Set();
    const limit = 6;
    // Keep unsaved work reachable even if its file has disappeared on disk.
    const opened = [...docs()].reverse().sort(([, a], [, b]) => Number(!!b.dirty) - Number(!!a.dirty));
    for (const [relative, record] of opened) {
      const path = filePathKey(relative);
      files.set(path, record.dirty ? '未保存' : record.item.draft ? '未写入' : '');
      seen.add(path);
      if (files.size === limit) break;
    }
    function renderFiles() {
      const frag = document.createDocumentFragment();
      for (const [relative, status] of files) {
        const row = document.createElement('button');
        row.type = 'button'; row.dataset.relative = relative; row.title = relative;
        row.innerHTML = icon(classifyFile(relative).icon) + '<span translate="no"></span><small translate="no"></small>';
        row.querySelector('span').textContent = basename(relative);
        row.querySelector('small').textContent = relative.slice(0, Math.max(0, relative.lastIndexOf('/')));
        if (status) {
          const mark = document.createElement('strong');
          mark.textContent = i18n.translate(status); row.append(mark);
        }
        row.onclick = () => { if (id === sessionId && generation === sessionGeneration) openLocalEntry({ relative }); };
        frag.append(row);
      }
      const focus = list.contains(document.activeElement) && document.activeElement.dataset.relative;
      list.dataset.generation = generation;
      list.replaceChildren(frag); list.parentElement.hidden = !files.size;
      if (files.size) icons();
      if (focus) [...list.children].find(row => row.dataset.relative === focus)?.focus({ preventScroll: true });
    }
    if (files.size === limit) return renderFiles();
    // Resolve only recent conversation edits, without scanning the project or reading contents.
    const candidates = [];
    for (let i = (current.messages || []).length - 1; i >= 0 && candidates.length < 12; i--) {
      const changes = current.messages[i].changes || [];
      for (let j = changes.length - 1; j >= 0 && candidates.length < 12; j--) {
        const change = changes[j];
        if (typeof change?.path !== 'string') continue;
        const path = filePathKey(change.path).replace(/^\.\//, '');
        if (seen.has(path) || /^(?:[a-z]:|\/)/i.test(path) || path.split('/').includes('..')) continue;
        seen.add(path);
        if (change.action === 'delete') continue;
        const folder = path.slice(0, Math.max(0, path.lastIndexOf('/')));
        if (!folders.has(folder) && folders.size >= limit) continue;
        folders.add(folder);
        candidates.push(path);
      }
    }
    if (!candidates.length) return renderFiles();
    if (list.dataset.generation !== String(generation)) renderFiles();
    const groups = await Promise.all([...folders].map(folder => api.listDirectory(id, folder).catch(() => [])));
    if (version !== startVersion || id !== sessionId || tab !== 'home' || sessionGeneration !== generation) return;
    const available = new Set(groups.flat().filter(item => !item.link && !item.directory).map(item => filePathKey(item.relative)));
    for (const path of candidates) {
      if (available.has(path)) files.set(path, '');
      if (files.size === limit) break;
    }
    renderFiles();
  }

  let searchVersion = 0, searchTimer, matches = [], cursor = -1;
  function hideMatches() {
    searchVersion++; clearTimeout(searchTimer); matches = []; cursor = -1;
    const input = $('#workspaceSearch'), host = $('#workspaceMatches');
    host.hidden = true; host.replaceChildren();
    input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
  }
  function clearSearch() { $('#workspaceSearch').value = ''; hideMatches(); }
  function highlightMatch(index) {
    cursor = index;
    const host = $('#workspaceMatches');
    for (const row of host.children) row.setAttribute('aria-selected', String(row === host.children[index]));
    const current = host.children[index];
    if (current) {
      $('#workspaceSearch').setAttribute('aria-activedescendant', current.id);
      current.scrollIntoView({ block: 'nearest' });
    }
  }
  function openMatch(item) {
    if (!item || !matches.includes(item)) return;
    clearSearch();
    if (item.url) { navigate({ action: 'open', url: item.url }); return; }
    openLocalEntry(item);
  }
  function openLocalEntry(item) {
    $('#workspaceFileFilter').value = '';
    const relative = filePathKey(item.relative);
    directory = item.directory ? relative : relative.slice(0, Math.max(0, relative.lastIndexOf('/')));
    fileListDirty = true; showTab('files');
    if (!item.directory) {
      const record = docs().get(openTabPath(item.relative));
      if (record?.dirty || record?.item.draft) showItem(record.item);
      else preview(item.relative);
    }
  }
  function displayMatches(items, fallback) {
    const host = $('#workspaceMatches');
    matches = items; host.replaceChildren();
    for (const [index, item] of items.entries()) {
      const row = document.createElement('div');
      row.id = 'work-match-' + index; row.setAttribute('role', 'option');
      row.innerHTML = icon(item.url ? 'globe' : item.directory ? 'folder' : 'file') + '<span translate="no"></span>';
      row.querySelector('span').textContent = item.url || item.relative;
      row.title = item.url || item.relative;
      row.onmousedown = event => event.preventDefault();
      row.onclick = () => openMatch(item);
      host.append(row);
    }
    if (!items.length) {
      const msg = document.createElement('div'); msg.textContent = i18n.translate(fallback);
      msg.setAttribute('role', 'status'); host.append(msg);
    }
    host.hidden = false;
    $('#workspaceSearch').setAttribute('aria-expanded', 'true');
    if (items.length) highlightMatch(0);
    icons();
  }
  async function searchWorkspace(submit = false) {
    const input = $('#workspaceSearch'), text = input.value.trim();
    hideMatches();
    if (!text || tab !== 'home') return;
    const version = searchVersion, id = sessionId;
    const link = /^https?:\/\//i.test(text) || /^(?:localhost|127\.0\.0\.1):\d+/i.test(text);
    if (link) {
      try {
        const url = new URL(/^https?:/i.test(text) ? text : 'http://' + text);
        if (url.username || url.password) throw new Error();
        displayMatches([{ url: url.href }]);
        if (submit) openMatch(matches[0]);
      } catch { displayMatches([], '请输入有效的网址'); }
      return;
    }
    const query = filePathKey(text).toLowerCase();
    const slash = query.lastIndexOf('/');
    const folder = slash < 0 ? '' : filePathKey(text).slice(0, slash);
    const queue = [...new Set(folder ? [folder] : ['', directory])];
    const found = [], seen = new Set();
    // Keep lookup local to the session. Bound directory reads while typing.
    while (queue.length && seen.size < 32 && found.length < 8) {
      const path = queue.shift();
      if (seen.has(path)) continue;
      seen.add(path);
      let entries;
      try { entries = await api.listDirectory(id, path); }
      catch { entries = []; }
      if (version !== searchVersion || id !== sessionId) return;
      for (const item of entries) {
        if (item.link) continue;
        const key = filePathKey(item.relative);
        if (key.toLowerCase().includes(query)) found.push(item);
        if (item.directory && !folder && !/^(?:node_modules|\.git|\.cache|__pycache__)$/.test(item.name)) queue.push(key);
      }
    }
    const score = item => item.name.toLowerCase() === query ? 0 : item.name.toLowerCase().startsWith(query) ? 1 : 2;
    const items = found.sort((a, b) => score(a) - score(b)).slice(0, 8);
    // Bare domains are offered explicitly, never loaded while typing. A
    // matching local filename takes precedence over an ambiguous hostname.
    if (/^(?:[a-z0-9-]+\.)+(?:com|net|org|cn|io|dev|app|edu|gov|co|ai)(?::\d+)?(?:[/?#]\S*)?$/i.test(text)) {
      try { items.push({ url: new URL('https://' + text).href }); } catch { /* Invalid port or hostname. */ }
    }
    displayMatches(items, queue.length ? '未找到，请输入更完整的路径' : '没有匹配的文件');
    if (submit && items.length) openMatch(items[0]);
  }
  function bindLookup() {
    const input = $('#workspaceSearch');
    input.oninput = () => {
      hideMatches();
      if (input.value.trim()) searchTimer = setTimeout(() => searchWorkspace(), 150);
    };
    input.onfocus = () => { if (input.value.trim()) searchWorkspace(); };
    input.onblur = hideMatches;
    input.onkeydown = event => {
      if (event.isComposing) return;
      if (event.key === 'Escape') { clearSearch(); event.stopPropagation(); }
      else if (event.key === 'Enter') {
        event.preventDefault();
        if (matches[cursor]) openMatch(matches[cursor]); else searchWorkspace(true);
      } else if (matches.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        highlightMatch((cursor + matches.length + (event.key === 'ArrowUp' ? -1 : 1)) % matches.length);
      }
    };
  }
  function initialize() {
    chatMain = $('.main'); mainPane = $('.main-pane');
    // Bottom-left rail: settings and the language switcher live here so the
    // session list keeps the whole column above them.
    const footer = document.createElement('div'); footer.className = 'sidebar-footer';
    // Same row shape as Settings: icon + label, no trailing value.
    const language = document.createElement('button'); language.id = 'languageBtn'; language.className = 'sidebar-command'; language.title = '语言'; language.setAttribute('aria-label', '语言'); language.setAttribute('aria-haspopup', 'menu'); language.setAttribute('aria-expanded', 'false'); language.innerHTML = icon('languages') + '<span>语言</span>';
    const settings = $('#settingsBtn'); settings.className = 'sidebar-command'; settings.innerHTML = icon('settings') + '<span>设置</span>';
    const luna = document.createElement('button'); luna.type = 'button'; luna.id = 'openLunadeus'; luna.className = 'sidebar-command';
    luna.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true" stroke="none"><g><path fill="currentColor" d="M70 15H53Q46 15 43 23L18 81C11 98 20 112 39 112H69C44 102 38 90 46 70Z"/><path fill="var(--accent, currentColor)" d="M52 65C67 82 99 81 114 42C114 93 82 122 59 100C49 91 47 79 52 65Z"/><g fill="currentColor"><circle cx="81" cy="49" r="12"/></g></g></svg>' + '<span translate="no">Lunadeus</span>';
    luna.onclick = () => api.openLunadeus().catch(error => notice(error.message, true));
    $('#drawer .drawer-inner').append(luna, footer);
    window.profileMenu.mount(footer, language, settings);
    window.sidebarLanguage = language;
    $('.top-actions').append(button('toggle-pane', '展开右侧工作区', () => open(!$('#workspaceShell').classList.contains('workspace-open'))));
    $('.top-actions').lastElementChild.id = 'workspaceToggle'; $('#workspaceToggle').setAttribute('aria-controls', 'workspacePanel');
    $('#workspaceShell').insertAdjacentHTML('beforeend', `<div id="workspaceResizer" class="workspace-resizer" role="separator" aria-orientation="vertical" aria-label="调整工作区宽度" tabindex="0"></div><aside class="work-panel" id="workspacePanel" aria-label="右侧工作区"><header class="work-header"><strong id="workspaceHeading" hidden>侧边对话</strong><div class="work-header-actions" role="group" aria-label="工作区操作"><button class="work-follow" id="workspaceFollow" aria-label="更改追踪" aria-pressed="false" title="更改追踪"><span class="work-follow-mark">${icon('scan-eye')}</span><span>更改追踪</span></button><button class="icon-btn" id="workspaceRestoreChat" title="将对话移回主页" aria-label="将对话移回主页" hidden>${icon('panel-left-dashed')}</button><button type="button" class="icon-btn" id="workspaceExpand" title="放大工作区" aria-label="放大工作区" aria-pressed="false">${icon('maximize-2')}</button><button class="icon-btn" id="workspaceClose" title="收起工作区" aria-label="收起工作区">${icon('panel-right-close')}</button></div></header><div id="workspaceChatHost" hidden></div><div class="work-content" id="workspaceContent"><nav class="work-tabs" id="workspaceViewTabs" role="tablist" aria-label="工作区标签"></nav><div class="work-body">
      <section class="work-view work-launcher" data-work-view="home">
        <div class="work-launcher-body">
          <div class="work-start-location">
            <button id="workspaceOpenDirectory" type="button"><span class="work-folder" aria-hidden="true"></span><span translate="no" id="workspaceLocation"></span>${icon('chevron-right')}</button>
            <button id="workspaceStartCreate" type="button" title="新建文件" aria-label="新建文件">${icon('file-plus-2')}<span>新建文件</span></button>
          </div>
          <nav class="work-launcher-list" aria-label="工具">
            ${launchOrder.map(id => views.find(view => view[0] === id)).map(([id, glyph, label]) => `<button type="button" data-work-launch="${id}" title="${label}" aria-label="${label}">${icon(id === 'files' ? 'folder' : glyph)}<span>${label}</span></button>`).join('')}
            <button type="button" id="summaryToggle" aria-controls="chatSummary" aria-expanded="false" title="面板" aria-label="面板">${icon('list-detail')}<span>面板</span></button>
          </nav>
          <div class="work-lookup">
            <label class="work-search-field">${icon('search')}<input id="workspaceSearch" type="text" role="combobox" aria-label="查找文件或打开网址" placeholder="查找文件或打开网址" autocomplete="off" spellcheck="false" aria-autocomplete="list" aria-controls="workspaceMatches" aria-expanded="false"></label>
            <div id="workspaceMatches" role="listbox" aria-label="搜索结果" hidden></div>
          </div>
          <section class="work-start-content" hidden>
            <div class="work-start-caption">会话文件</div>
            <div id="workspaceRecent"></div>
          </section>
        </div>
      </section>
      <section class="work-view" id="workspaceFilesView" data-work-view="files" role="tabpanel"><div class="work-file-toolbar"><button class="icon-btn" id="workspaceUp" title="上一级目录" aria-label="上一级目录">${icon('arrow-up')}</button><span id="workspaceDirectory"></span><button class="icon-btn" id="workspaceRefresh" title="刷新文件" aria-label="刷新文件">${icon('refresh-cw')}</button><button class="icon-btn" id="workspaceReveal" title="在资源管理器打开" aria-label="在资源管理器打开">${icon('folder-open')}</button></div><div class="work-files" id="workspaceFiles"></div><section class="work-preview" id="workspacePreview" hidden><header class="work-preview-heading"><span id="workspaceFileName" translate="no"></span><small id="workspaceFileStatus"></small><button class="icon-btn" id="workspaceFileBrowser" title="打开实时预览" aria-label="打开实时预览">${icon('play')}</button><button class="icon-btn" id="workspaceFileOpen" title="使用默认程序打开" aria-label="使用默认程序打开">${icon('external-link')}</button><button class="icon-btn" id="workspaceFileExport" title="导出文件" aria-label="导出文件">${icon('download')}</button></header><div class="work-preview-content" id="workspacePreviewContent"></div></section></section>
      <section class="work-view" id="workspaceSummaryHost" data-work-view="summary" hidden></section>
      <section class="work-view" data-work-view="browser" role="tabpanel" hidden><form class="work-browser-toolbar" id="workspaceBrowserForm"><button type="button" class="icon-btn" id="workspaceBrowserBack" title="后退" aria-label="后退">${icon('arrow-left')}</button><button type="button" class="icon-btn" id="workspaceBrowserForward" title="前进" aria-label="前进">${icon('arrow-right')}</button><button type="button" class="icon-btn" id="workspaceBrowserReload" title="刷新" aria-label="刷新">${icon('rotate-cw')}</button><div class="work-browser-address"><span aria-hidden="true">${icon('lock-keyhole')}</span><input id="workspaceBrowserUrl" aria-label="网址" placeholder="搜索或输入网址"><button type="submit" class="icon-btn" title="打开网址" aria-label="打开网址">${icon('arrow-up-right')}</button></div><div class="work-browser-download-wrap"><button type="button" class="icon-btn work-browser-download" id="workspaceDownloadToggle" title="下载" aria-label="下载" aria-expanded="false">${icon('download')}<span id="workspaceDownloadBadge" hidden></span></button><section class="work-download-panel popover" id="workspaceDownloadPanel" aria-label="下载" hidden><header><strong>下载</strong><button type="button" class="work-download-close" id="workspaceDownloadClose" aria-label="关闭下载">×</button></header><div id="workspaceDownloadList" class="work-download-list"></div></section></div></form><p class="work-status" id="workspaceBrowserStatus">输入网址</p><div class="work-browser-stage" id="workspaceBrowserStage"></div></section>
      <section class="work-view" data-work-view="terminal" role="tabpanel" hidden>
        <header class="work-terminal-toolbar">
          <div class="work-terminal-label"><strong translate="no">${api.platform === 'win32' ? 'PowerShell' : 'sh'}</strong><span id="workspaceTerminalProject" translate="no"></span></div>
          <button class="icon-btn" id="workspaceTerminalClear" title="清空输出" aria-label="清空输出">${icon('eraser')}</button>
        </header>
        <pre class="work-terminal-output" id="workspaceTerminalOutput" translate="no" tabindex="0"></pre>
        <form class="work-input" id="workspaceTerminalForm">
          <span class="work-prompt" aria-hidden="true">&gt;</span><span class="activity-dots" aria-hidden="true"></span>
          <textarea id="workspaceTerminalInput" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="终端命令" placeholder="输入命令…"></textarea>
          <button class="icon-btn" type="submit" id="workspaceTerminalRun" title="运行命令" aria-label="运行命令">${icon('corner-down-left')}</button>
          <button class="icon-btn" type="button" id="workspaceTerminalStop" title="停止命令" aria-label="停止命令" hidden>${icon('square')}</button>
        </form>
      </section></div></div></aside>`);
    document.querySelectorAll('[data-work-view]').forEach(el => { el.id ||= 'workspace-' + el.dataset.workView; });
    $('#workspaceFilesView').insertAdjacentHTML('afterbegin', '<nav id="workspaceFileTabs" class="work-file-tabs" role="tablist" aria-label="打开的文件"></nav>');
    const topbar = document.createElement('div'); topbar.className = 'work-topbar';
    $('#workspaceViewTabs').before(topbar); topbar.append($('#workspaceFileTabs'), $('#workspaceViewTabs'));
    $('#workspaceFiles').before(Object.assign(document.createElement('div'), { id: 'workspaceFileResizer', className: 'work-file-resizer' }));
    const split = $('#workspaceFileResizer'); split.tabIndex = 0; split.setAttribute('role', 'separator'); split.setAttribute('aria-label', '调整文件列表宽度'); split.setAttribute('aria-orientation', 'vertical'); split.setAttribute('aria-valuemin', '18'); split.setAttribute('aria-valuemax', '55');
    let splitDrag;
    split.onpointerdown = event => { if (event.button !== 0) return; event.preventDefault(); splitDrag = { x: event.clientX, ratio: layout().fileSplit || 30, width: $('#workspaceFilesView').clientWidth }; split.setPointerCapture(event.pointerId); $('#app').classList.add('resizing-sidebar'); };
    const moveSplit = event => { if (splitDrag) session().workspaceLayout = { ...layout(), fileSplit: fileSplit(splitDrag.ratio + (splitDrag.x - event.clientX) / splitDrag.width * 100) }; };
    split.onpointermove = moveSplit;
    split.onpointerup = split.onpointercancel = split.onlostpointercapture = event => { if (!splitDrag) return; if (event.type === 'pointerup') moveSplit(event); splitDrag = null; $('#app').classList.remove('resizing-sidebar'); remember(); };
    split.onkeydown = event => { if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return; event.preventDefault(); const next = event.key === 'Home' ? 18 : event.key === 'End' ? 55 : (layout().fileSplit || 30) + (event.key === 'ArrowLeft' ? 2 : -2); session().workspaceLayout = { ...layout(), fileSplit: fileSplit(next) }; remember(); };
    $('#workspaceDirectory').insertAdjacentHTML('afterend', '<input id="workspaceFileFilter" class="work-file-filter" aria-label="筛选文件" placeholder="筛选文件…">');
    const createFile = button('file-plus-2', '新建文件', newFile); createFile.id = 'workspaceNewFile'; $('#workspaceFileFilter').after(createFile);
    const tree = document.createElement('aside'); tree.className = 'work-file-browser'; tree.id = 'workspaceFileBrowserPane'; tree.setAttribute('aria-label', '文件列表');
    $('#workspaceFiles').before(tree); tree.append($('.work-file-toolbar'), $('#workspaceFiles'));
    $('#workspaceFileName').hidden = true;
    $('#workspaceFileStatus').insertAdjacentHTML('afterend', `<button class="icon-btn" id="workspaceFileEdit" title="编辑 / 预览" aria-label="编辑 / 预览" aria-pressed="true">${icon('code-2')}</button><button class="icon-btn" id="workspaceFileSave" title="保存文件" aria-label="保存文件" disabled>${icon('save')}</button>`);
    $('#workspaceFileExport').after(button('folder-search', '在文件夹中显示', () => fileAction(session(), selected, 'reveal')), button('x', '关闭预览', () => closeProjectPreview()));
    const external = document.createElement('div'); external.className = 'work-open-combo';
    $('.work-preview-heading').append(external); external.append($('#workspaceFileOpen'));
    const externalMenu = document.createElement('div'); externalMenu.id = 'workspaceOpenMenu'; externalMenu.className = 'work-open-menu'; externalMenu.setAttribute('popover', 'auto'); externalMenu.setAttribute('role', 'menu'); $('#app').append(externalMenu);
    let openTargets = [{ id: 'open', name: '默认程序', icon: 'external-link' }];
    const updateExternal = () => { const target = openTargets.find(item => item.id === state.settings.workspaceOpenTarget) || openTargets[0]; const control = $('#workspaceFileOpen'); control.innerHTML = icon(target.icon) + `<span>在 ${escape(target.name)} 中打开</span>`; control.title = '在 ' + target.name + ' 中打开'; control.setAttribute('aria-label', control.title); icons(); return target.id; };
    const chooseExternal = button('chevron-down', '选择打开方式');
    chooseExternal.setAttribute('popovertarget', 'workspaceOpenMenu');
    externalMenu.addEventListener('beforetoggle', event => {
      if (event.newState !== 'open') return;
      externalMenu.replaceChildren();
      for (const target of [...openTargets, { id: 'reveal', name: '打开所在文件夹', icon: 'folder-open' }, { id: 'export', name: '另存为', icon: 'download' }]) {
        const choice = document.createElement('button'); choice.setAttribute('role', 'menuitem'); choice.innerHTML = icon(target.icon) + `<span>${escape(target.name)}</span>`;
        choice.onclick = () => { externalMenu.hidePopover(); if (['reveal','export'].includes(target.id)) fileAction(session(), selected, target.id); else { state.settings.workspaceOpenTarget = target.id; updateExternal(); scheduleSave(); } };
        externalMenu.append(choice);
      }
      const r = external.getBoundingClientRect(); externalMenu.style.left = Math.max(8, Math.min(r.right - 200, innerWidth - 208)) + 'px'; externalMenu.style.top = Math.max(8, Math.min(r.bottom + 5, innerHeight - externalMenu.children.length * 36 - 20)) + 'px'; icons();
    });
    chooseExternal.id = 'workspaceOpenOptions'; chooseExternal.setAttribute('aria-haspopup', 'menu'); external.append(chooseExternal);
    externalMenu.addEventListener('toggle', () => chooseExternal.setAttribute('aria-expanded', String(externalMenu.matches(':popover-open'))));
    api.externalEditors().then(items => { openTargets.push(...items.map(item => ({ ...item, id: 'editor:' + item.id }))); updateExternal(); }).catch(showError);
    $('#app').insertAdjacentHTML('beforeend', `<dialog id="workspaceNewFileDialog" class="work-dialog"><form id="workspaceNewFileForm"><label class="field">文件名称<input id="workspaceNewFileName" required maxlength="240" placeholder="src/example.js"></label><div class="form-actions"><button class="command" type="submit">${icon('file-plus')}创建</button><button class="command" type="button" id="workspaceNewFileCancel">取消</button></div></form></dialog><dialog id="workspaceCloseFileDialog" class="work-dialog"><h3 id="workspaceCloseFileName"></h3><p class="subtle">此文件有未保存的修改。</p><div class="form-actions"><button class="command" id="workspaceCloseFileSave">保存并关闭</button><button class="command danger" id="workspaceCloseFileDiscard">放弃修改</button><button class="command" id="workspaceCloseFileCancel">取消</button></div></dialog>`);
    $('#workspaceFileFilter').oninput = () => { remember(); list(); };
    $('#workspaceFileSave').onclick = saveFile;
    $('#workspaceFileEdit').onclick = () => { const record = docs().get(selected); if (!record) return; record.edit = !record.edit; showItem(record.item); };
    $('#workspaceNewFileCancel').onclick = () => $('#workspaceNewFileDialog').close();
    $('#workspaceNewFileForm').onsubmit = async event => {
      event.preventDefault(); const relative = $('#workspaceNewFileName').value.trim(), id = sessionId;
      if (!relative) return;
      try { const item = await api.saveWorkspaceFile(id, relative, { create: true, text: '' }); $('#workspaceNewFileDialog').close(); if (id === sessionId) { showItem(item); list(relative.replace(/\\/g, '/').split('/').slice(0, -1).join('/')); editor?.focus(); } }
      catch (error) { showError(error); }
    };
    $('#workspaceCloseFileCancel').onclick = () => $('#workspaceCloseFileDialog').close();
    $('#workspaceCloseFileDiscard').onclick = () => { removeTab($('#workspaceCloseFileDialog').dataset.path); $('#workspaceCloseFileDialog').close(); };
    $('#workspaceCloseFileSave').onclick = async () => { const relative = $('#workspaceCloseFileDialog').dataset.path; showItem(docs().get(relative).item); if (await saveFile()) { removeTab(relative); $('#workspaceCloseFileDialog').close(); } };
    const bottomToggle = button('terminal', '终端', toggleTerminal);
    bottomToggle.id = 'workspaceBottomToggle'; bottomToggle.setAttribute('aria-controls', 'workspaceBottom'); bottomToggle.setAttribute('aria-expanded', 'false');
    $('.titlebar-drag-space').after(bottomToggle);
    $('#workspaceShell').insertAdjacentHTML('beforeend', `<div id="workspaceBottomResizer" class="work-bottom-resizer" role="separator" aria-orientation="horizontal" aria-label="调整底部面板高度" aria-valuemin="120" tabindex="0" hidden></div><section id="workspaceBottom" class="work-bottom" aria-label="底部面板" hidden></section>`);
    const terminal = $('[data-work-view=terminal]'); terminal.removeAttribute('data-work-view'); terminal.hidden = false; $('#workspaceBottom').append(terminal);
    const terminalHeading = $('.work-terminal-toolbar');
    const copyOutput = button('copy', '复制终端输出', () => api.copyText($('#workspaceTerminalOutput').textContent).catch(showError));
    copyOutput.id = 'workspaceTerminalCopy';
    $('#workspaceTerminalClear').before(copyOutput);
    terminalHeading.append(button('panel-right', '移到工作区', moveTerminal)); terminalHeading.lastElementChild.id = 'workspaceTerminalPosition';
    terminalHeading.append(button('chevrons-up-down', '切换面板高度', () => { const tall = $('#workspaceBottom').clientHeight > $('#workspaceShell').clientHeight * .35; session().workspaceLayout = { ...layout(), bottomHeight: bottomHeight(tall ? 180 : $('#workspaceShell').clientHeight * .48) }; remember(); })); terminalHeading.lastElementChild.id = 'workspaceTerminalHeight';
    terminalHeading.append(button('x', '关闭终端', closeTerminal)); terminalHeading.lastElementChild.id = 'workspaceBottomClose';
    terminal.addEventListener('click', event => {
      if ((event.target === terminal || event.target === $('#workspaceTerminalForm')) && !window.getSelection()?.toString()) focusTerminal();
    });
    const vertical = $('#workspaceBottomResizer'); let verticalDrag;
    const moveBottom = event => { if (verticalDrag) session().workspaceLayout = { ...layout(), bottomHeight: bottomHeight(verticalDrag.height + verticalDrag.y - event.clientY) }; };
    vertical.onpointerdown = event => { if (event.button !== 0) return; event.preventDefault(); verticalDrag = { y: event.clientY, height: $('#workspaceBottom').clientHeight }; vertical.setPointerCapture(event.pointerId); $('#app').classList.add('resizing-bottom'); };
    vertical.onpointermove = moveBottom;
    vertical.onpointerup = vertical.onpointercancel = vertical.onlostpointercapture = event => { if (!verticalDrag) return; if (event.type === 'pointerup') moveBottom(event); verticalDrag = null; $('#app').classList.remove('resizing-bottom'); remember(); bounds(); };
    vertical.onkeydown = event => { if (!['ArrowUp','ArrowDown'].includes(event.key)) return; event.preventDefault(); session().workspaceLayout = { ...layout(), bottomHeight: bottomHeight($('#workspaceBottom').clientHeight + (event.key === 'ArrowUp' ? 16 : -16)) }; remember(); };
    ready = true;
    $('#workspaceFollow').setAttribute('aria-pressed', String(follow()));
    $('#workspaceFollow').onclick = () => {
      session().workspaceLayout = { ...layout(), follow: !follow() }; const control = $('#workspaceFollow');
      control.setAttribute('aria-pressed', String(follow())); control.classList.remove('is-starting');
      if (follow()) { void control.offsetWidth; control.classList.add('is-starting'); }
      else for (const [key, draft] of pendingDrafts) if (draft.sessionId === sessionId) settleDraft(key, false);
      scheduleSave();
    };
    $('#workspaceFollow').onanimationend = event => { if (event.animationName === 'work-follow-start') $('#workspaceFollow').classList.remove('is-starting'); };
    bindLookup();
    $('#workspaceExpand').onclick = () => expandWorkspace(!$('#workspaceShell').classList.contains('work-expanded'));
    $('#workspaceClose').onclick = () => open(false);
    $('#workspaceRestoreChat').onclick = () => dockChat(false);
    const launcherList = $('[data-work-view="home"] .work-launcher-list');
    launcherList.querySelectorAll('[data-work-launch]').forEach(tile => { tile.onclick = () => showTab(tile.dataset.workLaunch); });
    $('#workspaceStartCreate').onclick = newFile;
    $('#workspaceOpenDirectory').onclick = () => { $('#workspaceFileFilter').value = ''; fileListDirty = true; showTab('files'); };
    launcherList.onkeydown = event => {
      if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
      const items = [...launcherList.children], index = items.indexOf(event.target);
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1, Home: -index, End: items.length - 1 - index }[event.key];
      if (delta == null || index < 0) return;
      event.preventDefault(); items[index + delta]?.focus();
    };
    $('#workspaceUp').onclick = () => list(directory.replace(/\\/g, '/').split('/').slice(0, -1).join('/'));
    $('#workspaceRefresh').onclick = () => list(); $('#workspaceReveal').onclick = () => fileAction(session(), directory, 'open');
    $('#workspaceFileOpen').onclick = () => fileAction(session(), selected, updateExternal()); $('#workspaceFileExport').onclick = () => fileAction(session(), selected, 'export');
    $('#workspaceFileBrowser').onclick = () => navigate({ action: 'open', path: selected });
    $('#workspaceBrowserForm').onsubmit = event => { event.preventDefault(); let url = $('#workspaceBrowserUrl').value.trim(); if (!/^[a-z][a-z\d+.-]*:/i.test(url)) url = 'https://' + url; navigate({ action: 'open', url }); };
    for (const [id, action] of [['Back','back'],['Forward','forward'],['Reload','reload']]) $('#workspaceBrowser' + id).onclick = () => navigate({ action });
    $('#workspaceDownloadToggle').onclick = () => setDownloadsOpen(!downloadPanelOpen);
    $('#workspaceDownloadClose').onclick = () => setDownloadsOpen(false);
    document.addEventListener('pointerdown', event => {
      if (downloadPanelOpen && !event.target.closest('.work-browser-download-wrap')) setDownloadsOpen(false);
    }, true);
    document.addEventListener('keydown', event => {
      if (downloadPanelOpen && event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation();
        setDownloadsOpen(false);
        $('#workspaceDownloadToggle').focus({ preventScroll: true });
      }
    }, true);
    renderDownloads();
    $('#workspaceTerminalForm').onsubmit = terminalSubmit;
    $('#workspaceTerminalClear').onclick = () => { terminalLogs.set(sessionId, ''); terminalSegments.set(sessionId, []); $('#workspaceTerminalOutput').textContent = ''; remember(); };
    $('#workspaceTerminalStop').onclick = async () => {
      if (terminalOwner !== sessionId || terminalStopping) return;
      terminalStopping = true; syncTerminalState(); focusTerminal();
      try { await api.stopWorkspaceTerminal(sessionId); }
      catch (error) { terminalStopping = false; syncTerminalState(); showError(error); }
    };
    $('#workspaceTerminalInput').onkeydown = terminalKeydown;
    const handle = $('#workspaceResizer'); let drag;
    handle.onpointerdown = event => { if (event.button !== 0) return; event.preventDefault(); drag = { x: event.clientX, width: $('#workspacePanel').clientWidth }; handle.setPointerCapture(event.pointerId); $('#app').classList.add('resizing-sidebar'); };
    const moveWidth = event => { if (drag) session().workspaceLayout = { ...layout(), width: width(drag.width + drag.x - event.clientX) }; };
    handle.onpointermove = moveWidth;
    handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = event => { if (!drag) return; if (event.type === 'pointerup') moveWidth(event); drag = null; $('#app').classList.remove('resizing-sidebar'); scheduleSave(); bounds(); };
    handle.onkeydown = event => { if (!['ArrowLeft','ArrowRight'].includes(event.key)) return; event.preventDefault(); session().workspaceLayout = { ...layout(), width: width($('#workspacePanel').clientWidth + (event.key === 'ArrowLeft' ? 16 : -16)) }; scheduleSave(); };
    window.addEventListener('resize', () => { width(); bottomHeight(); }); document.addEventListener('visibilitychange', bounds); document.addEventListener('toggle', bounds, true);
    new ResizeObserver(bounds).observe($('#workspaceBrowserStage'));
    new ResizeObserver(revealCurrentTab).observe($('.work-topbar'));
    new MutationObserver(bounds).observe($('#app'), { subtree: true, attributes: true, attributeFilter: ['hidden','open','class'] });
    api.onWorkspaceEvent(onEvent); api.onAgentEvent(onEvent);
    $('#workspaceTerminalInput').addEventListener('input', () => { historyOffset = 0; historyDraft = ''; remember(); });
    fileTabs(); showTab('home', false); open(false, false); icons();
  }
  return { initialize, sync, capture, showItem, navigate, onEvent, expandWorkspace, showSummary(value) { showTab(value ? 'summary' : 'home'); }, toggleBottom() { if (ready) toggleTerminal(); }, closePreview() { request++; previewRender++; pdfCleanup?.(); pdfCleanup = null; selected = ''; editor?.destroy(); editor = null; if (!ready) return; $('#workspacePreview').hidden = true; $('#workspaceFilesView').classList.remove('has-preview'); open(false); }, get ready() { return ready; }, get restoring() { return restoring; } };
})();
