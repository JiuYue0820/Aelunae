'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const api = window.aelunae;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new Set(), buttonProps = new WeakMap(), dismissalKey = 'aelunae-dismissed-release';
  let state = { status: 'idle', supported: false };
  let dialog, word, progress, ready, readyButton, about, openId, imageUrl, previewRequest = 0;
  let checking = false, downloading = false, installing = false, notify = () => {};
  const mayDownload = () => state.supported && (state.status === 'available' || state.errorStage === 'download') && !!state.offerId;
  const mayInstall = () => state.supported && state.status === 'ready';
  const localize = root => window.i18n?.apply(root);

  function button(id, label, action, options = {}) {
    const props = { id, label, onClick: action, size: 'sm', ...options };
    const host = window.astryxUI.button(props);
    buttonProps.set(host, props);
    return host;
  }
  function statusText() {
    if (state.status === 'downloading') return `正在下载更新 · ${state.percent || 0}%`;
    if (state.errorStage === 'install') return '更新安装程序未能启动，请重试';
    const labels = {
      idle: '等待自动检查', checking: '正在检查更新…', available: '发现可下载的更新',
      verifying: '正在校验安装包…', ready: state.deferred ? '任务结束后自动重启更新' : '更新已就绪',
      installing: '正在启动更新安装程序…', current: '已是最新发布版', unsupported: '自动更新不可用', error: '更新失败，请重试',
    };
    return labels[state.status] || labels.idle;
  }
  function updateButton(host, next) {
    const props = buttonProps.get(host);
    if (Object.keys(next).every(key => props[key] === next[key])) return;
    const updated = { ...props, ...next };
    buttonProps.set(host, updated);
    window.astryxUI.mount(host, 'Button', updated);
    localize(host);
  }
  function renderAbout() {
    const version = $('#appActualVersion');
    if (version && state.currentVersion) {
      version.textContent = '版本 ' + state.currentVersion;
      localize(version);
    }
    if (!about?.row.isConnected) return;
    const { status, detail, check, preview, install } = about;
    status.textContent = statusText();
    const unsupported = api.platform === 'win32' ? '开发模式或环境变量已禁用更新' : '此平台需手动安装更新。';
    const failure = state.status === 'error' || state.errorStage === 'install';
    about.row.dataset.state = failure ? 'error' : state.status;
    if (state.status === 'unsupported') detail.textContent = unsupported;
    else if (failure) detail.textContent = state.errorStage === 'check' && /ENOENT.*(?:aelunae-build\.json|app-update\.yml)/i.test(state.message)
      ? '更新文件缺失，请重新安装应用。' : state.errorStage === 'check' ? '暂时无法确认版本，稍后会自动重试。' : '';
    else if (state.manualDownload) detail.textContent = (state.version ? 'v' + state.version + ' · ' : '') + 'AppImage';
    else detail.textContent = state.version ? 'v' + state.version : '自动检查安装包更新；下载和安装分别确认。';
    detail.hidden = !detail.textContent;
    updateButton(check, { isDisabled: !state.supported || checking || downloading || ['checking', 'downloading', 'verifying', 'ready', 'installing'].includes(state.status) });
    check.hidden = !state.supported;
    preview.hidden = !mayDownload() || downloading;
    updateButton(preview, { label: state.errorStage === 'download' ? '重试下载' : '查看更新' });
    install.hidden = !mayInstall();
    updateButton(install, { isDisabled: !!state.deferred || installing });
    localize(status);
    localize(detail);
    localize(preview);
    localize(check);
    localize(install);
  }
  function renderWordmark() {
    const active = ['downloading', 'verifying', 'ready', 'installing'].includes(state.status);
    const full = ['ready', 'installing'].includes(state.status);
    const amount = full ? 100 : active ? Math.max(0, Math.min(99, Number(state.percent) || 0)) : 0;
    if (state.status === 'downloading' && !['downloading', 'verifying'].includes(word.dataset.updateState)) {
      // Give each plume a fresh, independent starting phase for this download.
      for (const [plume, period] of [['wisp', .79], ['eddy', 1.67], ['haze', 1.09]]) {
        word.style.setProperty(`--update-${plume}-phase`, `${-Math.random() * period}s`);
      }
    }
    word.style.setProperty('--update-progress', `${amount}%`);
    word.dataset.updateState = active ? state.status : '';
    progress.hidden = !active;
    progress.value = amount;
    ready.hidden = !full;
    const caption = ready.querySelector('.release-update-ready-label');
    caption.textContent = state.deferred ? '任务结束后自动重启更新' : state.status === 'installing' ? '正在启动更新安装程序…' : '准备好后立即更新 →';
    localize(caption);
    updateButton(readyButton, { isDisabled: !mayInstall() || !!state.deferred || installing });
  }
  function clearPreview() {
    previewRequest++;
    const image = dialog.querySelector('img');
    image.hidden = true;
    image.removeAttribute('src');
    dialog.querySelector('.release-update-cover').hidden = false;
    if (imageUrl) { URL.revokeObjectURL(imageUrl); imageUrl = undefined; }
  }
  async function showPreview() {
    clearPreview();
    if (motion.matches || !dialog.open || !state.hasPreview) return;
    const id = openId, request = previewRequest;
    try {
      const bytes = await api.updatePreview(id);
      if (request !== previewRequest || !dialog.open || openId !== id || !ArrayBuffer.isView(bytes) || !bytes.byteLength) return;
      const image = dialog.querySelector('img');
      imageUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/gif' }));
      image.src = imageUrl;
      await image.decode();
      if (request !== previewRequest) return;
      image.hidden = false;
      dialog.querySelector('.release-update-cover').hidden = true;
    } catch { if (request === previewRequest) clearPreview(); }
  }
  function wasDismissed(id) {
    try { return localStorage.getItem(dismissalKey) === id; } catch { return false; }
  }
  function hideDialog(dismiss = false) {
    if (!dialog.open) return;
    if (dismiss && openId) {
      try { localStorage.setItem(dismissalKey, openId); } catch {}
    }
    openId = undefined;
    clearPreview();
    dialog.close();
  }
  function openDialog() {
    if (!mayDownload() || dialog.open || downloading || $('#app').inert || document.hidden || document.querySelector('dialog[open]')) return;
    const version = 'v' + state.version;
    dialog.querySelector('.release-update-version').textContent = version;
    updateButton(dialog.querySelector('.release-update-download').firstElementChild, { label: state.manualDownload ? 'AppImage ↗' : 'Update' });
    dialog.querySelector('.release-update-cover-version').textContent = version;
    dialog.style.setProperty('--update-fog-phase', `${(-Math.random() * 7).toFixed(2)}s`);
    openId = state.offerId;
    seen.add(openId);
    dialog.showModal();
    $('#releaseUpdateClose')?.focus({ preventScroll: true });
    localize(dialog);
    void showPreview();
  }
  function announce() {
    if ($('#settings.open')) return;
    if (state.status === 'available' && !seen.has(state.offerId) && !wasDismissed(state.offerId)) openDialog();
  }
  function receive(payload) {
    if (!payload) return;
    const installFailed = payload.errorStage === 'install' && (state.errorStage !== 'install' || payload.at !== state.at);
    state = payload;
    if (installFailed) notify('更新安装程序未能启动，请重试', true);
    if (dialog.open && (!mayDownload() || openId !== state.offerId)) hideDialog();
    renderWordmark();
    renderAbout();
    announce();
  }
  async function check() {
    if (checking) return;
    checking = true; renderAbout();
    const previous = state;
    try {
      const result = await api.updateCheck();
      if (previous === state) receive(result);
    } catch (error) { notify('更新失败，请重试', true); }
    finally { checking = false; renderAbout(); }
  }
  async function download({ showAbout, closeAbout }) {
    if (downloading || !mayDownload() || openId !== state.offerId) return;
    const id = openId, previous = state;
    downloading = true;
    try {
      hideDialog(true);
      if (state.manualDownload) {
        const result = await api.updateDownload(id);
        if (previous === state) receive(result);
        if (result?.status === 'error') notify('更新失败，请重试', true);
        return;
      }
      // The wordmark itself is hidden until the first download event.
      // Only the home screen can show it, so keep About open in a chat.
      if ($('#welcome').checkVisibility({ visibilityProperty: true })) {
        if ($('#settings.open')) {
          await closeAbout();
          if (!$('#settings.open')) $('#prompt')?.focus({ preventScroll: true });
        }
      } else if (!$('#settings.open')) await showAbout();
      renderAbout();
      const result = await api.updateDownload(id);
      if (previous === state) receive(result);
      if (result?.status === 'error') notify('更新失败，请重试', true);
    } catch { notify('更新失败，请重试', true); }
    finally { downloading = false; renderAbout(); announce(); }
  }
  async function install() {
    if (installing || !mayInstall() || state.deferred) return;
    installing = true; renderWordmark(); renderAbout();
    const previous = state;
    try {
      const result = await api.updateInstall();
      if (result?.deferred && previous === state) receive({ ...state, deferred: true });
    } catch { notify('更新失败，请重试', true); }
    finally { installing = false; renderWordmark(); renderAbout(); }
  }
  function mountAbout(host) {
    const row = document.createElement('div');
    row.className = 'setting-row release-update-settings';
    row.innerHTML = '<div><strong id="appUpdateStatus" role="status"></strong><small id="appUpdateDetail"></small></div><div class="setting-actions"></div>';
    const actions = row.querySelector('.setting-actions');
    const action = { variant: 'secondary', className: 'release-update-secondary' };
    const checkButton = button('appUpdateCheck', '检查更新', check, action);
    const previewButton = button('appUpdatePreview', '查看更新', openDialog, action);
    const installButton = button('appUpdateInstall', '重启并更新', install, { variant: 'primary', className: 'release-update-primary' });
    previewButton.hidden = installButton.hidden = true;
    actions.append(checkButton, previewButton, installButton);
    host.append(row);
    about = { row, status: row.querySelector('#appUpdateStatus'), detail: row.querySelector('#appUpdateDetail'), check: checkButton, preview: previewButton, install: installButton };
    // Mount now so disabled state also applies on the first About paint.
    window.astryxUI.refresh();
    renderAbout();
  }
  function start(options) {
    notify = (text, error) => options.notice(window.i18n?.translate(text) || text, error);
    dialog = document.createElement('dialog');
    dialog.id = 'releaseUpdateDialog';
    dialog.setAttribute('aria-labelledby', 'releaseUpdateTitle');
    dialog.innerHTML = `<div class="release-update-media">
      <div class="release-update-cover" aria-hidden="true">
        <div class="release-update-orbit"></div>
        <div class="release-update-cover-type"><span translate="no">Aelunae</span><small class="release-update-cover-version" translate="no"></small></div>
      </div>
      <img alt="发布更新预览" hidden>
      <div class="release-update-close"></div>
    </div><div class="release-update-footer">
      <h2 id="releaseUpdateTitle" translate="no"><span class="release-update-version"></span> is <em class="release-update-now">Now</em>!</h2>
      <div class="release-update-download" translate="no"></div>
    </div>`;
    dialog.querySelector('.release-update-close').append(button('releaseUpdateClose', '×', () => hideDialog(true), { variant: 'ghost', 'aria-label': '关闭' }));
    dialog.querySelector('.release-update-download').append(button('releaseUpdateDownload', 'Update', () => download(options), { variant: 'primary', className: 'release-update-primary' }));
    dialog.addEventListener('cancel', event => { event.preventDefault(); hideDialog(true); });
    $('#app').append(dialog);

    word = $('#welcome .welcome-title .brand-word');
    progress = document.createElement('progress');
    progress.className = 'release-update-accessible-progress'; progress.max = 100; progress.hidden = true;
    progress.setAttribute('aria-label', '正在下载更新');
    ready = document.createElement('div');
    ready.className = 'release-update-ready'; ready.hidden = true;
    const caption = document.createElement('span');
    caption.className = 'release-update-ready-label'; caption.setAttribute('role', 'status');
    readyButton = button('releaseUpdateInstall', 'Update', install, { variant: 'primary', className: 'release-update-primary', 'aria-description': '重启并更新' });
    ready.append(caption, readyButton);
    $('#welcome .welcome-title').after(progress, ready);
    motion.addEventListener('change', () => { if (dialog.open) void showPreview(); });
    document.addEventListener('visibilitychange', announce);
    const overlays = new MutationObserver(announce);
    overlays.observe($('#app'), { subtree: true, attributes: true, attributeFilter: ['open', 'inert'] });
    overlays.observe($('#settings'), { attributes: true, attributeFilter: ['class'] });
    api.onUpdateState(receive);
    const previous = state;
    api.updateCurrent().then(payload => { if (state === previous) receive(payload); }).catch(() => {});
  }
  window.releaseUpdates = { start, mountAbout };
})();
