'use strict';
// Image view: one dark stage with a floating toolbar, wheel/button zoom around
// the cursor, drag pan, rotation, fit/actual size and a collection navigator.
// It reuses #filePreviewDialog so every entry point shares one viewer.
(() => {
  const $ = selector => document.querySelector(selector);
  let state = null;

  function open(src, title = '', options = {}) {
    const dialog = $('#filePreviewDialog'), body = $('#filePreviewBody');
    if (!dialog || !body) return;
    const items = Array.isArray(options.items) && options.items.length ? options.items : null;
    const index = Math.max(0, Math.min((items?.length || 1) - 1, Number(options.index) || 0));
    $('#filePreviewTitle').textContent = title || '图片查看';
    body.classList.add('image-viewer');
    dialog.classList.add('image-mode');
    body.innerHTML = `<div class="image-viewer-stage"><img class="image-viewer-image" alt=""><div class="image-viewer-toolbar" role="toolbar" aria-label="图片操作"><button class="icon-btn image-viewer-prev" type="button" title="上一张" aria-label="上一张">${icon('chevron-left')}</button><span class="image-viewer-count" aria-live="polite"></span><button class="icon-btn image-viewer-next" type="button" title="下一张" aria-label="下一张">${icon('chevron-right')}</button><span class="image-viewer-sep"></span><button class="icon-btn" type="button" data-view="out" title="缩小" aria-label="缩小">${icon('minus')}</button><span class="image-viewer-zoom" aria-live="polite">100%</span><button class="icon-btn" type="button" data-view="in" title="放大" aria-label="放大">${icon('plus')}</button><span class="image-viewer-sep"></span><button class="icon-btn" type="button" data-view="rotate" title="旋转" aria-label="旋转">${icon('rotate-cw')}</button><button class="icon-btn" type="button" data-view="fit" title="适应窗口" aria-label="适应窗口">${icon('fit-window')}</button><button class="icon-btn" type="button" data-view="actual" title="原始大小" aria-label="原始大小">${icon('actual-size')}</button></div></div>`;
    window.lucide?.createIcons();
    const stage = body.querySelector('.image-viewer-stage'), image = body.querySelector('.image-viewer-image');
    const zoomLabel = body.querySelector('.image-viewer-zoom'), counter = body.querySelector('.image-viewer-count');
    const prev = body.querySelector('.image-viewer-prev'), next = body.querySelector('.image-viewer-next');
    state = { scale: 1, x: 0, y: 0, rotate: 0, drag: null, natural: { w: 0, h: 0 }, items, index };
    if (options.localizeControls) {
      // App-owned controls only: the preview body is excluded from automatic
      // translation so filenames and image descriptions remain verbatim.
      const controls = [...body.querySelectorAll('.image-viewer-toolbar[aria-label], .image-viewer-toolbar [aria-label]')]
        .map(node => [node, node.getAttribute('aria-label')]);
      state.localize = () => {
        for (const [node, source] of controls) {
          const label = window.i18n.translate(source);
          node.setAttribute('aria-label', label);
          if (node.hasAttribute('title')) node.title = label;
        }
      };
      state.localize();
    }
    const apply = () => {
      image.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale}) rotate(${state.rotate}deg)`;
      zoomLabel.textContent = Math.round(state.scale * 100) + '%';
    };
    const fit = () => {
      if (!state.natural.w) return;
      const box = stage.getBoundingClientRect();
      state.scale = Math.min(1, Math.min((box.width - 32) / state.natural.w, (box.height - 32) / state.natural.h));
      state.x = 0; state.y = 0; state.rotate = 0; apply();
    };
    const zoomAt = (factor, clientX, clientY) => {
      const box = stage.getBoundingClientRect(), cx = clientX ?? (box.left + box.width / 2), cy = clientY ?? (box.top + box.height / 2);
      const before = state.scale;
      state.scale = Math.max(0.05, Math.min(12, state.scale * factor));
      const ratio = state.scale / before;
      state.x = (state.x - (cx - box.left - box.width / 2)) * ratio + (cx - box.left - box.width / 2);
      state.y = (state.y - (cy - box.top - box.height / 2)) * ratio + (cy - box.top - box.height / 2);
      apply();
    };
    const syncChrome = () => {
      const multiple = Boolean(state.items && state.items.length > 1);
      prev.hidden = next.hidden = counter.hidden = !multiple;
      counter.textContent = multiple ? `${state.index + 1} / ${state.items.length}` : '';
      prev.disabled = next.disabled = !multiple;
    };
    const show = step => {
      if (!state.items?.length) return;
      state.index = (state.index + step + state.items.length) % state.items.length;
      const item = state.items[state.index];
      $('#filePreviewTitle').textContent = item.name || '图片查看';
      state.natural = { w: 0, h: 0 }; state.scale = 1; state.x = 0; state.y = 0; state.rotate = 0; apply();
      image.alt = item.name || '';
      image.dataset.quickAskImageId = item.id || '';
      image.src = item.data;
      if (image.complete && image.naturalWidth) image.onload();
      syncChrome();
    };
    image.onload = () => { state.natural = { w: image.naturalWidth, h: image.naturalHeight }; fit(); };
    image.alt = title;
    image.dataset.quickAskImageId = items?.[index]?.id || '';
    image.src = src;
    if (image.complete && image.naturalWidth) image.onload();
    syncChrome();
    prev.onclick = () => show(-1); next.onclick = () => show(1);
    stage.addEventListener('wheel', event => { event.preventDefault(); zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX, event.clientY); }, { passive: false });
    stage.addEventListener('pointerdown', event => { if (event.target.closest('.image-viewer-toolbar')) return; state.drag = { id: event.pointerId, x: event.clientX - state.x, y: event.clientY - state.y }; stage.setPointerCapture(event.pointerId); stage.classList.add('dragging'); });
    stage.addEventListener('pointermove', event => { if (!state.drag || event.pointerId !== state.drag.id) return; state.x = event.clientX - state.drag.x; state.y = event.clientY - state.drag.y; apply(); });
    const end = () => { state.drag = null; stage.classList.remove('dragging'); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('dblclick', event => { if (event.target.closest('.image-viewer-toolbar')) return; if (state.scale > 1.01) fit(); else { state.scale = 1; state.x = 0; state.y = 0; apply(); } });
    body.querySelectorAll('[data-view]').forEach(button => { button.onclick = () => {
      const action = button.dataset.view;
      if (action === 'in') zoomAt(1.25);
      if (action === 'out') zoomAt(.8);
      if (action === 'rotate') { state.rotate = (state.rotate + 90) % 360; apply(); }
      if (action === 'fit') fit();
      if (action === 'actual') { state.scale = 1; state.x = 0; state.y = 0; apply(); }
    }; });
    dialog.onkeydown = event => {
      if (event.key === 'ArrowLeft' && state.items?.length > 1) { event.preventDefault(); show(-1); }
      if (event.key === 'ArrowRight' && state.items?.length > 1) { event.preventDefault(); show(1); }
      if (event.key === '+' || event.key === '=') zoomAt(1.25);
      if (event.key === '-') zoomAt(.8);
      if (event.key.toLowerCase() === 'r') { state.rotate = (state.rotate + 90) % 360; apply(); }
      if (event.key === '0') fit();
    };
    if (!dialog.open) dialog.showModal();
  }

  function close() { const dialog = $('#filePreviewDialog'); if (!dialog) return; dialog.classList.remove('image-mode'); $('#filePreviewBody')?.classList.remove('image-viewer'); dialog.onkeydown = null; if (dialog.open) dialog.close(); }

  // The header X closes the dialog directly; reset the image-mode classes so a
  // later text preview reuses the dialog in its normal shape.
  function bindDialog() {
    const dialog = $('#filePreviewDialog');
    dialog?.addEventListener('close', () => {
      dialog.classList.remove('image-mode');
      $('#filePreviewBody')?.classList.remove('image-viewer');
      dialog.onkeydown = null;
    });
  }

  function localizeControls() { if ($('#filePreviewDialog')?.open) state?.localize?.(); }
  window.imageView = { open, close, bindDialog, localizeControls };
})();
