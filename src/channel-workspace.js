(() => {
  'use strict';
  const platformIcons = { telegram: 'send', discord: 'gamepad-2', slack: 'hash', wechat: 'messages-square', wecom: 'briefcase', feishu: 'send-horizontal', dingtalk: 'bell', qq: 'message-circle', teams: 'users', matrix: 'grid-2x2', whatsapp: 'phone', signal: 'message-circle', line: 'message-square' };
  const platformNames = { wechat: 'WeChat', wecom: 'WeCom', feishu: 'Feishu', dingtalk: 'DingTalk' };
  const caption = document.documentElement;
  const locale = () => caption.lang || 'zh-CN';
  const t = (key, ...args) => window.channelCopy.translate(locale(), key, ...args);
  const errorText = cause => t(window.channelCopy.errorKey(cause));
  const el = (tag, className, text) => {
    const value = document.createElement(tag); if (className) value.className = className;
    if (text != null) value.textContent = text; return value;
  };
  const glyph = (name, className = 'channel-icon') => { const value = el('span', className); value.innerHTML = icon(name); value.setAttribute('aria-hidden', 'true'); return value; };
  const inc = value => new Intl.NumberFormat(locale()).format(value);
  const date = (value, compact = false) => {
    const time = new Date(value || NaN); if (!Number.isFinite(time.getTime())) return el('span');
    const today = time.toDateString() === new Date().toDateString();
    const options = today && compact ? { timeStyle: 'short' } : compact ? { month: 'short', day: 'numeric' } : { dateStyle: 'medium', timeStyle: 'short' };
    const node = el('time', '', new Intl.DateTimeFormat(locale(), options).format(time));
    node.dateTime = time.toISOString(); node.title = new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeStyle: 'short' }).format(time); return node;
  };
  const port = (id, list) => list.find(item => item.id === id);
  const unique = values => [...new Set(values.filter(Boolean))];
  const setLabel = (value, key) => { value.title = t(key); value.setAttribute('aria-label', t(key)); return value; };
  const button = (key, iconName, onClick, { plain = false, className = '' } = {}) => {
    const value = el('button', (plain ? 'icon-btn channel-square' : 'command channel-action') + (className ? ' ' + className : ''));
    value.type = 'button'; value.dataset.channelFocus = key;
    if (iconName) value.append(glyph(iconName));
    if (!plain) value.append(labelText('span', 'channel-label', key));
    else { setLabel(value, key); value.dataset.ctLabel = key; }
    value.onclick = onClick; return value;
  };
  const labelText = (tag, cls, key) => { const n = el(tag, cls, t(key)); n.dataset.ct = key; return n; };
  const bindError = (b, report, callback) => async () => {
    if (b.disabled) return;
    b.disabled = true;
    try { await callback(); } catch (cause) { report(cause); }
    finally { b.disabled = false; }
  };
  const canImage = file => /^image\/(?:png|jpeg|gif|webp)$/.test(file.mime);
  let host, nav, dialog, dialogError, pane, list, filters, count, health, listHint, listError, threadHead, scroller, messagesHost, approvalHost, activityHost, threadFoot, search, configList;
  let model = { platforms: [], connections: [], sessions: [], chat: [], approvals: [] }, selected = '', filter = '', chatMode = false, detail, selectedBefore, earlier = [], transcriptSig = '', rowsSig = '', approvalsSig = '', managementSig = '', manageMode = '';
  let identity = { name: 'Lunadeus', avatar: '' };
  let requestVersion = 0, refreshTimer, refreshPending = false, refreshAgain = false, selectionVersion = 0, narrow = false, canAutoSelect = true, prevFocus, modalFocus, listFailure;
  let listScroll = 0, shown = false;
  const scrollByChat = new Map(), drafts = new Map();
  const visible = () => Boolean(shown && !document.querySelector('#settings.open'));
  const current = () => port(selected, model.sessions);
  const connectionFor = item => port(item?.connectionId, model.connections);
  const platformFor = item => item?.platform || connectionFor(item)?.platform;
  const platformName = id => (locale() !== 'zh-CN' && platformNames[id]) || port(id, model.platforms)?.name || '—';
  function platformGlyph(id) {
    const symbol = glyph(platformIcons[id] || 'radio-tower', 'channel-symbol');
    symbol.dataset.channelIcon = id;
    return symbol;
  }
  function avatarNode(className = 'channel-avatar') {
    const node = el('span', className);
    if (identity.avatar) {
      const image = el('img'); image.src = identity.avatar; image.alt = ''; node.append(image);
    } else node.textContent = identity.name.slice(0, 1).toUpperCase();
    return node;
  }
  // Shorten opaque account IDs only in the inbox. Search and details use the original title.
  function inboxTitle(item) {
    return String(item.title || '').replace(/( · )([\w-]{18,})(?:@im\.wechat)?$/, (_, prefix, id) =>
      prefix + id.slice(0, 4) + '…' + id.slice(-4));
  }
  const sessionStatus = item => model.approvals.some(approval => approval.sessionId === item.id) ? 'waitApproval' : item.status === 'delivery-failed' ? 'notSent' : item.status || 'complete';
  function empty(target, key, support, action) {
    const value = el('div', 'channel-empty');
    value.append(glyph(target === list ? 'inbox' : 'messages-square', 'channel-empty-icon'), labelText('strong', '', key));
    if (support) value.append(labelText('p', '', support));
    if (action) value.append(action);
    target.replaceChildren(value);
  }
  function labels(root = host) {
    root.querySelectorAll('[data-ct]').forEach(node => { node.textContent = t(node.dataset.ct); });
    root.querySelectorAll('[data-ct-label]').forEach(node => setLabel(node, node.dataset.ctLabel));
    search.placeholder = t('search');
  }
  function setError(area, key) {
    if (key) area.dataset.ct = key; else delete area.dataset.ct;
    area.textContent = key ? t(key) : '';
    area.hidden = !key;
  }
  function showError(cause) { setError(dialog.open ? dialogError : listError, window.channelCopy.errorKey(cause)); }
  function clearError() { setError(listError); }
  function reloadSoon() {
    if (!shown || refreshTimer) return;
    refreshTimer = setTimeout(() => { refreshTimer = undefined; void refresh(); }, 65);
  }
  async function refresh() {
    if (!shown) return;
    if (refreshPending) { refreshAgain = true; return; }
    refreshPending = true; const version = requestVersion;
    try {
      const next = await api.channels(); if (!shown || requestVersion !== version) return;
      model = next; listFailure = undefined;
      const approvals = new Set(model.approvals.map(item => item.id)); for (const id of drafts.keys()) if (!approvals.has(id)) drafts.delete(id);
      if (filter && !unique([...model.connections.map(c => c.platform), ...model.sessions.map(platformFor)]).includes(filter)) filter = '';
      if (selected && !current()) focusChat('', false);
      renderHealth(); renderChannelConfigs(); renderFilters(); renderRows();
      if (!selected && canAutoSelect && !narrow && !search.value) {
        const first = sortedChats()[0]; if (first) focusChat(first.id, false);
      }
      if (selected) void loadDetail(); else renderThread();
      if (dialog.open && manageMode === 'list') renderManagement();
    } catch (cause) {
      if (!shown || requestVersion !== version) return;
      listFailure = cause; showError(cause); renderHealth(); renderRows();
    } finally { refreshPending = false; if (refreshAgain) { refreshAgain = false; reloadSoon(); } }
  }
  function markAttention(pending) {
    nav.dataset.attention = String(pending);
    nav.setAttribute('aria-label', pending ? t('title') + ' · ' + t('waitApproval') : t('title'));
  }
  function renderHealth() {
    const active = model.connections.filter(item => item.status === 'listening').length;
    const problems = model.connections.some(item => item.status === 'error');
    const connecting = model.connections.some(item => item.status === 'connecting');
    const label = listFailure ? t('problem') : problems ? t('error') : active ? t('listeningCount', inc(active), inc(model.connections.length)) : connecting ? t('connecting') : t(model.connections.length ? 'stopped' : 'noConnection');
    if (health.textContent !== label) health.textContent = label;
    health.dataset.health = problems || listFailure ? 'error' : active ? 'listening' : connecting ? 'connecting' : 'idle';
  }
  function chatRows() {
    return (model.chat || []).filter(item => item.role === 'assistant' && (!filter || item.platform === filter)).map(item => ({
      id: 'chat:' + item.id,
      sessionId: item.sessionId,
      title: identity.name,
      preview: item.content,
      updatedAt: item.time,
      platform: item.platform,
      channelName: item.channelName,
      chatMessageId: item.id,
    })).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  }
  function sortedChats() {
    const query = search.value.trim().toLocaleLowerCase(locale());
    const source = chatMode ? chatRows() : model.sessions;
    return source.filter(item => {
      if (!chatMode && filter && platformFor(item) !== filter) return false;
      if (!query) return true;
      return [item.title, item.preview, platformName(platformFor(item)), item.channelName, connectionFor(item)?.name]
        .some(value => String(value || '').toLocaleLowerCase(locale()).includes(query));
    }).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')) || a.id.localeCompare(b.id));
  }
  function renderFilters() {
    const platforms = unique([...model.connections.map(item => item.platform), ...model.sessions.map(platformFor)]);
    platforms.sort((a, b) => platformName(a).localeCompare(platformName(b), locale()));
    const sig = JSON.stringify([locale(), filter, chatMode, platforms]); if (filters.dataset.signature === sig) return;
    const focused = filters.contains(document.activeElement) ? document.activeElement.dataset.platform : null;
    filters.dataset.signature = sig;
    const all = button('all', '', () => { chatMode = false; filter = ''; list.scrollTop = 0; listScroll = 0; renderFilters(); renderRows(); }); all.dataset.platform = ''; all.setAttribute('aria-pressed', String(!filter && !chatMode));
    const chat = button('chat', 'messages-square', () => { chatMode = true; filter = ''; list.scrollTop = 0; listScroll = 0; renderFilters(); renderRows(); }); chat.dataset.platform = '__chat'; chat.setAttribute('aria-pressed', String(chatMode));
    filters.replaceChildren(all, chat, ...platforms.map(id => {
      const b = el('button', 'channel-platform'); b.type = 'button'; b.dataset.platform = id;
      b.setAttribute('aria-label', platformName(id)); b.title = platformName(id); b.setAttribute('aria-pressed', String(filter === id));
      b.append(platformGlyph(id), el('span', '', platformName(id))); b.onclick = () => { chatMode = false; selectFilter(id); }; return b;
    }));
    if (focused != null) [...filters.children].find(b => b.dataset.platform === focused)?.focus({ preventScroll: true });
    icons();
  }
  function selectFilter(id) {
    if (filter === id) return;
    filter = id; list.scrollTop = 0; listScroll = 0; renderFilters(); renderRows();
  }
  function renderRows() {
    const rows = sortedChats(), waiting = new Set(model.approvals.map(item => item.sessionId));
    const sig = JSON.stringify([locale(), chatMode, rows.map(item => [item.id, item.status, item.title, item.preview, item.updatedAt, platformFor(item), waiting.has(item.id)]), selected, search.value, filter, !!listFailure, model.connections.length, identity.name]);
    if (sig === rowsSig) return;
    rowsSig = sig;
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.session : null, top = list.scrollTop;
    const listBox = list.getBoundingClientRect();
    const anchor = top > 8 && [...list.children].find(row => row.dataset.session && row.getBoundingClientRect().bottom > listBox.top);
    const offset = anchor ? anchor.getBoundingClientRect().top - listBox.top : 0;
    count.textContent = inc(rows.length); count.setAttribute('aria-label', t('overview') + ': ' + count.textContent);
    if (!rows.length) {
      if (listFailure) empty(list, 'problem', null, button('again', 'refresh-cw', () => { clearError(); void refresh(); }));
      else if (filter || search.value.trim()) empty(list, 'noResults');
      else empty(list, model.connections.length ? 'empty' : 'noConnection', model.connections.length ? 'waitForMessage' : 'addFirst', model.connections.length ? null : button('add', 'plus', () => openEditor()));
    } else {
      const fragment = document.createDocumentFragment();
      for (const item of rows) {
        const row = el('button', 'channel-row'); row.type = 'button'; row.dataset.session = item.id;
        if (item.id === selected) row.setAttribute('aria-current', 'true');
        const body = el('span', 'channel-row-copy'), heading = el('span', 'channel-row-top'), bottom = el('span', 'channel-row-bottom');
        const status = chatMode ? 'complete' : sessionStatus(item), title = el('strong', 'channel-ellipsis', chatMode ? identity.name : inboxTitle(item));
        title.title = item.title; heading.append(title, date(item.updatedAt, true));
        bottom.append(el('span', 'channel-ellipsis', (item.preview || '').replace(/\s+/g, ' ')));
        if (chatMode) {
          const source = el('small', 'channel-row-source', `${platformName(platformFor(item))}${item.channelName ? ' · ' + item.channelName : ''}`);
          source.title = source.textContent; bottom.prepend(source);
        }
        if (status !== 'complete') { const flag = el('span', 'channel-row-status', t(status)); flag.dataset.status = status; flag.title = flag.textContent; bottom.append(flag); }
        row.setAttribute('aria-label', [chatMode ? identity.name : item.title, platformName(platformFor(item)), item.channelName, status !== 'complete' && t(status)].filter(Boolean).join(' · '));
        body.append(heading, bottom); row.append(platformGlyph(platformFor(item)), body);
        row.onclick = () => focusChat(chatMode ? item.sessionId : item.id, true); fragment.append(row);
      }
      list.replaceChildren(fragment);
    }
    list.scrollTop = top;
    const sameRow = anchor && findRow(anchor.dataset.session);
    if (sameRow && list.clientHeight) list.scrollTop += sameRow.getBoundingClientRect().top - listBox.top - offset;
    if (focused) (findRow(focused) || list).focus({ preventScroll: true });
    updateHint(); icons();
  }
  const findRow = id => [...list.querySelectorAll('[data-session]')].find(item => item.dataset.session === id);
  function updateHint() { listHint.dataset.scroll = String(list.scrollHeight > list.clientHeight + 2); }
  function focusChat(id, user) {
    if (id === selected && id) {
      if (user) { canAutoSelect = false; listScroll = list.scrollTop; pane.dataset.view = 'thread'; updateResponsive(true); }
      return;
    }
    if (selected && scroller.clientHeight) scrollByChat.set(selected, scroller.scrollTop);
    if (user) { canAutoSelect = false; listScroll = list.scrollTop; }
    selected = id; selectionVersion++; detail = undefined; earlier = []; selectedBefore = undefined;
    transcriptSig = approvalsSig = ''; activityHost.replaceChildren(); approvalHost.replaceChildren();
    pane.dataset.view = id && (user || !narrow) ? 'thread' : 'list';
    renderRows(); renderThread(); updateResponsive(user);
    if (id) void loadDetail(true);
  }
  function goBack() {
    pane.dataset.view = 'list'; updateResponsive(false); list.scrollTop = listScroll;
    (findRow(selected) || search).focus({ preventScroll: true });
  }
  function updateResponsive(focus = false) {
    const wasNarrow = narrow; narrow = pane.clientWidth < 600;
    pane.dataset.narrow = String(narrow);
    if (!narrow && wasNarrow && !selected && shown && canAutoSelect) {
      const first = sortedChats()[0]; if (first) focusChat(first.id, false);
    }
    if (focus && narrow && pane.dataset.view === 'thread') threadHead.querySelector('.channel-back')?.focus({ preventScroll: true });
    if (!narrow || pane.dataset.view !== 'thread') updateHint();
  }
  let detailSeq = 0;
  async function loadDetail(force = false) {
    const id = selected, version = selectionVersion, request = ++detailSeq;
    if (!id) return;
    try {
      const next = await api.channelDetail(id);
      if (!shown || selected !== id || version !== selectionVersion || request !== detailSeq) return;
      if (detail && detail.messageCount < next.messageCount && (earlier.length || selectedBefore !== undefined) && detail.before !== next.before) {
        earlier.push(...detail.messages.slice(0, (next.before || 0) - (detail.before || 0)));
      }
      detail = next; if (!earlier.length) selectedBefore = next.before;
      renderThread(force);
    } catch (cause) {
      if (!shown || version !== selectionVersion || request !== detailSeq) return;
      showError(cause); if (!detail) empty(messagesHost, 'problem', null, button('again', 'refresh-cw', () => loadDetail(true)));
    }
  }
  async function loadEarlier() {
    const version = selectionVersion, next = await api.channelDetail(selected, { before: selectedBefore });
    if (!shown || version !== selectionVersion) return;
    const height = scroller.scrollHeight, top = scroller.scrollTop;
    earlier = [...next.messages, ...earlier]; selectedBefore = next.before; renderThread(false, true);
    scroller.scrollTop = top + scroller.scrollHeight - height;
    if (document.activeElement === document.body) (messagesHost.querySelector('button[data-channel-focus="more"]') || scroller).focus({ preventScroll: true });
  }
  function resource(file, sessionId, status = true) {
    const value = el('div', 'channel-file'); value.dataset.file = file.id;
    const info = el('div', 'channel-file-copy');
    const size = new Intl.NumberFormat(locale(), { style: 'unit', unit: file.size >= 1048576 ? 'megabyte' : 'kilobyte', maximumFractionDigits: 1 }).format(file.size >= 1048576 ? file.size / 1048576 : Math.max(.1, file.size / 1024));
    const name = el('strong', 'channel-ellipsis', file.name); name.title = file.name;
    info.append(name, el('small', 'channel-ellipsis', status ? `${size} · ${t(file.status === 'received' ? 'received' : file.status === 'sent' ? 'sent' : file.status === 'failed' ? 'notSent' : 'pending')}` : size));
    value.append(glyph(canImage(file) ? 'image' : 'file-text', 'channel-symbol'), info);
    if (canImage(file)) {
      const view = button('preview', 'maximize-2', null, { plain: true });
      view.onclick = bindError(view, showError, async () => {
        const src = await api.channelAttachment(sessionId, file.id, 'preview');
        if (shown && view.isConnected) window.imageView.open(src, file.name, { localizeControls: true });
      });
      value.append(view);
      if (status && file.size <= 2 * 1024 * 1024) {
        const preview = el('button', 'channel-file-image'); preview.type = 'button'; preview.dataset.ctLabel = 'preview'; setLabel(preview, 'preview');
        preview.onclick = () => view.click(); const image = el('img'); image.alt = '';
        preview.append(image); preview.hidden = true; value.prepend(preview);
        const observer = new IntersectionObserver(entries => {
          if (!entries.some(entry => entry.isIntersecting)) return;
          observer.disconnect();
          image.onload = () => {
            if (!preview.isConnected) return;
            const pinned = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 60;
            preview.hidden = false; if (pinned) scroller.scrollTop = scroller.scrollHeight;
          };
          api.channelAttachment(sessionId, file.id, 'preview').then(src => { if (image.isConnected) image.src = src; }).catch(() => {});
        }, { root: scroller, rootMargin: '120px' });
        observer.observe(value); previewObservers.push(observer);
      }
    }
    const save = button('saveAs', 'download', null, { plain: true });
    save.onclick = bindError(save, showError, () => api.channelAttachment(sessionId, file.id, 'save')); value.append(save);
    return value;
  }
  let previewObservers = [];
  function renderThread(force = false, prepend = false) {
    const item = current(), connection = connectionFor(item);
    if (!item) {
      threadHead.hidden = threadFoot.hidden = approvalHost.hidden = activityHost.hidden = true;
      previewObservers.forEach(observer => observer.disconnect()); previewObservers = [];
      empty(messagesHost, 'choose'); return;
    }
    const bridge = window.channelBridgeDialog?.forChannel(item.id);
    const status = sessionStatus(item), platform = platformFor(item), headKey = JSON.stringify([locale(), item.id, item.title, platform, connection?.transport, connection?.execution, bridge]);
    threadHead.hidden = threadFoot.hidden = false;
    if (threadHead.dataset.signature !== headKey) {
      threadHead.dataset.signature = headKey;
      const focused = threadHead.contains(document.activeElement) && document.activeElement.dataset.channelFocus;
      const back = button('back', 'arrow-left', goBack, { plain: true, className: 'channel-back' });
      const name = el('h2', 'channel-ellipsis', inboxTitle(item)); name.title = item.title;
      const meta = el('div', 'channel-identity'); meta.append(name, el('span', 'channel-ellipsis', `${platformName(platform)}${connection ? ' · ' + t(connection.transport) : ''}`));
      const mode = el('span', 'channel-mode', t(connection?.execution || 'missingConnection'));
      threadHead.replaceChildren(back, platformGlyph(platform), meta, mode, button('details', 'info', () => openDetails(), { plain: true }));
      if (bridge) threadHead.insertBefore(button('bridgeTitle', 'link-2', () => window.channelBridgeDialog.open(bridge.desktopId), { plain: true }), mode);
      if (focused) threadHead.querySelector(`[data-channel-focus="${focused}"]`)?.focus({ preventScroll: true });
      icons();
    }
    const entries = detail ? [...earlier, ...detail.messages] : [];
    const sig = JSON.stringify([locale(), item.id, Boolean(detail), selectedBefore, entries.map(message => [message.id, message.role, message.content, message.time, message.source, message.mediaErrors, message.attachments?.map(({ id, status }) => [id, status])])]);
    if (sig !== transcriptSig) {
      transcriptSig = sig;
      const nearEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 70, top = scroller.scrollTop;
      const focusNode = messagesHost.contains(document.activeElement) ? document.activeElement : null;
      const focusKey = focusNode?.dataset?.channelFocus, focusFile = focusNode?.closest('[data-file]')?.dataset.file;
      previewObservers.forEach(observer => observer.disconnect()); previewObservers = [];
      if (!detail) empty(messagesHost, 'loaded');
      else {
        const nodes = [];
        if (selectedBefore !== undefined) {
          const more = button('more', 'history', null, { className: 'channel-load-earlier' }); more.onclick = bindError(more, showError, loadEarlier); nodes.push(more);
        }
        let previousDay = '';
        for (const message of entries) {
          const when = new Date(message.time || NaN);
          if (Number.isFinite(when.getTime()) && when.toDateString() !== previousDay) {
            previousDay = when.toDateString(); nodes.push(el('div', 'channel-day', new Intl.DateTimeFormat(locale(), { dateStyle: 'long' }).format(when)));
          }
          const group = el('article', 'channel-message'); group.dataset.role = message.role;
          const info = el('div', 'channel-message-meta');
          if (message.role === 'assistant') info.append(avatarNode());
          const author = el('span', 'channel-author'); author.append(el('strong', '', message.role === 'user' ? t('incoming') : identity.name));
          info.append(author);
          const origin = message.source;
          if (origin?.kind === 'message-channel') {
            const marker = el('span', 'channel-source-mark');
            marker.append(glyph(platformIcons[origin.platform] || 'radio-tower', 'channel-source-icon'), el('span', '', `${platformName(origin.platform)} · ${origin.channelName || ''}`.replace(/ · $/, '')));
            marker.title = [platformName(origin.platform), origin.channelId, origin.threadId, origin.senderId].filter(Boolean).join(' · ');
            marker.setAttribute('aria-label', marker.title); info.append(marker);
          }
          info.append(date(message.time, true)); group.append(info);
          if (message.content) group.append(el('div', 'channel-bubble', message.content));
          for (const file of message.attachments || []) group.append(resource(file, item.id));
          for (const file of message.mediaErrors || []) group.append(el('p', 'channel-error', `${file.name} · ${errorText(file.error)}`));
          nodes.push(group);
        }
        messagesHost.replaceChildren(...nodes);
        if (!prepend) scroller.scrollTop = force ? scrollByChat.get(item.id) ?? scroller.scrollHeight : nearEnd ? scroller.scrollHeight : top;
        if (focusKey) {
          const target = focusFile ? [...messagesHost.querySelectorAll('[data-file]')].find(n => n.dataset.file === focusFile) : messagesHost;
          target?.querySelector(`[data-channel-focus="${focusKey}"]`)?.focus({ preventScroll: true });
        }
        icons();
      }
    }
    renderApprovals(item.id);
    const logs = detail?.activities || [], activitySig = JSON.stringify([locale(), item.id, logs]);
    if (activityHost.dataset.signature !== activitySig) {
      activityHost.dataset.signature = activitySig;
      const open = activityHost.querySelector('details')?.open, focused = activityHost.contains(document.activeElement);
      activityHost.hidden = !logs.length;
      activityHost.replaceChildren();
      if (logs.length) {
        const log = el('details', 'channel-log'); log.open = Boolean(open); log.append(labelText('summary', '', 'log'));
        for (const activity of logs) {
          const row = el('div', 'channel-log-entry'); row.append(el('strong', '', activity.name), el('pre', '', `${activity.result || ''}`)); log.append(row);
        }
        activityHost.append(log); if (focused) log.querySelector('summary').focus({ preventScroll: true });
      }
    }
    const footKey = JSON.stringify([locale(), status, item.error, item.canRetryReply, item.pendingReplies]);
    if (threadFoot.dataset.signature !== footKey) {
      const focused = threadFoot.contains(document.activeElement) && document.activeElement.dataset.channelFocus;
      threadFoot.dataset.signature = footKey;
      const note = el('div', 'channel-foot-note'), danger = ['failed', 'interrupted', 'notSent'].includes(status);
      note.append(glyph(danger ? 'circle-alert' : 'info'), el('span', '', item.error ? errorText(item.error) : t('quiet')));
      if (item.pendingReplies) note.append(el('small', '', t('pendingCount', inc(item.pendingReplies))));
      if (danger) note.dataset.danger = 'true';
      threadFoot.replaceChildren(note);
      if (item.canRetryReply) { const retry = button('retry', 'rotate-ccw', null); retry.onclick = bindError(retry, showError, async () => { clearError(); await api.retryChannel(item.id); await refresh(); }); threadFoot.append(retry); }
      if (focused) (threadFoot.querySelector(`[data-channel-focus="${focused}"]`) || scroller).focus({ preventScroll: true });
      icons();
    }
  }
  function renderApprovals(id) {
    const approvals = model.approvals.filter(item => item.sessionId === id);
    const signature = JSON.stringify([locale(), approvals]); if (approvalsSig === signature) return;
    approvalsSig = signature;
    const oldFocus = approvalHost.contains(document.activeElement) ? document.activeElement : null;
    const focusId = oldFocus?.closest('[data-approval]')?.dataset.approval, focusKey = oldFocus?.dataset.channelFocus;
    const cursor = oldFocus?.tagName === 'TEXTAREA' ? [oldFocus.selectionStart, oldFocus.selectionEnd] : null;
    const nearEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 70;
    approvalHost.hidden = !approvals.length;
    approvalHost.replaceChildren();
    for (const approval of approvals) {
      const payload = approval.payload, question = payload.type === 'question', delivery = payload.type === 'delivery';
      const view = el('section', 'channel-request'); view.dataset.approval = approval.id;
      const head = el('div', 'channel-request-head'); head.append(glyph(delivery ? 'paperclip' : question ? 'circle-help' : 'shield-check'), labelText('strong', '', delivery ? 'approveFile' : question ? 'question' : 'waitApproval')); view.append(head);
      if (delivery) {
        const dest = payload.destination || {};
        view.append(el('p', '', t('fileDestination', [platformName(platformFor(current())), dest.channelId, dest.threadId, dest.senderId].filter(Boolean).join(' / '))), resource(payload.file, id, false));
      } else if (!question) {
        if (payload.tool) view.append(el('p', 'channel-tool-id', payload.tool));
        if (Object.keys(payload.arguments || {}).length) view.append(el('pre', '', JSON.stringify(payload.arguments, null, 2)));
      } else view.append(el('p', '', payload.question));
      const actions = el('div', 'channel-actions');
      const draft = drafts.get(approval.id) || { text: '', selected: [] }; drafts.set(approval.id, draft);
      const allow = button(question ? 'answer' : 'approve', 'check', null, { className: 'channel-primary' });
      const send = approved => async () => {
        actions.inert = true;
        try { await api.answerChannel(approval.id, { approved, text: approved ? draft.text : '', selected: approved ? draft.selected : [] }); drafts.delete(approval.id); await refresh(); }
        finally { actions.inert = false; }
      };
      allow.onclick = bindError(allow, showError, send(true));
      if (question) {
        const sync = () => { allow.disabled = !draft.text.trim() && !draft.selected.length; };
        for (const [index, option] of (payload.options || []).entries()) {
          const row = el('label', 'channel-answer-option'), input = el('input'); input.type = payload.multiple ? 'checkbox' : 'radio'; input.name = approval.id; input.checked = draft.selected.includes(option); input.dataset.channelFocus = 'option-' + index;
          input.onchange = () => { draft.selected = payload.multiple ? input.checked ? [...draft.selected, option] : draft.selected.filter(x => x !== option) : [option]; sync(); };
          row.append(input, el('span', '', option)); view.append(row);
        }
        const input = el('textarea', 'channel-field-input'); input.dataset.channelFocus = 'answer-input'; input.rows = 2; input.maxLength = 8000; input.value = draft.text; input.setAttribute('aria-label', t('answer')); input.placeholder = t('answer');
        input.oninput = () => { draft.text = input.value; sync(); }; view.append(input); sync();
      }
      const deny = button('deny', 'x', null); deny.onclick = bindError(deny, showError, send(false));
      actions.append(deny, allow); view.append(actions); approvalHost.append(view);
    }
    const focusApproval = [...approvalHost.children].find(row => row.dataset.approval === focusId);
    const next = focusKey && focusApproval?.querySelector(`[data-channel-focus="${focusKey}"]`);
    if (next) { next.focus({ preventScroll: true }); if (cursor) next.setSelectionRange(...cursor); }
    else if (oldFocus) scroller.focus({ preventScroll: true });
    if (nearEnd && approvals.length) scroller.scrollTop = scroller.scrollHeight;
    icons();
  }
  function setDialog(mode, title) {
    if (!dialog.open) { modalFocus = document.activeElement; dialog.showModal(); }
    manageMode = mode; dialog.querySelector('h2').dataset.ct = title; dialog.querySelector('h2').textContent = t(title);
    setError(dialogError);
    return dialog.querySelector('.channel-dialog-body');
  }
  function renderChannelConfigs() {
    if (!configList) return;
    const signature = JSON.stringify([locale(), model.platforms.map(item => item.id), model.connections.map(({ id, name, platform, status, enabled, error }) => [id, name, platform, status, enabled, error])]);
    if (configList.dataset.signature === signature) return;
    configList.dataset.signature = signature;
    const fragment = document.createDocumentFragment();
    for (const item of model.connections) {
      const row = el('button', 'channel-config-row'); row.type = 'button'; row.dataset.connection = item.id;
      row.append(platformGlyph(item.platform));
      const copy = el('span', 'channel-config-copy');
      copy.append(el('strong', 'channel-ellipsis', item.name), el('small', 'channel-ellipsis', `${platformName(item.platform)} · ${t(item.status)}`));
      row.append(copy);
      if (item.status === 'listening') row.dataset.health = 'listening';
      if (item.error) row.title = errorText(item.error);
      row.onclick = () => openEditor(item);
      fragment.append(row);
    }
    const configured = new Set(model.connections.map(item => item.platform));
    for (const platform of model.platforms.filter(item => !configured.has(item.id))) {
      const row = el('button', 'channel-config-row channel-config-unset'); row.type = 'button';
      row.append(platformGlyph(platform.id));
      const copy = el('span', 'channel-config-copy');
      copy.append(el('strong', 'channel-ellipsis', platformName(platform.id)), el('small', 'channel-ellipsis', t('unconfigured')));
      row.append(copy); row.onclick = () => openEditor({ platform: platform.id, name: platform.name, hasToken: false });
      fragment.append(row);
    }
    const add = button('add', 'plus', () => openEditor(), { plain: true, className: 'channel-config-add' });
    add.title = t('add'); add.setAttribute('aria-label', t('add'));
    fragment.append(add);
    configList.replaceChildren(fragment);
    icons();
  }
  // Channel configuration lives in the sidebar. Keep this helper as the
  // editor's close path for older callers, without reopening a management UI.
  function openManage() { if (dialog.open) dialog.close(); renderChannelConfigs(); }
  function renderManagement() {
    const signature = JSON.stringify([locale(), model.connections.map(({ id, name, platform, execution, status, error }) => [id, name, platform, execution, status, error])]);
    if (managementSig === signature) return;
    managementSig = signature;
    const body = dialog.querySelector('.channel-dialog-body'), oldFocus = body.contains(document.activeElement) ? document.activeElement : null;
    const focusId = oldFocus?.closest('[data-connection]')?.dataset.connection, focusKey = oldFocus?.dataset?.channelFocus;
    const add = button('add', 'plus', () => openEditor(), { className: 'channel-primary' });
    const actions = el('div', 'channel-actions'); actions.append(add);
    const collection = el('div', 'channel-connections');
    for (const item of model.connections) {
      const row = el('article', 'channel-connection'); row.dataset.connection = item.id;
      const heading = el('div', 'channel-connection-top'), labels = el('div', 'channel-identity');
      const title = el('strong', 'channel-ellipsis', item.name); title.title = item.name;
      labels.append(title, el('small', '', `${platformName(item.platform)} · ${t(item.transport)} · ${t(item.execution)}`));
      const badge = el('span', 'channel-health', t(item.status)); badge.dataset.health = item.status;
      heading.append(platformGlyph(item.platform), labels, badge); row.append(heading);
      if (item.error) row.append(el('p', 'channel-error', errorText(item.error)));
      const controls = el('div', 'channel-actions');
      const toggle = button(item.enabled ? 'stop' : 'connect', item.enabled ? 'pause' : 'plug', null);
      toggle.onclick = bindError(toggle, showError, async () => { model = await api.enableChannel(item.id, !item.enabled); renderManagement(); await refresh(); });
      const edit = button('edit', 'pencil', () => openEditor(item)); edit.disabled = item.enabled;
      if (item.enabled) edit.title = t('needsStop');
      controls.append(toggle, edit, button('remove', 'trash-2', () => openRemove(item)));
      row.append(controls); collection.append(row);
    }
    if (!model.connections.length) collection.append(labelText('p', 'channel-muted', 'noConnection'));
    body.replaceChildren(actions, collection);
    if (oldFocus) {
      const row = focusId ? [...collection.children].find(n => n.dataset.connection === focusId) : body;
      (row?.querySelector(`[data-channel-focus="${focusKey}"]`) || row?.querySelector('button:not(:disabled)') || add).focus({ preventScroll: true });
    } else add.focus({ preventScroll: true });
    icons();
  }
  function openEditor(item) {
    if (!model.platforms.length) { void refresh().then(() => { if (shown && model.platforms.length) openEditor(item); }); return; }
    const existing = Boolean(item?.id);
    const body = setDialog('form', existing ? 'edit' : 'add'), form = el('form', 'channel-form');
    // Keep native field constraints, but use app-language copy instead of OS/browser bubbles.
    form.noValidate = true;
    const field = (key, input) => { const row = el('label', 'field'); row.append(labelText('span', '', key), input); form.append(row); return row; };
    const input = (name, value = '', type = 'text') => { const field = el('input'); field.name = name; field.type = type; field.value = value; field.spellcheck = false; field.autocomplete = 'off'; return field; };
    const name = input('name', item?.name), select = el('select'); select.name = 'platform'; select.setAttribute('data-native-select', '');
    for (const platform of model.platforms) { const option = el('option', '', platformName(platform.id)); option.value = platform.id; option.dataset.platformName = platform.id; select.append(option); }
    select.value = item?.platform || model.platforms[0]?.id;
    name.maxLength = 80; field('platform', select); field('name', name);
    const token = input('token', '', 'password'); token.maxLength = 4096; token.required = !item?.hasToken;
    if (item?.hasToken) { token.placeholder = t('tokenSaved'); token.dataset.ctPlaceholder = 'tokenSaved'; }
    field('token', token);
    const channelId = input('channelId', item?.channelId); channelId.maxLength = 200; field('channelId', channelId);
    const senders = input('allowedSenders', item?.allowedSenders?.join(', ')); senders.required = true; field('senders', senders).append(labelText('small', 'channel-muted', 'sendersHint'));
    const bridge = input('bridgeUrl', item?.bridgeUrl, 'url'), bridgeField = field('bridgeUrl', bridge);
    const media = input('bridgeAttachments', '', 'checkbox'); media.checked = Boolean(item?.bridgeAttachments);
    const mediaField = el('label', 'check-row'); mediaField.append(media, labelText('span', '', 'bridgeMedia')); form.append(mediaField);
    const mode = el('select'); mode.name = 'execution'; mode.setAttribute('data-native-select', '');
    for (const key of ['plan', 'execute']) { const option = labelText('option', '', key); option.value = key; mode.append(option); }
    mode.value = item?.execution || 'plan'; field('mode', mode);
    const note = el('p', 'channel-muted'), platformNote = el('p', 'channel-muted'); form.append(note, platformNote);
    function sync() {
      const id = select.value, bridged = port(id, model.platforms)?.transport === 'bridge';
      bridgeField.hidden = mediaField.hidden = !bridged; bridge.required = bridged; bridge.disabled = !bridged;
      channelId.required = id === 'discord' || id === 'slack';
      note.dataset.ct = bridged ? 'bridgeHint' : 'nativeHint'; note.textContent = t(note.dataset.ct);
      platformNote.hidden = id !== 'discord' && id !== 'slack';
      if (!platformNote.hidden) { platformNote.dataset.ct = id === 'discord' ? 'discordHint' : 'slackHint'; platformNote.textContent = t(platformNote.dataset.ct); }
    }
    let invalidField;
    function clearValidation() {
      if (!invalidField) return;
      invalidField.removeAttribute('aria-invalid'); invalidField.removeAttribute('aria-describedby');
      invalidField = undefined; setError(dialogError);
    }
    form.oninput = event => { if (event.target === invalidField) clearValidation(); };
    select.onchange = () => { clearValidation(); sync(); }; sync();
    const actions = el('div', 'channel-actions'), save = button('save', 'check', null, { className: 'channel-primary' }); save.type = 'submit';
    if (existing) {
      const toggle = button(item.enabled ? 'stop' : 'connect', item.enabled ? 'pause' : 'plug', null);
      toggle.onclick = bindError(toggle, showError, async () => { model = await api.enableChannel(item.id, !item.enabled); dialog.close(); await refresh(); });
      const remove = button('remove', 'trash-2', null);
      remove.onclick = () => openRemove(item);
      actions.append(toggle, remove);
    }
    actions.append(button('cancel', '', openManage), save); form.append(actions); body.replaceChildren(form);
    const submit = bindError(save, showError, async () => {
      const data = Object.fromEntries(new FormData(form)); data.bridgeAttachments = media.checked;
      if (existing) data.id = item.id;
      model = await api.saveChannel(data); openManage(); await refresh();
    });
    form.onsubmit = event => {
      event.preventDefault();
      if (save.disabled) return;
      clearValidation();
      const invalid = [[token, 'tokenError'], [channelId, select.value === 'discord' ? 'discordHint' : 'slackId'], [senders, 'sendersError'], [bridge, 'urlError']]
        .find(([field]) => field.willValidate && !field.validity.valid);
      if (invalid) {
        const [field, key] = invalid; invalidField = field;
        setError(dialogError, key);
        field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', dialogError.id);
        field.focus(); return;
      }
      setError(dialogError); void submit();
    };
    select.focus({ preventScroll: true }); icons();
  }
  function openRemove(item) {
    const body = setDialog('remove', 'remove'), row = el('div', 'channel-actions'), remove = button('confirmRemove', 'trash-2', null);
    remove.onclick = bindError(remove, showError, async () => { model = await api.removeChannel(item.id); openManage(); await refresh(); });
    const cancel = button('cancel', '', openManage); row.append(cancel, remove);
    body.replaceChildren(el('strong', '', item.name), labelText('p', 'channel-muted', 'removeNote'), row); cancel.focus({ preventScroll: true }); icons();
  }
  function renderDetails() {
    const item = current(); if (!item) return;
    const body = dialog.querySelector('.channel-dialog-body'), connection = connectionFor(item), rows = el('dl', 'channel-detail-list');
    const append = (label, text) => { rows.append(labelText('dt', '', label), el('dd', '', text)); };
    append('platform', platformName(platformFor(item))); append('mode', t(connection?.execution || 'missingConnection'));
    body.replaceChildren(el('strong', '', item.title), rows, el('p', '', t('pendingCount', inc(item.pendingReplies || 0))), labelText('p', 'channel-muted', 'quiet'));
  }
  function openDetails() { setDialog('details', 'details'); renderDetails(); }
  function setup(entry) {
    nav = entry; if (host) return;
    nav.translate = false;
    setLabel(nav, 'title'); nav.querySelector('span').textContent = t('title');
    host = document.querySelector('#channelWorkspace'); host.translate = false; host.setAttribute('aria-labelledby', 'channelWorkspaceTitle');
    const header = el('header', 'channel-work-head'), title = el('div', 'channel-work-title');
    const heading = labelText('h1', '', 'title'); heading.id = 'channelWorkspaceTitle';
    title.append(heading);
    const actions = el('div', 'channel-work-actions'); health = el('span', 'channel-health'); health.setAttribute('role', 'status');
    title.append(health); actions.append(button('close', 'x', () => close(), { plain: true }));
    header.append(title, actions);
    listError = el('div', 'channel-error channel-banner'); listError.setAttribute('role', 'alert'); listError.hidden = true;
    pane = el('div', 'channel-inbox'); pane.dataset.view = 'list';
    const listPane = el('section', 'channel-list-pane'), configHeading = el('div', 'channel-config-heading');
    configHeading.append(labelText('h2', '', 'channelConfig'));
    configList = el('div', 'channel-config-list');
    listPane.append(configHeading, configList);
    const headingList = el('div', 'channel-list-heading');
    const subtitle = labelText('h2', '', 'overview'); subtitle.id = 'channelChatsTitle'; count = el('span', 'channel-count'); headingList.append(subtitle, count);
    filters = el('div', 'channel-filters'); filters.tabIndex = 0; filters.setAttribute('role', 'group'); filters.dataset.ctLabel = 'filter';
    const searchBox = el('label', 'channel-search'); search = el('input'); search.type = 'search'; search.autocomplete = 'off'; search.spellcheck = false; search.dataset.ctLabel = 'search';
    searchBox.append(glyph('search'), search); search.oninput = () => { list.scrollTop = 0; listScroll = 0; renderRows(); };
    const sort = el('div', 'channel-sort'); sort.append(glyph('arrow-down-wide-narrow'), labelText('span', '', 'recent'));
    list = el('div', 'channel-list'); list.id = 'channelChats'; list.tabIndex = 0; list.setAttribute('role', 'region'); list.setAttribute('aria-labelledby', subtitle.id);
    listHint = el('div', 'channel-list-hint'); listHint.append(glyph('mouse'), labelText('span', '', 'scroll'));
    headingList.append(sort);
    listPane.append(searchBox, filters, headingList, list, listHint); listPane.setAttribute('aria-labelledby', subtitle.id);
    const thread = el('section', 'channel-thread'); thread.dataset.ctLabel = 'thread';
    threadHead = el('header', 'channel-thread-head'); scroller = el('div', 'channel-transcript'); scroller.id = 'channelTranscript'; scroller.tabIndex = 0; scroller.dataset.ctLabel = 'thread';
    messagesHost = el('div', 'channel-messages'); approvalHost = el('div', 'channel-approvals'); approvalHost.setAttribute('aria-live', 'polite'); activityHost = el('div', 'channel-activities');
    scroller.append(messagesHost, approvalHost, activityHost); threadFoot = el('footer', 'channel-thread-foot'); thread.append(threadHead, scroller, threadFoot);
    pane.append(listPane, thread); host.append(header, listError, pane);
    dialog = el('dialog', 'agent-hub channel-dialog'); dialog.id = 'channelDialog'; dialog.translate = false; dialog.setAttribute('aria-labelledby', 'channelDialogTitle');
    const dialogHead = el('header'), dialogTitle = el('h2'); dialogTitle.id = 'channelDialogTitle';
    dialogHead.append(dialogTitle, button('close', 'x', () => dialog.close(), { plain: true, className: 'hub-close' }));
    dialogError = el('p', 'channel-error channel-dialog-error'); dialogError.id = 'channelDialogError';
    dialogError.setAttribute('role', 'alert'); dialogError.hidden = true;
    dialog.append(dialogHead, el('section', 'channel-dialog-body'), dialogError); document.querySelector('#app').append(dialog);
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      manageMode = ''; setError(dialogError);
      if (shown) (modalFocus?.isConnected && modalFocus.getClientRects().length ? modalFocus : configList?.querySelector('button')).focus({ preventScroll: true });
    });
    const localeWatch = new MutationObserver(() => {
      setLabel(nav, 'title'); markAttention(nav.dataset.attention === 'true'); nav.querySelector('span').textContent = t('title'); labels(); labels(dialog);
      for (const node of dialog.querySelectorAll('[data-platform-name]')) node.textContent = platformName(node.dataset.platformName);
      for (const node of dialog.querySelectorAll('[data-ct-placeholder]')) node.placeholder = t(node.dataset.ctPlaceholder);
      window.imageView?.localizeControls();
      if (!shown) return;
      renderHealth(); renderChannelConfigs(); renderFilters(); renderRows(); renderThread();
      if (dialog.open && manageMode === 'list') renderManagement();
      if (dialog.open && manageMode === 'details') renderDetails();
    });
    localeWatch.observe(caption, { attributes: true, attributeFilter: ['lang'] });
    const resize = new ResizeObserver(() => { if (shown) updateResponsive(); }); resize.observe(pane); resize.observe(list);
    let receivedAttention = false;
    api.onChannelsChanged?.(pending => { receivedAttention = true; markAttention(pending); reloadSoon(); });
    api.channelAttention?.().then(pending => { if (!receivedAttention) markAttention(pending); }).catch(() => {});
    labels(); labels(dialog); renderHealth(); renderChannelConfigs(); renderFilters(); renderRows(); renderThread();
  }
  function open() {
    if (!host || shown) return;
    window.marketplace?.close({ returnFocus: false });
    const approvalPopover = document.querySelector('#approvalMenu');
    if (approvalPopover && !approvalPopover.hidden) { approvalPopover.hidden = true; document.querySelector('#approvalBtn')?.setAttribute('aria-expanded', 'false'); }
    prevFocus = document.activeElement;
    shown = true; requestVersion++; host.hidden = false; document.querySelector('#workspaceShell').dataset.channelOpen = 'true';
    nav.setAttribute('aria-current', 'page'); canAutoSelect = !selected; clearError(); updateResponsive();
    renderHealth(); renderChannelConfigs(); renderRows(); renderThread(); (narrow && pane.dataset.view === 'thread' ? threadHead.querySelector('.channel-back') : search)?.focus({ preventScroll: true });
    void refresh();
  }
  function close({ returnFocus = true } = {}) {
    if (!shown) return false;
    shown = false; requestVersion++; clearTimeout(refreshTimer); refreshTimer = undefined;
    if (selected && scroller.clientHeight) scrollByChat.set(selected, scroller.scrollTop);
    if (dialog.open) dialog.close(); delete document.querySelector('#workspaceShell').dataset.channelOpen;
    host.hidden = true; nav.removeAttribute('aria-current');
    if (returnFocus) (prevFocus?.isConnected && prevFocus.getClientRects().length ? prevFocus : nav.getClientRects().length ? nav : document.querySelector('#navToggle'))?.focus({ preventScroll: true });
    return true;
  }
  document.addEventListener('keydown', event => {
    if (!visible() || dialog.open || document.querySelector('dialog[open]') || event.defaultPrevented || event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
      event.preventDefault(); if (narrow && pane.dataset.view === 'thread') goBack(); search.focus(); search.select();
    }
  });
  window.channelWorkspace = { initialize: setup, open, close, visible, setIdentity(value) {
    identity = { name: String(value?.name || 'Lunadeus').slice(0, 80), avatar: String(value?.avatar || '') };
    if (shown) { rowsSig = ''; transcriptSig = ''; renderRows(); renderThread(true); }
  }, refreshBridge() { if (shown) renderThread(); }, escape() {
    if (!visible()) return false;
    if (narrow && pane.dataset.view === 'thread') { goBack(); return true; }
    return close();
  } };
})();
