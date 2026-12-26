'use strict';
// Editor mode: a floating frosted taskbar over the home content.
//
// This is not a sidebar panel. Everything lives in one rounded, translucent
// bar that floats above the page (like a dock): font, size, zoom, thinking
// strength, accent multi-select, wallpaper and save. Drag anywhere on the bar
// to move it; the position is kept in `settings.editorDock` so it comes back
// where it was left. In editor mode the movable regions get a thin purple
// outline and headings marked `data-editor-text` can be edited on double click.
(() => {
  const $ = selector => document.querySelector(selector);
  const icon = name => `<i data-lucide="${name}"></i>`;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const FONTS = [
    ['ui', '界面', 'var(--font-ui)'],
    ['inter', 'Inter', '"Inter Variable", "Inter", sans-serif'],
    ['noto', '思源黑体', '"Noto Sans SC", sans-serif'],
    ['mono', '等宽', 'var(--font-code)'],
  ];
  let active = false, dock = null, anchor = null;

  function editorSettings() {
    state.settings.editor ||= { font: 'ui', size: 14, zoom: 1, accents: [state.settings.accent || '#f1f1f1'] };
    const value = state.settings.editor;
    return value;
  }
  const save = () => { try { scheduleSave(); } catch { /* state not ready yet */ } };

  function applyTypography() {
    const editor = editorSettings();
    const root = document.documentElement;
    root.style.setProperty('--composer-font', (FONTS.find(f => f[0] === editor.font) || FONTS[0])[2]);
    root.style.setProperty('--composer-size', clamp(Number(editor.size) || 14, 12, 22) + 'px');
  }

  // Positional math is absolute only. A centring transform would make the very
  // first pointer move jump by half the dock's width, so the dock is placed with
  // left/top from the start and keeps no transform.
  function place(node, saved) {
    if (!node) return;
    node.style.transform = 'none';
    node.style.bottom = 'auto';
    const x = saved ? saved.x : Math.round((innerWidth - node.offsetWidth) / 2);
    const y = saved ? saved.y : Math.round(innerHeight - node.offsetHeight - 22);
    node.style.left = clamp(x, 8, Math.max(8, innerWidth - node.offsetWidth - 8)) + 'px';
    node.style.top = clamp(y, 8, Math.max(8, innerHeight - node.offsetHeight - 8)) + 'px';
  }

  function buildDock() {
    if (dock) return dock;
    const editor = editorSettings();
    dock = document.createElement('div');
    dock.id = 'editorDock'; dock.className = 'editor-dock'; dock.hidden = true;
    dock.setAttribute('role', 'toolbar'); dock.setAttribute('aria-label', '编辑模式');
    dock.innerHTML = `
      <button class="editor-dock-grip" data-editor-grip title="拖动这一栏" aria-label="拖动编辑栏">${icon('grip-horizontal')}</button>
      <span class="editor-dock-title">${icon('pencil-ruler')}<strong>编辑</strong></span>
      <span class="editor-dock-group">
        <label class="editor-dock-font"><select data-editor-font aria-label="字体">${FONTS.map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}</select></label>
      </span>
      <span class="editor-dock-divider" aria-hidden="true"></span>
      <button class="editor-dock-button" data-editor-wallpaper>${icon('image')}</button>
      <button class="editor-dock-button" data-editor-save>${icon('check')}</button>
      <button class="editor-dock-button" data-editor-exit title="退出编辑模式">${icon('x')}</button>`;
    $('#app').append(dock);

    const font = dock.querySelector('[data-editor-font]');
    font.value = editor.font || 'ui';
    // One short row: font family is the only type control kept here. Size and
    // accent colours are settings, not dock controls.
    font.onchange = () => { editorSettings().font = font.value; applyTypography(); save(); };
    dock.querySelector('[data-editor-wallpaper]').onclick = () => showSettings(12);
    dock.querySelector('[data-editor-save]').onclick = async () => { await persist(); notice('编辑设置已保存'); };
    dock.querySelector('[data-editor-exit]').onclick = () => setMode(false);

    // Drag: anywhere on the bar that is not an interactive control.
    const grip = dock.querySelector('[data-editor-grip]');
    const startDrag = event => {
      if (event.button !== 0 || (event.target.closest('input,select,button,output') && !event.target.closest('[data-editor-grip]'))) return;
      event.preventDefault();
      const box = dock.getBoundingClientRect();
      // Pin the current position in absolute coordinates first, so the grab
      // point stays under the cursor for the whole drag.
      dock.style.transform = 'none';
      dock.style.left = box.left + 'px';
      dock.style.top = box.top + 'px';
      dock.style.bottom = 'auto';
      const offset = { x: event.clientX - box.left, y: event.clientY - box.top };
      dock.classList.add('dragging');
      const move = moveEvent => {
        dock.style.left = clamp(moveEvent.clientX - offset.x, 8, innerWidth - dock.offsetWidth - 8) + 'px';
        dock.style.top = clamp(moveEvent.clientY - offset.y, 8, innerHeight - dock.offsetHeight - 8) + 'px';
      };
      const end = () => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', end);
        dock.classList.remove('dragging');
        const rect = dock.getBoundingClientRect();
        state.settings.editorDock = { x: Math.round(rect.left), y: Math.round(rect.top) };
        save();
      };
      addEventListener('pointermove', move); addEventListener('pointerup', end);
    };
    dock.addEventListener('pointerdown', startDrag);
    grip.tabIndex = -1;
    place(dock, state.settings.editorDock);
    lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
    return dock;
  }

  // Editable headings: double click to edit, capped at 14 characters (the
  // welcome wordmark is a single short word), Escape or an empty result
  // restores the original text. Saved edits are applied on every entry so the
  // heading survives restarts and session switches.
  const EDIT_LIMIT = 14;
  // The wordmark is spans inside .brand-art; writing textContent into the
  // wrapper deleted them and the heading collapsed to body size. Only the
  // visible text node changes, so the 38px class chain survives.
  function headingTextNode(node) {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let found = null, current;
    while ((current = walker.nextNode())) { if (current.nodeValue.trim()) { found = current; break; } }
    if (!found) { found = document.createTextNode(''); node.append(found); }
    return found;
  }
  function setHeadingText(node, text) {
    // A contenteditable session may flatten the children to a bare text node.
    // The wordmark's size lives on .brand-word, so an empty wrapper has to be
    // rebuilt before the text is written back.
    if (!node.querySelector('.brand-word') && node.children.length === 0) {
      node.innerHTML = window.brandArt.markup('welcome');
    }
    const word = node.querySelector('.brand-word');
    if (word) { window.brandArt.setText(word, text); return; }
    const target = headingTextNode(node);
    for (const other of [...node.childNodes]) if (other.nodeType === Node.TEXT_NODE && other !== target) other.remove();
    target.nodeValue = text;
  }
  function applySavedTexts() {
    const saved = state.settings?.editorTexts || {};
    document.querySelectorAll('[data-editor-text]').forEach(node => {
      const value = saved[node.dataset.editorText];
      if (value) setHeadingText(node, value);
    });
  }
  function bindEditable() {
    document.addEventListener('dblclick', event => {
      if (!active) return;
      const target = event.target.closest('[data-editor-text]');
      if (!target || target.isContentEditable) return;
      event.preventDefault();
      const original = target.textContent.trim();
      headingTextNode(target);
      target.contentEditable = 'true';
      target.spellcheck = false;
      target.setAttribute('aria-label', '编辑标题，最多 14 个字符');
      target.focus();
      const range = document.createRange(); range.selectNodeContents(target);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      // Enforce the cap on every keystroke and paste, keeping the caret at the
      // end instead of letting the browser accept and then trim the overflow.
      const clamp = () => {
        let text = target.textContent.replace(/s+/g, ' ').trimStart();
        if (text.length <= EDIT_LIMIT) return;
        text = [...text].slice(0, EDIT_LIMIT).join('');
        setHeadingText(target, text);
        const end = document.createRange(); end.selectNodeContents(target); end.collapse(false);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(end);
      };
      let finished = false;
      const finish = (restore = false) => {
        if (finished) return; finished = true;
        target.removeEventListener('input', clamp);
        target.contentEditable = 'false';
        target.removeAttribute('aria-label');
        const text = restore ? original : target.textContent.trim();
        if (!text) { setHeadingText(target, original); return; }
        setHeadingText(target, text);
        state.settings.editorTexts = { ...(state.settings.editorTexts || {}), [target.dataset.editorText]: text };
        save();
      };
      target.addEventListener('input', clamp);
      target.addEventListener('blur', () => finish(false), { once: true });
      target.addEventListener('keydown', key => {
        if (key.key === 'Enter' || key.key === 'Escape') { key.preventDefault(); if (key.key === 'Escape') setHeadingText(target, original); target.blur(); }
      });
    });
  }

  // Think strength is edited through the composer's own reasoning menu; editor
  // mode no longer swaps it for a slider.

  function setMode(value) {
    active = Boolean(value);
    const bar = buildDock();
    bar.hidden = !active;
    $('#app').classList.toggle('editor-mode', active);
    if (active) {
      place(bar, state.settings.editorDock);
      applyTypography();
      applySavedTexts();
    }
    lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
  }

  // The toolbar pen opens the separate UI Designer window.
  function mountEntry() {
    if ($('#editorModeBtn')) return;
    const host = $('.app-toolbar .top-actions');
    if (!host) return;
    const button = document.createElement('button');
    button.className = 'icon-btn'; button.id = 'editorModeBtn'; button.title = 'Aelunae - UI Designer';
    button.setAttribute('aria-label', '打开 Aelunae - UI Designer');
    button.innerHTML = icon('pencil-ruler');
    button.onclick = async () => {
      try { await window.aelunae.openUiDesigner(); }
      catch (error) { notice(error.message || '无法打开 UI Designer', true); }
    };
    host.append(button);
  }

  function initialize() {
    bindEditable();
    mountEntry();
    applySavedTexts();
    if (state.settings.editor) applyTypography();
    addEventListener('keydown', event => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'e') {
        event.preventDefault();
        setMode(!active);
      }
    });
  }

  window.editorMode = {
    initialize, toggle: () => setMode(!active), setMode, isActive: () => active,
    applyTypography, applyLayout: applyTypography,
  };
})();
