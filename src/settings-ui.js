'use strict';
// Shared construction helpers for the settings surface. Pages describe what a
// control *is* (a switch, a choice, an action) and these build the markup, so
// every page keeps the same rhythm without repeating markup by hand.
(() => {
  const html = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const glyph = name => `<i data-lucide="${name}"></i>`;
  let sequence = 0;
  const identifier = prefix => `settings-${prefix}-${++sequence}`;

  function reportError(control, error) {
    const host = control.closest('.setting-row,.settings-section-card,.settings-list') || control.parentElement;
    if (!host?.isConnected) return;
    let status = host.querySelector(':scope > .settings-control-error');
    if (!status) {
      status = document.createElement('p');
      status.className = 'settings-control-error'; status.setAttribute('role', 'alert');
      host.append(status);
    }
    status.textContent = error?.message || String(error);
  }

  // Keep saving actions single-flight and surface failures beside the control.
  // A rejected settings promise must not become an unhandled renderer error.
  function invoke(control, callback, recover = null) {
    if (control.dataset.pending === 'true') return;
    const host = control.closest('.setting-row,.settings-section-card,.settings-list');
    host?.querySelector(':scope > .settings-control-error')?.remove();
    const failed = error => { recover?.(); reportError(control, error); };
    try {
      const result = callback();
      if (!result || typeof result.then !== 'function') return result;
      // A callback that already disabled its control owns its availability.
      const restoreEnabled = !control.disabled;
      control.dataset.pending = 'true'; control.disabled = true; control.setAttribute('aria-busy', 'true');
      return Promise.resolve(result).catch(failed).finally(() => {
        delete control.dataset.pending;
        if (restoreEnabled) control.disabled = false;
        control.removeAttribute('aria-busy');
      });
    } catch (error) { failed(error); }
  }

  // A page is a stack of sections. Each carries a title, an optional one-line
  // explanation, and either a bordered card or a plain list of rows.
  function section(host, { title, icon = '', note = '', card = true, id = '' } = {}) {
    const element = document.createElement('section');
    element.className = 'settings-section';
    if (id) element.id = id;
    const headingId = identifier('section');
    if (title) element.setAttribute('aria-labelledby', headingId);
    element.innerHTML = `${title ? `<header>${icon ? `<span class="settings-section-icon" aria-hidden="true">${glyph(icon)}</span>` : ''}<strong id="${headingId}">${html(title)}</strong></header>` : ''}${note ? `<p>${html(note)}</p>` : ''}<div class="${card ? 'settings-section-card' : 'settings-list'}"></div>`;
    host.append(element);
    return element.lastElementChild;
  }

  function row(host, { label, note = '', control = null, stacked = false, sub = false, id = '' } = {}) {
    const element = document.createElement('div');
    element.className = `setting-row${stacked ? ' stacked' : ''}${sub ? ' sub' : ''}`;
    if (id) element.id = id;
    element.dataset.settingLabel = label;
    const labelId = identifier('label'), noteId = labelId + '-note';
    element.innerHTML = `<div><strong id="${labelId}">${html(label)}</strong>${note ? `<small id="${noteId}">${html(note)}</small>` : ''}</div>`;
    if (control) {
      if (control.matches('input,select,textarea,button') && !control.hasAttribute('aria-label')) control.setAttribute('aria-labelledby', labelId);
      if (note && control.matches('input,select,textarea')) control.setAttribute('aria-describedby', noteId);
      element.append(control);
    }
    host.append(element);
    return element;
  }

  // Keep the actual input in its original label so visibility, validation and
  // the select enhancement keep working in secondary editors.
  function fieldRows(host, descriptions) {
    for (const [id, note] of Object.entries(descriptions)) {
      const control = host.querySelector('#' + id);
      const field = control?.closest('label');
      if (!field || field.classList.contains('settings-field-row')) continue;
      const titleNode = [...field.childNodes].find(node => (node.nodeType === Node.TEXT_NODE || node.nodeName === 'SPAN') && node.textContent.trim());
      if (!titleNode) continue;
      const labelId = identifier('field'), noteId = labelId + '-note';
      const copy = document.createElement('span'); copy.className = 'settings-field-copy';
      copy.innerHTML = `<strong id="${labelId}">${html(titleNode.textContent.trim())}</strong>${note ? `<small id="${noteId}">${html(note)}</small>` : ''}`;
      titleNode.remove(); field.prepend(copy); field.classList.add('settings-field-row');
      control.setAttribute('aria-labelledby', labelId);
      if (note) control.setAttribute('aria-describedby', noteId);
    }
  }

  // Native checkbox, restyled as a switch: keeps form semantics, keyboard
  // behaviour and programmatic check/uncheck working for callers.
  function switchInput({ checked, onChange, id = '', label = '' }) {
    const wrapper = document.createElement('label');
    wrapper.className = 'switch';
    wrapper.innerHTML = `<input type="checkbox"${id ? ` id="${html(id)}"` : ''}${checked ? ' checked' : ''}${label ? ` aria-label="${html(label)}"` : ''}><i aria-hidden="true"></i>`;
    const input = wrapper.querySelector('input');
    input.onchange = () => invoke(input, () => onChange(input.checked), () => { input.checked = !input.checked; });
    return wrapper;
  }

  function switchRow(host, { label, note = '', value, onChange, id = '' }) {
    const element = row(host, { label, note });
    element.append(switchInput({ checked: value, onChange, id, label }));
    if (note) element.querySelector('input').setAttribute('aria-describedby', element.querySelector('small').id);
    return element;
  }

  function action(label, onClick, { icon = '', variant = '', title = '' } = {}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `settings-action${variant ? ' ' + variant : ''}`;
    button.innerHTML = `${icon ? glyph(icon) : ''}<span>${html(label)}</span>`;
    if (title) { button.title = title; button.setAttribute('aria-label', title); }
    button.onclick = event => invoke(button, () => onClick(event));
    return button;
  }

  function actionRow(host, { label, note = '', actions = [], id = '' }) {
    const group = document.createElement('div');
    group.className = 'settings-chips';
    for (const item of actions) group.append(item);
    return row(host, { label, note, id, control: group });
  }

  function badge(label, variant = 'neutral') {
    const host = document.createElement('span'); host.className = 'astryx-control settings-component-badge';
    if (window.astryxUI?.mount) window.astryxUI.mount(host, 'Badge', { label, variant });
    else { host.classList.add('settings-tag'); host.textContent = label; }
    return host;
  }

  function sliderRow(host, { label, note = '', value, min = 0, max = 100, step = 1, unit = '%', format = null, onInput, id = '' }) {
    const wrapper = document.createElement('label');
    wrapper.className = 'setting-row range-setting';
    wrapper.dataset.settingLabel = label;
    if (id) wrapper.id = id + 'Row';
    const text = v => format ? format(Number(v)) : Number(v) + unit;
    const inputId = id || identifier('range'), noteId = inputId + '-note';
    wrapper.innerHTML = `<span><strong>${html(label)}</strong>${note ? `<small id="${noteId}">${html(note)}</small>` : ''}</span><input id="${inputId}" type="range" min="${Number(min)}" max="${Number(max)}" step="${Number(step)}" value="${Number(value)}" aria-label="${html(label)}"${note ? ` aria-describedby="${noteId}"` : ''}><output for="${inputId}">${html(text(value))}</output>`;
    const input = wrapper.querySelector('input'), output = wrapper.querySelector('output');
    const refresh = () => {
      const display = text(input.value); output.textContent = display; input.setAttribute('aria-valuetext', display);
      input.style.setProperty('--range-progress', `${max > min ? (Number(input.value) - min) / (max - min) * 100 : 0}%`);
    };
    refresh();
    input.oninput = () => { refresh(); invoke(input, () => onInput(Number(input.value))); };
    host.append(wrapper);
    return wrapper;
  }

  function empty(host, { icon = 'sparkles', title, note = '' } = {}) {
    const element = document.createElement('div');
    element.className = 'empty-state';
    element.innerHTML = `<div class="empty-icon">${glyph(icon)}</div><strong>${html(title)}</strong>${note ? `<p>${html(note)}</p>` : ''}`;
    host.append(element);
    window.lucide?.createIcons();
    return element;
  }

  // A shared search sidebar. Results identify actual controls or sections, not
  // just destinations; the full tab list returns as soon as the query clears.
  function navigation(nav, tabs, entries, open) {
    const input = nav.querySelector('#settingsSearch');
    const clearButton = nav.querySelector('.settings-search-clear');
    const scroll = nav.querySelector('.settings-nav-scroll');
    const list = nav.querySelector('.settings-nav-tabs');
    const results = nav.querySelector('.settings-search-results');
    const tabButtons = new Map();
    const localize = text => window.i18n?.translate(text) || text;
    for (const { id, title, icon, disabled, group } of tabs) {
      if (group) {
        const label = document.createElement('div');
        label.className = 'settings-category'; label.textContent = group;
        list.append(label);
      }
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'settings-tab'; button.dataset.page = id;
      button.innerHTML = `<span aria-hidden="true">${glyph(icon)}</span><span>${html(title)}</span>`;
      button.disabled = Boolean(disabled);
      button.setAttribute('aria-label', title);
      button.title = title;
      if (disabled) button.title = '暂未开放';
      button.onclick = () => open(id);
      tabButtons.set(id, button); list.append(button);
    }
    const normalize = text => String(text).normalize('NFKC').toLocaleLowerCase();
    function clear() { input.value = ''; paint(); }
    function paint() {
      const query = normalize(input.value.trim());
      clearButton.hidden = !input.value;
      list.hidden = Boolean(query); results.hidden = !query;
      scroll.scrollTop = 0;
      results.replaceChildren();
      if (!query) return;
      const tokens = query.split(/\s+/u);
      const disabled = new Set(tabs.filter(tab => tab.disabled).map(tab => tab.id));
      const matches = entries.flatMap(entry => {
        if (disabled.has(entry.tab)) return [];
        const section = tabs.find(tab => tab.id === entry.tab)?.title || '';
        const title = normalize(`${entry.title} ${localize(entry.title)}`);
        const scope = normalize(`${section} ${localize(section)}`);
        const haystack = `${title} ${scope} ${normalize(entry.keywords || '')}`;
        return tokens.every(token => haystack.includes(token))
          ? [{ entry, section, rank: [normalize(entry.title), normalize(localize(entry.title))].includes(query) ? 0 : title.includes(query) ? 1 : 2 }] : [];
      }).sort((left, right) => left.rank - right.rank);
      if (!matches.length) {
        const empty = document.createElement('p'); empty.className = 'settings-search-empty'; empty.setAttribute('role', 'status');
        empty.textContent = localize('没有找到相关设置'); results.append(empty); return;
      }
      for (const { entry, section } of matches) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'settings-search-result';
        button.innerHTML = `<strong>${html(localize(entry.title))}</strong><small>${html(localize(section))}</small>`;
        button.onclick = () => { clear(); open(entry.page ?? entry.tab, entry.target); };
        results.append(button);
      }
    }
    input.addEventListener('input', paint);
    clearButton.addEventListener('click', () => { clear(); input.focus({ preventScroll: true }); });
    nav.addEventListener('keydown', event => {
      if (event.isComposing || !input.value || (event.target !== input && event.target !== clearButton && !results.contains(event.target))) return;
      const buttons = [...results.querySelectorAll('button')], index = buttons.indexOf(document.activeElement);
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); clear(); input.focus(); }
      else if (event.key === 'Enter' && event.target === input) { event.preventDefault(); buttons[0]?.click(); }
      else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = index + (event.key === 'ArrowDown' ? 1 : -1);
        if (next === -1 && index === 0) input.focus();
        else buttons[next < 0 ? buttons.length - 1 : next]?.focus();
      }
    });
    return {
      clear,
      select(id) {
        for (const [key, button] of tabButtons) {
          const selected = key === id && !button.disabled;
          button.classList.toggle('active', selected);
          if (selected) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
        }
      },
    };
  }

  function reveal(host, selector) {
    const match = host.querySelector(selector);
    if (!match) return;
    const row = match.closest('.setting-row') || match;
    row.setAttribute('tabindex', '-1');
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: 'center', inline: 'nearest' });
    row.classList.remove('settings-search-highlight');
    requestAnimationFrame(() => { if (row.isConnected) row.classList.add('settings-search-highlight'); });
  }

  window.settingsUI = { navigation, reveal, section, row, fieldRows, switchInput, switchRow, action, badge, actionRow, sliderRow, empty, glyph, html };
})();
