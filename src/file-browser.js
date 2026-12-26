let directoryView = null, directoryRefreshTimer, filePreviewVersion = 0;
async function openMessageFileReference(reference, source = active()) {
  const target = await api.resolveFileReference(source.id, reference);
  const item = await api.readProjectFile(source.id, target.relative);
  if (active()?.id !== source.id) return;
  workspacePanel.showItem(item, source, target);
}
function fileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  const unit = bytes < 1024 ** 2 ? 1 : bytes < 1024 ** 3 ? 2 : 3;
  return (bytes / 1024 ** unit).toFixed(1) + ' ' + ['B', 'KB', 'MB', 'GB'][unit];
}
async function fileAction(session, relative, action) {
  try { const result = await api.sessionFileAction(session.id, relative, action); if (result && action === 'export') notice('已导出'); }
  catch (error) { notice(error.message, true); }
}
function initializeDirectoryTools() {
  if ($('#directoryToolbar')) return;
  const drawer = $('#drawer');
  new MutationObserver(() => {
    if (directoryView?.pending) refreshSessionFiles(directoryView.session.id);
  }).observe(drawer, { attributes: true, attributeFilter: ['class'] });
  const toolbar = document.createElement('div'); toolbar.id = 'directoryToolbar'; toolbar.className = 'directory-toolbar';
  $('#directoryPane').prepend(toolbar); toolbar.append($('#directoryBack'));
  toolbar.append(button('arrow-up', '上一级目录', () => directoryView && browseDirectory(directoryView.session, directoryView.relative.split(/[\\/]/).slice(0, -1).join('/'))));
  toolbar.lastElementChild.id = 'directoryUp';
  toolbar.append(button('refresh-cw', '刷新文件', () => directoryView && browseDirectory(directoryView.session, directoryView.relative, true)));
  toolbar.lastElementChild.id = 'refreshDirectory';
  toolbar.append(button('folder-open', '在资源管理器中打开', () => directoryView && fileAction(directoryView.session, directoryView.relative, 'open')));
  toolbar.lastElementChild.id = 'openDirectory';
  toolbar.append(button('download', '导出文件夹', () => directoryView && fileAction(directoryView.session, directoryView.relative, 'export')));
  toolbar.lastElementChild.id = 'exportDirectory';
  const count = document.createElement('p'); count.id = 'directoryCount'; count.className = 'subtle'; $('#directoryPane').append(count);
}
async function browseDirectory(session, relative = '', refresh = false) {
  if (!refresh) filePreviewVersion++;
  clearTimeout(directoryRefreshTimer); directoryRefreshTimer = null;
  initializeDirectoryTools();
  const version = ++directoryVersion, host = $('#directoryEntries'), scroll = host.scrollTop;
  const view = directoryView = { session, relative, loading: true, pending: false };
  $('#directoryPane').hidden = false; $('#sessionList').hidden = true;
  $('#directoryName').textContent = relative || (session.project ? basename(session.project) : session.title);
  $('#directoryName').title = $('#directoryName').textContent;
  $('#directoryUp').disabled = !relative;
  if (!refresh) host.textContent = (window.i18n?.translate('正在读取…') || '正在读取…');
  $('#directoryBack').onclick = showSessionList;
  try {
    if (!refresh) await persist();
    const entries = await api.listDirectory(session.id, relative);
    if (version !== directoryVersion) return;
    host.replaceChildren();
    if (relative) { const up = document.createElement('button'); up.className = 'directory-entry'; up.innerHTML = icon('corner-left-up') + '<span>..</span>'; up.onclick = () => $('#directoryUp').click(); host.append(up); }
    for (const entry of entries) {
      const row = document.createElement('div'); row.className = 'directory-file-row'; row.dataset.kind = entry.kind;
      const open = document.createElement('button'); open.className = 'directory-entry'; open.title = entry.name; open.setAttribute('translate', 'no');
      open.innerHTML = icon(entry.icon || classifyFile(entry.name, entry.directory, entry.link).icon) + `<span class="directory-file-copy"><span>${escape(entry.name)}</span><small>${entry.directory ? '' : fileSize(entry.size)}</small></span>`;
      open.onclick = async () => {
        if (entry.directory) return browseDirectory(session, entry.relative);
        const request = ++filePreviewVersion;
        try { const item = await api.readProjectFile(session.id, entry.relative); if (request !== filePreviewVersion) return; showProjectPreview(item, session); closeDrawer(); }
        catch (error) { if (request === filePreviewVersion) notice(error.message, true); }
      };
      row.append(open, button('folder-search', '在文件夹中显示', () => fileAction(session, entry.relative, 'reveal')));
      host.append(row);
    }
    if (!entries.length) { const empty = document.createElement('p'); empty.className = 'directory-empty'; empty.textContent = (window.i18n?.translate('空目录') || '空目录'); host.append(empty); }
    $('#directoryCount').textContent = (window.i18n?.translate(entries.length + ' 项') || entries.length + ' 项');
    icons(); if (refresh) host.scrollTop = scroll;
  } catch (error) { if (version === directoryVersion) { host.textContent = error.message; $('#directoryCount').textContent = ''; } }
  finally {
    view.loading = false;
    if (view === directoryView && view.pending) refreshSessionFiles(session.id);
  }
}
function refreshSessionFiles(sessionId) {
  const view = directoryView;
  if (!view || view.session.id !== sessionId) return;
  view.pending = true;
  if (view.loading || directoryRefreshTimer || !$('#drawer').classList.contains('open')) return;
  directoryRefreshTimer = setTimeout(() => {
    directoryRefreshTimer = null;
    if (view === directoryView && $('#drawer').classList.contains('open')) browseDirectory(view.session, view.relative, true);
  }, 200);
}
function closeProjectPreview() {
  window.workspacePanel?.closePreview();
  filePreviewVersion++;
  const panel = $('#projectPreview');
  if (!panel) return;
  panel.querySelectorAll('audio,video').forEach(media => media.pause());
  panel.hidden = true; $('#app').classList.remove('project-preview-open');
}
function showProjectPreview(item, session) {
  if (window.workspacePanel?.ready && window.workspacePanel.showItem(item, session)) return;
  let panel = $('#projectPreview');
  if (!panel) { panel = document.createElement('aside'); panel.id = 'projectPreview'; $('#app').append(panel); }
  filePreviewVersion++;
  panel.querySelectorAll('audio,video').forEach(media => media.pause());
  panel.replaceChildren(); panel.hidden = false;
  const header = document.createElement('header'), title = document.createElement('strong'); title.textContent = item.name; title.setAttribute('translate', 'no'); title.title = item.name;
  const actions = document.createElement('div'); actions.className = 'project-preview-actions';
  if (session) {
    actions.append(button('external-link', '使用默认程序打开', () => fileAction(session, item.relative, 'open')),
      button('folder-search', '在文件夹中显示', () => fileAction(session, item.relative, 'reveal')),
      button('download', '导出文件', () => fileAction(session, item.relative, 'export')));
  }
  actions.append(button('x', '关闭预览', closeProjectPreview));
  header.append(title, actions); panel.append(header);
  if (item.size != null) { const meta = document.createElement('p'); meta.className = 'file-preview-meta'; meta.textContent = fileSize(item.size) + (item.modified ? ' · ' + new Date(item.modified).toLocaleString(state.settings.language) : ''); panel.append(meta); }
  const body = document.createElement('div'); body.className = 'project-preview-body'; panel.append(body);
  if (item.data) {
    const mediaType = item.mime?.split('/')[0], element = document.createElement(mediaType === 'audio' || mediaType === 'video' ? mediaType : 'img');
    element.src = item.data;
    if (element.tagName === 'IMG') element.alt = item.name;
    else { element.controls = true; element.preload = 'metadata'; }
    body.append(element);
  } else if (item.text != null) {
    const content = document.createElement(item.kind === 'markdown' ? 'div' : 'pre');
    content.setAttribute('translate', 'no');
    if (item.kind === 'markdown') { content.className = 'markdown-body'; content.innerHTML = messageMarkdown.render(item.text); content.querySelectorAll('a').forEach(link => { link.onclick = event => { event.preventDefault(); (link.dataset.fileReference ? openMessageFileReference(link.dataset.fileReference, session) : api.openExternalLink(link.href)).catch(error => notice(error.message, true)); }; }); }
    else content.textContent = item.text;
    body.append(content);
    content.querySelectorAll('[data-copy-code]').forEach(button => { button.onclick = () => api.copyText(button.closest('.markdown-code').querySelector('code').textContent).then(() => notice('代码已复制')).catch(error => notice(error.message, true)); });
    if (item.truncated) { const status = document.createElement('p'); status.className = 'subtle'; status.textContent = '预览已截取部分内容'; body.append(status); }
  } else { const status = document.createElement('div'); status.className = 'file-preview-fallback'; status.innerHTML = icon(item.icon || 'file') + '<p></p>'; status.querySelector('p').textContent = item.previewStatus || '此格式请使用默认程序打开'; body.append(status); }
  $('#app').classList.add('project-preview-open'); icons();
}
