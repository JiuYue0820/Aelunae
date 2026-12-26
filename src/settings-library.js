'use strict';
// The settings shell can be exited by Back, search, tabs, Close or Escape.
// Bind the guard to the mounted editor, not to the settings route number.
window.settingsLibrary = (() => {
  const guards = new WeakMap();
  function guard(editor, { dirty = () => false, busy = () => false, onLeave = () => {} }) {
    let confirming = false;
    const exit = async next => {
      if (confirming || busy()) return;
      if (dirty()) {
        confirming = true;
        try {
          if (!await appConfirm({ title: '放弃未保存的修改？', message: '离开后，本次修改不会保存。', accept: '放弃修改' })) return;
        } finally { confirming = false; }
        if (!editor.isConnected || busy()) return;
      }
      const pending = onLeave();
      if (pending?.then) {
        confirming = true;
        try { if (await pending === false) return; }
        finally { confirming = false; }
        if (!editor.isConnected || busy()) return;
      }
      return next();
    };
    editor.dataset.settingsLibraryEditor = '';
    guards.set(editor, exit);
    return exit;
  }
  function withEditorExit(next) {
    const exit = guards.get(document.querySelector('#settings.open [data-settings-library-editor]'));
    return exit ? exit(next) : next();
  }
  function row({ glyph, name, detail = '', literal = true }) {
    const element = document.createElement('article');
    element.className = 'skills-row';
    element.innerHTML = `<span class="skills-symbol" aria-hidden="true">${icon(glyph)}</span><div class="skills-copy"${literal ? ' translate="no"' : ''}><strong title="${escape(name)}">${escape(name)}</strong><small title="${escape(detail)}">${escape(detail)}</small></div><div class="skills-row-actions"></div>`;
    return element;
  }
  function heading(host, glyph, title, note, actions = []) {
    const header = document.createElement('div'); header.className = 'skills-upload';
    header.innerHTML = `<div class="skills-upload-copy"><span class="skills-upload-icon" aria-hidden="true">${icon(glyph)}</span><div><h5>${escape(title)}</h5><p>${escape(note)}</p></div></div><div class="skills-actions"></div>`;
    header.lastElementChild.append(...actions); host.append(header);
  }
  return { guard, withEditorExit, row, heading };
})();
