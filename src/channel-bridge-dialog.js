(() => {
  'use strict';
  const t = (key, ...values) => window.channelCopy.translate(document.documentElement.lang, key, ...values);
  function node(tag, text, cls) {
    const item = document.createElement(tag);
    if (text != null) item.textContent = text;
    if (cls) item.className = cls;
    return item;
  }
  let links = [], refreshId = 0;
  async function refreshLinks() {
    const id = ++refreshId, next = await api.channelBridgeLinks();
    if (id !== refreshId) return;
    links = next;
    window.channelWorkspace?.refreshBridge?.();
  }
  function initialize() {
    api.onChannelBridgesChanged?.(() => refreshLinks().catch(fail));
    refreshLinks().catch(fail);
  }
  const forDesktop = id => links.find(group => group.desktopId === id);
  const forChannel = id => links.find(group => group.channelIds.includes(id));
  function badge(id) {
    const count = forDesktop(id)?.channelIds.length;
    if (!count) return null;
    const mark = node('span', null, 'channel-bridge-mark');
    mark.title = t('bridgeLinkedCount', count); mark.setAttribute('aria-label', mark.title);
    mark.innerHTML = icon('link-2'); return mark;
  }
  function preview(root, scope) {
    root.replaceChildren();
    const add = (source, digest) => {
      const box = node('details', null, 'channel-bridge-excerpts');
      const label = scope.directory.find(item => item.id === source.id)?.label || scope.desktopTitle;
      box.append(node('summary', t(digest ? 'bridgeDigestSource' : 'bridgeTextSource', label, source.entries.length)));
      const entries = node('div'); entries.setAttribute('translate', 'no');
      for (const line of source.entries) {
        const p = node('p'); p.append(node('strong', t({ summary: 'bridgeSummary', assistant: 'bridgeAssistant', user: 'bridgeUser' }[line.role]) + ' '), document.createTextNode(line.content)); entries.append(p);
      }
      box.append(entries); root.append(box);
    };
    for (const source of scope.sources) add(source, false);
    for (const source of scope.digestSources) add(source, true);
  }
  async function open(desktopId) {
    if (document.getElementById('channelBridgeDialog')) return;
    const previous = document.activeElement;
    const dialog = node('dialog'); dialog.id = 'channelBridgeDialog'; dialog.setAttribute('aria-labelledby', 'channelBridgeTitle');
    const heading = node('h3', t('bridgeTitle')); heading.id = 'channelBridgeTitle';
    const current = node('p'); current.setAttribute('translate', 'no');
    const choices = node('fieldset', null, 'channel-bridge-choices'); choices.append(node('legend', t('bridgeChoose')));
    const scopeNote = node('p', t('bridgeScope'));
    const compact = node('input'); compact.type = 'checkbox'; compact.id = 'channelBridgeCompact';
    const compactLabel = node('label', null, 'channel-bridge-compact'); compactLabel.append(compact, document.createTextNode(t('bridgeDigestOption')));
    const review = node('div'); review.id = 'channelBridgePreview';
    const status = node('p', t('bridgeLoading')); status.setAttribute('role', 'status');
    const actions = node('div', null, 'form-actions');
    const cancel = node('button', t('cancel'), 'command confirm-cancel'); cancel.type = 'button'; cancel.onclick = () => dialog.close();
    const apply = node('button', t('bridgeApply'), 'command confirm-accept'); apply.type = 'button'; apply.id = 'channelBridgeApply'; apply.disabled = true;
    actions.append(cancel, apply); dialog.append(heading, current, choices, scopeNote, compactLabel, review, status, actions);
    let revision, known = [], version = 0, saving = false;
    dialog.oncancel = e => { if (saving) e.preventDefault(); };
    dialog.onclose = () => { ++version; dialog.remove(); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
    document.querySelector('#app').append(dialog); dialog.showModal();
    const selected = () => [...choices.querySelectorAll('input:checked')].map(el => el.value);
    const showFailure = cause => { status.textContent = cause.message || String(cause); apply.disabled = true; };
    async function reviewChoice() {
      const seq = ++version, ids = selected(); apply.disabled = true;
      if (!ids.length) compact.checked = false;
      compact.disabled = !ids.length;
      try {
        const scope = await api.inspectChannelBridge(desktopId, ids, compact.checked);
        if (!dialog.open || seq !== version) return;
        if (revision !== scope.revision) throw new Error(t('bridgeStale'));
        preview(review, scope);
        const changed = ids.length !== known.length || ids.some(id => !known.includes(id)) || compact.checked;
        status.textContent = ids.length ? t('bridgeLinkedCount', ids.length) : t('bridgeIsolated');
        apply.textContent = ids.length || !known.length ? t('bridgeApply') : t('bridgeUnlink');
        apply.disabled = !changed;
      } catch (error) { if (seq === version && dialog.open) showFailure(error); }
    }
    choices.onchange = reviewChoice; compact.onchange = reviewChoice;
    apply.onclick = async () => {
      if (apply.disabled || saving) return;
      const ids = selected(); saving = true; ++version;
      apply.disabled = cancel.disabled = compact.disabled = choices.disabled = true;
      status.textContent = t(compact.checked ? 'bridgeMerging' : 'bridgeLoading');
      try {
        await api.setChannelBridge(desktopId, ids, revision, compact.checked);
        await refreshLinks(); dialog.close();
      } catch (error) {
        saving = false; choices.disabled = cancel.disabled = false;
        await reviewChoice(); if (dialog.open) status.textContent = error.message || String(error);
      }
    };
    try {
      if (!dialog.open) return;
      const scope = await api.inspectChannelBridge(desktopId);
      if (!dialog.open) return;
      revision = scope.revision; known = scope.channelIds; current.textContent = scope.desktopTitle;
      for (const c of scope.directory) {
        const label = node('label'), input = node('input'); input.type = 'checkbox'; input.value = c.id;
        input.checked = known.includes(c.id); input.disabled = Boolean(c.otherDesktop);
        const body = node('span'); body.setAttribute('translate', 'no');
        body.append(node('strong', c.title), node('small', [c.label, c.address].filter(Boolean).join(' · ')));
        if (c.otherDesktop) body.append(node('small', t('bridgeOtherDesktop', c.otherDesktop)));
        label.append(input, body); choices.append(label);
      }
      if (!scope.directory.length) choices.append(node('p', t('bridgeEmpty')));
      await reviewChoice();
    } catch (error) { if (dialog.open) showFailure(error); }
  }
  window.channelBridgeDialog = { initialize, open, forChannel, badge };
})();
