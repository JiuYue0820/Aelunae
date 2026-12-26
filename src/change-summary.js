const changeSummaries = new WeakMap();
const fileChangePreviewRows = 120;
const fileChangePreviewLineLength = 260;
const changeLines = (text, limit) => text ? text.split(/\r?\n/, limit) : [];

function summarizeFileChanges(message) {
  // Snapshot paths are canonical and may use different separators than tool arguments.
  const changes = message.undo?.available && message.undo.changes?.length &&
    message.undo.files === message.undo.changes.filter(item => !item.directory).length
    ? message.undo.changes : message.changes;
  if (!changes?.length) return null;
  let summary = changeSummaries.get(message);
  if (!summary || summary.changes !== changes || summary.count > changes.length) {
    summary = { changes, count: 0, files: new Map() };
    changeSummaries.set(message, summary);
  }
  if (summary.count === changes.length) return summary;
  const changed = new Set();
  for (let i = summary.count; i < changes.length; i++) {
    const change = changes[i];
    if (!change?.path) continue;
    const previous = summary.files.get(change.path);
    summary.files.set(change.path, { ...change, before: previous ? previous.before : change.before });
    changed.add(change.path);
  }
  for (const path of changed) {
    const item = summary.files.get(path);
    const before = changeLines(item.before), after = changeLines(item.after);
    let additions = 0, deletions = 0;
    for (let i = 0; i < Math.max(before.length, after.length); i++) {
      if (before[i] === after[i]) continue;
      if (before[i] != null) deletions++;
      if (after[i] != null) additions++;
    }
    Object.assign(item, { additions, deletions });
  }
  summary.count = changes.length;
  return summary;
}

function renderFileChangePreview(item) {
  const before = changeLines(item.before, fileChangePreviewRows + 1);
  const after = changeLines(item.after, fileChangePreviewRows + 1);
  const rows = [];
  let truncated = false;
  const add = (text, kind = '', prefix = '') => {
    if (rows.length === fileChangePreviewRows) { truncated = true; return; }
    if (text.length > fileChangePreviewLineLength) {
      text = text.slice(0, fileChangePreviewLineLength).replace(/[\uD800-\uDBFF]$/, '') + '…';
      truncated = true;
    }
    rows.push(`<div class="diff-line ${kind}"><b aria-hidden="true">${prefix}</b><span>${escape(text)}</span></div>`);
  };
  for (let i = 0; i < Math.max(before.length, after.length); i++) {
    if (rows.length >= fileChangePreviewRows) { truncated = true; break; }
    if (before[i] === after[i]) add(before[i]);
    else {
      if (before[i] != null) add(before[i], 'removed', '-');
      if (after[i] != null) add(after[i], 'added', '+');
    }
  }
  return rows.length ? `<div class="diff-view"><div translate="no">${rows.join('')}</div>${truncated ? '<div class="diff-preview-note">预览已截取部分内容</div>' : ''}</div>` : '';
}

const saveChangedFile = path => `<button type="button" class="command" data-export-change="${escape(path)}">${icon('download')}<span>另存为</span></button>`;
const comparableArtifactPath = value => value.replaceAll('\\', '/').replace(/^\.\//, '');
function renderResultArtifact(items, references) {
  const outputs = items.filter(item => item.action !== 'delete');
  const images = outputs.filter(item => window.artifactMedia.type(item.path)?.startsWith('image/') && !references.has(comparableArtifactPath(item.path)));
  const previews = images.map(item => window.messageArtifacts.markup(item.path, basename(item.path), escape)).join('');
  const artifact = outputs.findLast(item => /\.(html?|pdf|docx|xlsx|pptx)$/i.test(item.path));
  const website = artifact && /\.html?$/i.test(artifact.path);
  return previews + (artifact ? `<div class="result-artifact" data-artifact-reference="${escape(artifact.path)}"><span class="result-artifact-icon">${icon(website ? 'globe' : classifyFile(artifact.path).icon)}</span><div><strong translate="no">${escape(basename(artifact.path))}</strong><small>${website ? '网页成果' : '生成文件'}</small></div><span class="result-artifact-actions"><button type="button" class="command" data-open-artifact="${escape(artifact.path)}" ${website ? 'data-artifact-website' : ''}>${icon(website ? 'play' : 'arrow-up-right')}<span>${website ? '预览' : '打开'}</span></button><button type="button" class="command" data-export-artifact="${escape(artifact.path)}">${icon('download')}<span>另存为</span></button></span></div>` : '');
}

function renderChangeSummary(items) {
  return `<section class="file-changes change-summary" aria-label="文件更改"><div class="change-summary-heading"><div class="change-summary-label">${icon('files')}<strong>文件更改</strong></div><div class="change-controls"><button type="button" class="icon-btn" data-review-file="${escape(items.find(item => item.action !== 'delete')?.path || '')}" title="在工作区查看" aria-label="在工作区查看">${icon('panel-right-open')}</button></div></div><div class="change-file-list">${items.map((item, index) => `<details class="file-change" data-change-path="${escape(item.path)}" data-no-motion ${index >= 3 ? 'data-extra-change hidden' : ''}><summary><span translate="no">${escape(item.path)}</span><small class="change-counts"><b class="added">+${item.additions}</b><b class="removed">−${item.deletions}</b></small>${icon('chevron-down')}</summary><div class="change-detail-actions">${item.action !== 'delete' ? `<button type="button" class="command" data-review-file="${escape(item.path)}">${icon('file-code')}<span>打开文件</span></button>${saveChangedFile(item.path)}` : '<span>已删除</span>'}</div></details>`).join('')}</div>${items.length > 3 ? `<button type="button" class="change-more" data-more-changes="${items.length - 3}" aria-expanded="false">${icon('chevron-down')}<span>再显示 ${items.length - 3} 个文件</span></button>` : ''}</section>`;
}

function reviewActions(host, message, source) {
  const eligible = message.undo?.available && !source.pendingUndo && !runs.has(source.id) &&
    window.latestTurn.pair(source.messages)?.replyId === message.id;
  const decisions = new Map((message.fileReview || []).map(row => [row.path, row.status]));
  const available = new Map((message.undo?.changes || []).filter(item => !item.directory).map(item => [item.path, item]));
  const dialog = host.closest('dialog');
  for (const row of host.querySelectorAll('.file-change')) {
    const file = row.dataset.changePath, status = decisions.get(file);
    const actions = row.querySelector('.change-detail-actions');
    if (status === 'reverted' || status === 'kept') {
      const badge = document.createElement('small');
      badge.className = 'change-decision';
      badge.textContent = status === 'reverted' ? '已撤销' : '已保留';
      row.querySelector('.change-counts').before(badge);
      if (status === 'reverted') actions.replaceChildren();
    }
    if (!eligible || !available.has(file) || !dialog) continue;
    const add = (decision, label, glyph) => {
      const control = button(glyph, label, async () => {
        if (active() !== source || turnHistoryBusy || preparingSend || runs.has(source.id)) return;
        turnHistoryBusy = true;
        dialog.inert = true;
        const position = host.scrollTop;
        let changed = false;
        try {
          await persist(true);
          if (active() !== source) return;
          const result = await api.reviewTurnFile(source.id, message.id, { file, decision });
          if (!result.ok) throw new Error(result.error);
          source.historyRevision = result.session.historyRevision;
          source.historyTransaction = result.session.historyTransaction;
          message.fileReview = result.session.messages.find(item => item.id === message.id).fileReview;
          changed = true;
          if (decision !== 'keep') {
            const change = available.get(file);
            workspacePanel.onEvent({ type: 'file_changed', sessionId: source.id, path: file,
              removed: decision === 'revert' ? message.fileReview.some(row => row.path === file && row.created) : change.action === 'delete' });
          }
          if (host.isConnected) {
            syncChangeSummary(host, message, source, true);
            icons(); host.scrollTop = position;
          }
        } catch (error) {
          const feedback = document.createElement('span');
          feedback.className = 'change-review-error'; feedback.setAttribute('role', 'alert');
          feedback.textContent = error.message;
          actions.querySelector('.change-review-error')?.remove(); actions.append(feedback);
        } finally {
          turnHistoryBusy = false; dialog.inert = false;
          if (changed && active() === source) renderMessages(message.id);
          const current = [...host.querySelectorAll('.file-change')].find(el => el.dataset.changePath === file);
          current?.querySelector('summary')?.focus({ preventScroll: true });
        }
      }, 'command');
      control.classList.remove('icon-btn');
      control.dataset.fileDecision = decision;
      control.append(document.createTextNode(label));
      actions.append(control);
    };
    if (status === 'reverted') add('restore', '恢复改动', 'redo-2');
    else {
      if (status !== 'kept') add('keep', '保留', 'check');
      add('revert', '撤销改动', 'undo-2');
    }
  }
}

function syncChangeSummary(host, message, source, review = false) {
  const summary = summarizeFileChanges(message);
  const previous = host._fileChanges;
  const references = review ? [] : [...host.parentElement.querySelectorAll('.response-output .message-artifact-inline-image')]
    .map(item => comparableArtifactPath(item.dataset.artifactReference));
  const imageKey = JSON.stringify([references, message.fileReview]);
  if (!previous && !summary) return;
  if (previous && previous.summary === summary && previous.count === summary?.count && previous.sourceId === source.id && previous.imageKey === imageKey) return;
  const sameMessage = previous?.message === message && previous.sourceId === source.id;
  const opened = new Set(sameMessage ? [...host.querySelectorAll('.file-change[open]')].map(row => row.dataset.changePath) : []);
  const expanded = sameMessage && host.querySelector('[data-more-changes]')?.getAttribute('aria-expanded') === 'true';
  const items = summary ? [...summary.files.values()] : [];
  const reverted = new Set((message.fileReview || []).filter(row => row.status === 'reverted').map(row => row.path));
  host.innerHTML = review ? renderChangeSummary(items) : renderResultArtifact(items.filter(item => !reverted.has(item.path)), new Set(references));
  if (review && reverted.size) {
    const open = host.querySelector('.change-controls [data-review-file]');
    open.dataset.reviewFile = items.find(item => item.action !== 'delete' && !reverted.has(item.path))?.path || '';
  }
  if (review && summary) reviewActions(host, message, source);
  host._fileChanges = { message, sourceId: source.id, summary, count: summary?.count, imageKey };
  if (!summary) return;
  host.querySelectorAll('.file-change').forEach(details => {
    const item = summary.files.get(details.dataset.changePath);
    details.addEventListener('toggle', () => {
      const preview = details.querySelector('.diff-view');
      if (!details.open) preview?.remove();
      else if (!preview && details.isConnected) details.insertAdjacentHTML('beforeend', renderFileChangePreview(item));
    });
    details.open = opened.has(item.path);
  });
  host.querySelectorAll('[data-review-file],[data-open-artifact]').forEach(control => {
    control.onclick = async () => {
      const path = control.dataset.reviewFile || control.dataset.openArtifact;
      if (!path) { control.closest('.change-summary')?.querySelectorAll('.file-change').forEach(item => { if (!item.hidden) item.open = true; }); return; }
      if (active()?.id !== source.id) return;
      host.closest('dialog[open]')?.close();
      try {
        if (control.hasAttribute('data-artifact-website')) await workspacePanel.navigate({ action: 'open', path });
        else workspacePanel.showItem(await api.readProjectFile(source.id, path), source);
      } catch (error) { notice(error.message, true); }
    };
  });
  host.querySelectorAll('[data-export-artifact],[data-export-change]').forEach(control => {
    control.onclick = () => fileAction(source, control.dataset.exportArtifact || control.dataset.exportChange, 'export');
  });
  const more = host.querySelector('[data-more-changes]');
  if (more) {
    const setExpanded = open => {
      more.setAttribute('aria-expanded', String(open));
      host.querySelectorAll('[data-extra-change]').forEach(item => { item.hidden = !open; if (!open) item.open = false; });
      more.querySelector('span').textContent = open ? '收起文件列表' : `再显示 ${more.dataset.moreChanges} 个文件`;
    };
    more.onclick = () => setExpanded(more.getAttribute('aria-expanded') !== 'true');
    if (expanded) setExpanded(true);
  }
}

function openReplyChanges(message, session) {
  if (active()?.id !== session.id || !message.changes?.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'app-confirm reply-changes-dialog';
  dialog.setAttribute('aria-label', '文件更改');
  const header = document.createElement('header');
  const title = document.createElement('h2');
  title.textContent = '文件更改';
  header.append(title, button('x', '关闭', () => dialog.close()));
  const body = document.createElement('div');
  body.className = 'reply-changes-scroll';
  dialog.append(header, body);
  dialog.addEventListener('cancel', event => { if (turnHistoryBusy) event.preventDefault(); });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  $('#app').append(dialog);
  syncChangeSummary(body, message, session, true);
  icons();
  dialog.showModal();
}
