'use strict';
(() => {
  const kinds = { image: ['image', '静态'], video: ['film', '视频'], web: ['globe', '网页'] };
  const limit = (value, fallback, max = 100) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(0, Number(value))) : fallback;

  function media(item, preview = false) {
    let url;
    try { url = new URL(item.url); } catch { return null; }
    if (item.kind === 'web' ? url.protocol !== 'https:' : url.protocol !== 'file:') return null;
    const el = document.createElement(item.kind === 'image' ? 'img' : item.kind === 'video' ? 'video' : 'iframe');
    el.className = 'wallpaper-media';
    if (item.kind === 'web') {
      el.title = item.name || '网页壁纸'; el.setAttribute('sandbox', 'allow-scripts'); el.referrerPolicy = 'no-referrer';
      el.setAttribute('allow', "camera 'none'; microphone 'none'; geolocation 'none'; autoplay 'none'");
    } else if (item.kind === 'video') {
      // A looping full-window video under a blur filter means the compositor
      // re-filters the whole screen every frame. On lite the poster frame is
      // shown instead and the video pauses when the window is hidden; on
      // balanced and up it plays, but still sleeps in the background.
      const animate = () => window.motionBudget ? window.motionBudget.animate : !matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.muted = true; el.loop = true; el.playsInline = true; el.preload = 'metadata';
      el.dataset.animate = String(!preview && animate());
      if (el.dataset.animate === 'true') {
        el.autoplay = true;
        document.addEventListener('visibilitychange', () => {
          if (!el.isConnected) return;
          if (document.hidden) el.pause();
          else if (el.dataset.animate === 'true') el.play().catch(() => {});
        });
      }
      el.addEventListener('loadeddata', () => {
        if (el.dataset.animate === 'true') return;
        // Reduced motion / lite: hold one clean frame as a still background.
        try { el.currentTime = Math.min(.1, el.duration || 0); el.pause(); } catch { el.pause(); }
      });
    } else el.alt = item.name || '';
    el.src = url.href;
    el.tabIndex = -1;
    return el;
  }

  function effect(host, item) {
    host.style.setProperty('--wallpaper-blur', limit(item.blur, 0, 30) + 'px');
    host.style.setProperty('--wallpaper-brightness', limit(item.brightness, 70, 150) + '%');
    host.style.setProperty('--wallpaper-x', limit(item.x, 50) + '%');
    host.style.setProperty('--wallpaper-y', limit(item.y, 50) + '%');
    host.dataset.fit = ['cover', 'contain', 'fill'].includes(item.fit) ? item.fit : 'cover';
  }

  // One continuous "mat" under every pane: shell-colored (sidebar opacity) with
  // a rounded hole exactly around the content card and workspace panel. It is
  // what wraps the card — connected to the sidebar surface, so corner notches,
  // gutters and the strips below the sidebar all stay one seamless pane that
  // turns fully transparent together with the sidebar.
  const matTargets = new WeakSet();
  function syncMat() {
    const app = $('#app'), card = document.querySelector('.main-pane');
    if (!app || !card) return;
    let mat = $('#wallpaperMat');
    if (!mat) { mat = document.createElement('div'); mat.id = 'wallpaperMat'; mat.setAttribute('aria-hidden', 'true'); mat.inert = true; }
    const layer = $('#wallpaperLayer');
    if (mat.parentElement !== app) (layer || app).after(mat);
    const panel = $('#workspacePanel');
    if (panel && !matTargets.has(panel)) { matTargets.add(panel); new ResizeObserver(syncMat).observe(panel); }
    if (!matTargets.has(card)) { matTargets.add(card); new ResizeObserver(syncMat).observe(card); }
    const a = app.getBoundingClientRect(), c = card.getBoundingClientRect();
    const open = panel && !panel.hidden && panel.getClientRects().length;
    const right = open ? panel.getBoundingClientRect().right : c.right;
    // The hole hugs the card exactly: its edge sits on the card's own rounded
    // contour, so the wallpaper shows only through the card and every gutter,
    // notch and strip around it stays shell-colored.
    const m = 0, r = Math.round(parseFloat(getComputedStyle(card).borderTopLeftRadius) || 14);
    const w = Math.round(a.width), h = Math.round(a.height);
    const x0 = Math.max(0, c.left - a.left - m), y0 = Math.max(0, c.top - a.top - m);
    const x1 = Math.min(w, right - a.left + m), y1 = Math.min(h, c.bottom - a.top + m);
    const d = `M0 0H${w}V${h}H0Z M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`;
    mat.style.clipPath = `path(evenodd, "${d}")`;
  }
  window.addEventListener('resize', () => syncMat());

  function apply() {
    let layer = $('#wallpaperLayer');
    if (!layer) {
      layer = document.createElement('div'); layer.id = 'wallpaperLayer'; layer.setAttribute('aria-hidden', 'true'); layer.inert = true;
      // The wallpaper is the whole program's background: mounted on #app so it
      // spans content and workspace and never resizes with the sidebar.
      $('#app').prepend(layer);
    }
    const item = state.settings.wallpapers?.find(w => w.id === state.settings.wallpaperId);
    const signature = item ? JSON.stringify([item.id, item.kind, item.url]) : '';
    $('#app').dataset.wallpaperKind = item?.kind || 'none';
    if (layer.dataset.asset !== signature) {
      layer.replaceChildren(); layer.dataset.asset = signature;
      const el = item && media(item); if (el) layer.append(el);
      if (el && item.kind !== 'web') el.onerror = () => { layer.replaceChildren(); $('#app').classList.remove('has-wallpaper'); notice('壁纸无法读取，请重新选择文件', true); };
    }
    if (item) effect(layer, item);
    $('#app').classList.toggle('has-wallpaper', Boolean(layer.firstElementChild));
    const storedTransparency = Number(state.settings.sidebarTransparency);
    const transparency = Number.isFinite(storedTransparency) ? Math.min(100, Math.max(0, storedTransparency)) : 0;
    const frosted = state.settings.sidebarFrosted ?? transparency > 0;
    $('#app').classList.toggle('sidebar-frosted', Boolean(frosted));
    // Shared mat fill alpha: 0% shows the wallpaper; 100% is fully opaque.
    $('#app').style.setProperty('--sidebar-opacity', (100 - (frosted ? transparency : 0)) + '%');
    syncMat();
  }

  async function select(id) {
    const previous = state.settings.wallpaperId;
    state.settings.wallpaperId = id; apply();
    try { await persist(); } catch { state.settings.wallpaperId = previous; apply(); }
    const grid = $('#wallpaperGrid');
    if (grid) { const host = grid.closest('#settingsWallpapers') || $('#settingsBody'); render(host, host.querySelector('[data-wallpaper-kind][aria-pressed=true]')?.dataset.wallpaperKind || 'image'); }
  }

  function render(body, kind = 'image') {
    window.disposeWallpaperEditor?.();
    const transparency = Math.min(100, Math.max(0, Number(state.settings.sidebarTransparency) || 0));
    body.innerHTML = '';
    const section = settingsUI.section(body, { title: '壁纸与背景' });
    const choices = document.createElement('div'); choices.className = 'wallpaper-kinds'; choices.setAttribute('role', 'group'); choices.setAttribute('aria-label', '壁纸类型');
    choices.innerHTML = Object.entries(kinds).map(([key, [ico, name]]) => `<button type="button" class="icon-btn" data-wallpaper-kind="${key}" title="${name}" aria-label="${name}" aria-pressed="${key === kind}">${icon(ico)}</button>`).join('');
    settingsUI.row(section, { label: '壁纸类型', note: '选择图片、视频或网页。没有合适的壁纸时，可以保留纯色背景。', control: choices });
    choices.querySelectorAll('button').forEach(button => button.onclick = () => render(body, button.dataset.wallpaperKind));
    settingsUI.switchRow(section, { label: '侧边栏磨砂透明', note: '透出壁纸并柔化静态背景。视频壁纸会自动关闭模糊以保持流畅。', value: state.settings.sidebarFrosted ?? transparency > 0, onChange: value => { state.settings.sidebarFrosted = value; if (value && !Number(state.settings.sidebarTransparency)) state.settings.sidebarTransparency = 32; apply(); scheduleSave(); } });
    if (state.settings.sidebarFrosted ?? transparency > 0) settingsUI.sliderRow(section, { id: 'sidebarTransparency', label: '透明度', note: '调整侧边栏能透出多少壁纸。', value: transparency, onInput: value => { state.settings.sidebarTransparency = value; apply(); scheduleSave(); } });
    section.insertAdjacentHTML('beforeend', '<div class="wallpaper-grid" id="wallpaperGrid"></div>');
    const grid = $('#wallpaperGrid');
    const plain = document.createElement('button'); plain.className = 'wallpaper-tile plain-wallpaper'; plain.title = '无壁纸'; plain.setAttribute('aria-pressed', String(!state.settings.wallpaperId)); plain.innerHTML = icon('ban') + '<span>无壁纸</span>'; plain.onclick = () => select(''); grid.append(plain);
    for (const item of (state.settings.wallpapers || []).filter(w => w.kind === kind)) {
      const tile = document.createElement('article'); tile.className = 'wallpaper-tile'; tile.dataset.id = item.id;
      tile.classList.toggle('selected', item.id === state.settings.wallpaperId);
      const choose = document.createElement('button'); choose.className = 'wallpaper-thumbnail'; choose.title = item.name; choose.setAttribute('aria-label', item.name); choose.setAttribute('aria-pressed', String(item.id === state.settings.wallpaperId));
      // Web pages load only in the editor and active background, never once per tile.
      const image = item.kind === 'web' ? null : media(item, true);
      if (image) { effect(choose, item); choose.append(image); } else choose.innerHTML = icon(kinds[item.kind]?.[0] || 'image');
      choose.onclick = () => select(item.id);
      const footer = document.createElement('div'); footer.className = 'wallpaper-tile-footer';
      const name = document.createElement('span'); name.textContent = item.name; name.title = item.name;
      footer.append(name, button('pencil', '编辑壁纸', () => editor(body, item)), button('trash-2', '删除壁纸', async () => {
        if (!await appConfirm({ title: '删除壁纸？', message: `将删除“${item.name}”。`, accept: '删除壁纸', icon: 'trash-2' })) return;
        const previous = state.settings.wallpapers, selected = state.settings.wallpaperId;
        state.settings.wallpapers = previous.filter(w => w.id !== item.id);
        if (selected === item.id) state.settings.wallpaperId = '';
        try { await persist(); }
        catch (error) { state.settings.wallpapers = previous; state.settings.wallpaperId = selected; apply(); render(body, kind); return; }
        apply(); render(body, kind);
        if (item.kind !== 'web') api.deleteWallpaperAsset(item.url).catch(error => notice(error.message, true));
      }));
      tile.append(choose, footer); grid.append(tile);
    }
    const add = button('plus', '新建壁纸', () => editor(body, { kind })); add.id = 'addWallpaper'; add.className = 'wallpaper-tile add-wallpaper'; grid.append(add);
    applyTheme(); icons();
  }

  function editor(body, existing) {
    const draft = { id: crypto.randomUUID(), name: '', description: '', source: '', url: '', fit: 'cover', blur: 0, brightness: 70, x: 50, y: 50, ...existing };
    const pending = new Set(); let disposed = false;
    const dispose = () => { disposed = true; for (const url of pending) api.deleteWallpaperAsset(url).catch(() => {}); pending.clear(); if (window.disposeWallpaperEditor === dispose) window.disposeWallpaperEditor = null; };
    window.disposeWallpaperEditor = dispose;
    body.innerHTML = `<div class="subpage-header"><button class="icon-btn" id="wallpaperBack" title="返回壁纸" aria-label="返回壁纸">${icon('arrow-left')}</button><strong>${existing.id ? '编辑壁纸' : '新建壁纸'}</strong></div><form id="wallpaperForm"><div class="wallpaper-editor-top"><div><div class="wallpaper-preview" id="wallpaperPreview"></div>${draft.kind === 'web' ? '' : `<button type="button" class="command" id="chooseWallpaper">${icon('upload')}${draft.kind === 'video' ? '选择视频' : '选择图片'}</button>`}</div><div><label class="field">名称<input id="wallpaperName" maxlength="80" required value="${escape(draft.name)}"></label><label class="field">介绍<input id="wallpaperDescription" maxlength="240" value="${escape(draft.description)}"></label><label class="field">来源<input id="wallpaperSource" maxlength="500" value="${escape(draft.source)}"></label></div></div>${draft.kind === 'web' ? `<label class="field">网页地址<input id="wallpaperUrl" type="url" required placeholder="https://" value="${escape(draft.url)}"></label><button type="button" class="command" id="previewWallpaper">${icon('refresh-cw')}预览</button>` : `<label class="field">画面适配<select id="wallpaperFit"><option value="cover">填充</option><option value="contain">完整显示</option><option value="fill">拉伸</option></select></label>`}<div class="wallpaper-adjustments">${[['blur','高斯模糊',30,'px'],['brightness','亮度',150,'%'],...(draft.kind === 'web' ? [] : [['x','水平位置',100,'%'],['y','垂直位置',100,'%']])].map(([key,label,max,unit]) => `<label class="setting-row range-setting"><span>${label}</span><input type="range" id="wallpaper-${key}" min="0" max="${max}" value="${draft[key]}" aria-label="${label}"><output>${draft[key]}${unit}</output></label>`).join('')}</div><div class="form-actions"><button class="command" id="saveWallpaper" type="submit">${icon('check')}保存并使用</button><button class="command" id="cancelWallpaper" type="button">取消</button></div><p id="wallpaperStatus" role="status"></p></form>`;
    settingsUI.fieldRows(body, {
      wallpaperName: '显示在壁纸库中的名称。', wallpaperDescription: '可选，记录壁纸的内容或用途。',
      wallpaperSource: '可选，记录文件出处或作者。', wallpaperUrl: '输入以 HTTPS 开头的壁纸网页地址。',
      wallpaperFit: '选择填满窗口、保留完整画面，或拉伸以匹配窗口尺寸。',
    });
    const preview = $('#wallpaperPreview');
    const updatePreview = () => {
      preview.replaceChildren(); const el = media(draft); if (el) { preview.append(el); if (draft.kind !== 'web') el.onerror = () => { if (!disposed) $('#wallpaperStatus').textContent = '壁纸无法读取，请重新选择文件'; }; }
      else preview.innerHTML = icon(kinds[draft.kind][0]); effect(preview, draft);
    };
    const back = () => { dispose(); render(body, draft.kind); };
    $('#wallpaperBack').onclick = back; $('#cancelWallpaper').onclick = back;
    $('#chooseWallpaper')?.addEventListener('click', async () => {
      const choose = $('#chooseWallpaper'); choose.disabled = true;
      try {
        const result = await api.chooseWallpaper(draft.kind); if (!result) return;
        if (disposed) { await api.deleteWallpaperAsset(result.url); return; }
        for (const url of pending) await api.deleteWallpaperAsset(url);
        pending.clear(); pending.add(result.url); Object.assign(draft, result);
        if (!$('#wallpaperName').value) $('#wallpaperName').value = result.name;
        $('#wallpaperSource').value = result.source; $('#wallpaperStatus').textContent = ''; updatePreview();
      } catch (error) { if (!disposed) $('#wallpaperStatus').textContent = error.message; }
      finally { choose.disabled = false; }
    });
    const readUrl = () => { const url = new URL($('#wallpaperUrl').value); if (url.protocol !== 'https:' || url.username || url.password) throw new Error('请输入 HTTPS 网页地址'); return url.href; };
    $('#previewWallpaper')?.addEventListener('click', () => { try { draft.url = readUrl(); $('#wallpaperStatus').textContent = ''; updatePreview(); } catch (error) { $('#wallpaperStatus').textContent = error.message; } });
    if ($('#wallpaperFit')) { $('#wallpaperFit').value = draft.fit; $('#wallpaperFit').onchange = event => { draft.fit = event.target.value; effect(preview, draft); }; }
    body.querySelectorAll('input[type=range]').forEach(input => input.oninput = () => { const key = input.id.replace('wallpaper-', ''); draft[key] = Number(input.value); input.nextElementSibling.value = input.value + (key === 'blur' ? 'px' : '%'); effect(preview, draft); });
    $('#wallpaperForm').onsubmit = async event => {
      event.preventDefault(); const saveButton = $('#saveWallpaper'); saveButton.disabled = true;
      const previous = state.settings.wallpapers || [], selected = state.settings.wallpaperId;
      try {
        if (draft.kind === 'web') draft.url = readUrl();
        if (!draft.url) throw new Error(draft.kind === 'video' ? '请先选择视频' : '请先选择图片');
        if (!existing.id && previous.length >= 24) throw new Error('最多保存 24 张壁纸');
        draft.name = $('#wallpaperName').value.trim(); if (!draft.name) throw new Error('请输入名称');
        draft.description = $('#wallpaperDescription').value.trim(); draft.source = $('#wallpaperSource').value.trim();
        state.settings.wallpapers = [...previous.filter(w => w.id !== draft.id), draft]; state.settings.wallpaperId = draft.id;
        await persist(); pending.delete(draft.url); apply(); back();
        if (existing.url && existing.url !== draft.url && existing.kind !== 'web') api.deleteWallpaperAsset(existing.url).catch(error => notice(error.message, true));
      } catch (error) { state.settings.wallpapers = previous; state.settings.wallpaperId = selected; if (!disposed) $('#wallpaperStatus').textContent = error.message; else notice(error.message, true); }
      finally { saveButton.disabled = false; }
    };
    updatePreview(); icons();
  }
  window.wallpapers = { apply, render };
})();
