'use strict';
// Native selects retain their values and change handlers; the shared view owns
// presentation and keyboard navigation for both static and dynamic forms.
(() => {
  const controls = new Map();
  let opened = null;
  let sequence = 0;
  let options = {};
  const chevron = '<i data-lucide="chevron-down"></i>';
  const menuHeading = '<span class="select-menu-title"></span><span class="select-count"></span>';

  function createTrigger(tag = 'button') {
    const trigger = document.createElement(tag);
    trigger.className = 'select-trigger';
    trigger.innerHTML = '<span class="select-label"></span><span class="select-chevron">' + chevron + '</span>';
    return trigger;
  }

  function createOption({ label, description, literal }, tag = 'button') {
    const item = document.createElement(tag); item.className = 'select-option';
    const text = document.createElement('span'); text.className = 'option-copy';
    const title = document.createElement('span'); title.className = 'option-title'; title.textContent = label;
    if (literal) text.setAttribute('translate', 'no');
    text.append(title);
    if (description) {
      const detail = document.createElement('small'); detail.textContent = description; text.append(detail);
    }
    const marker = document.createElement('span'); marker.className = 'option-check'; marker.innerHTML = '<i data-lucide="check"></i>';
    item.append(text, marker);
    return item;
  }

  // The settings illustration uses the real select's visual parts without
  // registering a select, mounting a popover, or adding any tab stops.
  function createPreview(title, labels, selectedIndex) {
    const wrapper = document.createElement('span'); wrapper.className = 'select-control';
    const trigger = createTrigger('span');
    trigger.setAttribute('aria-expanded', 'true');
    trigger.firstElementChild.textContent = labels[selectedIndex];
    const menu = document.createElement('span'); menu.className = 'select-menu';
    menu.innerHTML = `<span class="select-menu-heading">${menuHeading}</span><span class="select-options"></span>`;
    menu.querySelector('.select-menu-title').textContent = title;
    menu.querySelector('.select-count').textContent = String(labels.length);
    menu.lastElementChild.append(...labels.map((label, index) => {
      const item = createOption({ label }, 'span');
      item.setAttribute('aria-selected', String(index === selectedIndex));
      item.dataset.active = String(index === selectedIndex);
      return item;
    }));
    wrapper.append(menu, trigger);
    return wrapper;
  }
  function close(restoreFocus = false) {
    if (!opened) return;
    const current = opened; opened = null;
    if (current.menu.matches(':popover-open')) current.menu.hidePopover();
    current.trigger.setAttribute('aria-expanded', 'false');
    current.trigger.removeAttribute('aria-activedescendant');
    current.filter.removeAttribute('aria-activedescendant');
    if (restoreFocus && current.trigger.isConnected) current.trigger.focus();
    options.onClose?.();
  }
  function position(c) {
    const rect = c.trigger.getBoundingClientRect();
    const anchor = rect;
    let desired = c.compact ? 224 : c.searchable ? 340 : 260;
    if (c.grouped) {
      const measure = document.createElement('canvas').getContext('2d');
      measure.font = getComputedStyle(c.trigger).font;
      const providerWidth = Math.min(280, Math.max(120, ...[...c.select.options].map(o => measure.measureText(o.dataset.provider || '').width + 40)));
      const modelWidth = Math.min(520, Math.max(220, ...[...c.select.options].map(o => measure.measureText(o.textContent).width + 52)));
      desired = providerWidth + modelWidth + 24;
      c.menu.style.setProperty('--provider-width', providerWidth + 'px');
    }
    const width = Math.min(Math.max(rect.width, desired), innerWidth - 24);
    const below = innerHeight - anchor.bottom - 16;
    const above = anchor.top - 16;
    const up = c.select.closest('.composer') || (below < 180 && above > below);
    const height = Math.min(400, Math.max(80, up ? above : below));
    c.menu.style.width = width + 'px';
    c.menu.style.maxHeight = height + 'px';
    c.menu.style.left = Math.min(Math.max(12, rect.left), innerWidth - width - 12) + 'px';
    c.menu.style.top = up ? 'auto' : anchor.bottom + 6 + 'px';
    c.menu.style.bottom = up ? innerHeight - anchor.top + 6 + 'px' : 'auto';
    c.menu.dataset.direction = up ? 'up' : 'down';
    const chromeHeight = c.grouped ? 142 : c.compact ? (c.searchable ? 54 : 8) : c.searchable ? 108 : 60;
    (c.supplementArea || c.list).style.maxHeight = Math.max(40, height - chromeHeight) + 'px';
    if (c.grouped) c.providers.style.maxHeight = c.list.style.maxHeight;
  }
  function highlight(c, index) {
    c.index = index;
    c.items.forEach((el, i) => el.dataset.active = String(i === index));
    const item = c.items[index];
    if (item && !item.hidden) {
      c.trigger.setAttribute('aria-activedescendant', item.id);
      if (c.searchable) c.filter.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    }
  }
  function choose(c, index) {
    const option = c.select.options[index];
    if (!option || option.disabled || option.hidden || !c.visible.includes(index)) return;
    c.select.value = option.value;
    c.select.dispatchEvent(new Event('input', { bubbles: true }));
    c.select.dispatchEvent(new Event('change', { bubbles: true }));
    sync(c);
    close(true);
  }
  function sync(c) {
    const t = value => window.i18n?.translate(value) || value;
    const source = c.select.dataset.summary || c.select.selectedOptions[0]?.textContent || c.select.dataset.placeholder || '未指定';
    const label = c.select.selectedOptions[0]?.getAttribute('translate') === 'no' ? source : t(source);
    const limit = Number(c.select.dataset.labelLimit);
    const characters = Array.from(label);
    const displayLabel = limit > 0 && characters.length > limit ? characters.slice(0, limit).join('') + '…' : label;
    if (c.label.textContent !== displayLabel) c.label.textContent = displayLabel;
    c.label.setAttribute('translate', c.select.selectedOptions[0]?.getAttribute('translate') === 'no' ? 'no' : 'yes');
    const labelledBy = (c.select.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
    const name = t(c.select.getAttribute('aria-label') || labelledBy || c.select.closest('label')?.firstChild?.textContent.trim() || '选择选项');
    c.trigger.setAttribute('aria-label', name);
    c.trigger.title = name + ': ' + label;
    c.trigger.disabled = c.select.matches(':disabled');
    c.trigger.dataset.tone = c.select.selectedOptions[0]?.dataset.tone || c.select.dataset.tone || '';
    if (opened === c && (c.trigger.disabled || c.wrapper.closest('[hidden]'))) close();
    c.heading.textContent = name;
    c.compact = !c.grouped && Boolean(c.select.closest('.settings-content'));
    c.menu.dataset.compact = String(c.compact);
    c.list.setAttribute('aria-label', name);
    c.searchable = c.select.dataset.searchable === 'true' || c.select.options.length > 6;
    c.searchRow.hidden = !c.searchable;
    c.filter.setAttribute('aria-label', t('搜索') + ' ' + name);
    c.filter.placeholder = t(c.grouped ? '搜索模型…' : '搜索…');
    const signature = JSON.stringify([...c.select.options].map(o => [o.value, o.textContent, o.disabled, o.hidden, o.dataset.description, o.dataset.tone, o.dataset.search, o.dataset.provider, o.getAttribute('translate')]));
    if (signature !== c.signature) {
      c.signature = signature;
      c.list.replaceChildren();
      c.items = [...c.select.options].map((option, index) => {
        const item = createOption({ label: option.textContent, description: option.dataset.description, literal: option.getAttribute('translate') === 'no' });
        if (option.dataset.tone) item.dataset.tone = option.dataset.tone;
        item.type = 'button'; item.role = 'option';
        item.id = c.menu.id + '-' + index; item.tabIndex = -1; item.disabled = option.disabled;
        item.onclick = () => choose(c, index);
        c.list.append(item);
        return item;
      });
      if (c.grouped) {
        c.providers.replaceChildren();
        const names = ['', ...new Set([...c.select.options].filter(o => !o.hidden).map(o => o.dataset.provider || ''))].filter((name, i, all) => all.indexOf(name) === i);
        if (!names.includes(c.provider)) c.provider = '';
        names.forEach(name => {
          const item = document.createElement('button'); item.type = 'button'; item.className = 'provider-option'; item.dataset.provider = name;
          item.textContent = name || t('全部'); item.title = name || t('全部'); if (name) item.setAttribute('translate', 'no');
          item.onclick = () => { c.provider = name; c.filter.value = ''; filter(c); highlight(c, c.visible[0] ?? -1); };
          c.providers.append(item);
        });
      }
    }
    c.items.forEach((item, index) => {
      item.setAttribute('aria-selected', String(index === c.select.selectedIndex));
    });
    filter(c);
  }
  function filter(c) {
    const query = c.filter.value.trim().toLocaleLowerCase();
    c.visible = [];
    c.items.forEach((item, index) => {
      const provider = c.select.options[index].dataset.provider || '';
      const search = c.select.options[index].dataset.search || '';
      item.hidden = c.select.options[index].hidden || (query ? !(provider + ' ' + search + ' ' + item.textContent).toLocaleLowerCase().includes(query) : Boolean(c.grouped && c.provider && c.provider !== provider));
      if (!item.hidden && !item.disabled) c.visible.push(index);
    });
    const total = [...c.select.options].filter(o => !o.hidden).length;
    c.count.textContent = query || (c.grouped && c.provider) ? c.visible.length + ' / ' + total : String(total);
    c.empty.hidden = c.visible.length > 0;
    if (!c.visible.includes(c.index)) c.index = c.visible[0] ?? -1;
    if (c.grouped) c.providers.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(!query && b.dataset.provider === c.provider)));
  }
  async function open(c) {
    if (c.trigger.disabled || !c.trigger.isConnected) return;
    close();
    c.filter.value = ''; sync(c); opened = c;
    if (options.beforeOpen) {
      try { await options.beforeOpen(c.select); }
      catch { if (opened === c) close(); return; }
      if (opened !== c) return;
      if (c.trigger.disabled || !c.trigger.isConnected) { close(); return; }
    }
    position(c);
    c.menu.showPopover({ source: c.trigger });
    c.trigger.setAttribute('aria-expanded', 'true');
    highlight(c, c.visible.includes(c.select.selectedIndex) ? c.select.selectedIndex : c.visible[0] ?? -1);
    if (c.searchable) c.filter.focus({ preventScroll: true });
  }
  function enhance(select) {
    if (controls.has(select) || select.multiple || select.size > 1 || select.hasAttribute('data-native-select')) return;
    const wrapper = document.createElement('span');
    wrapper.className = 'select-control';
    wrapper.dataset.selectId = select.id;
    select.before(wrapper); wrapper.append(select); select.hidden = true;
    const trigger = createTrigger();
    trigger.type = 'button'; trigger.role = 'combobox';
    trigger.setAttribute('aria-haspopup', 'listbox'); trigger.setAttribute('aria-expanded', 'false');
    const menu = document.createElement('div');
    menu.className = 'select-menu'; menu.id = 'select-menu-' + (++sequence);
    menu.setAttribute('popover', 'manual');
    menu.innerHTML = `<div class="select-menu-heading">${menuHeading}</div><div class="select-search"><i data-lucide="search"></i><input type="search" placeholder="搜索模型…" autocomplete="off"></div><div class="select-options" role="listbox"></div><div class="select-empty" hidden>没有匹配项</div>`;
    const list = menu.querySelector('.select-options'); list.id = menu.id + '-options';
    trigger.setAttribute('aria-controls', list.id);
    wrapper.append(trigger, menu);
    const c = { select, wrapper, trigger, label: trigger.firstElementChild, menu, list,
      heading: menu.querySelector('.select-menu-title'), count: menu.querySelector('.select-count'),
      searchRow: menu.querySelector('.select-search'), filter: menu.querySelector('input'),
      empty: menu.querySelector('.select-empty'), items: [], visible: [], index: 0, signature: '', search: '', searchTime: 0 };
    c.grouped = select.dataset.grouped === 'true'; c.provider = '';
    if (c.grouped) {
      menu.classList.add('grouped-model-menu');
      const columns = document.createElement('div'); columns.className = 'model-menu-columns';
      const left = document.createElement('section'), right = document.createElement('section');
      left.innerHTML = '<h4>服务商</h4><div class="model-providers" role="group" aria-label="服务商"></div>';
      right.innerHTML = '<h4>模型</h4>';
      list.before(columns); columns.append(left, right); right.append(list, c.empty);
      c.providers = left.querySelector('.model-providers');
      const manage = document.createElement('button'); manage.type = 'button'; manage.className = 'icon-btn'; manage.title = '模型管理'; manage.setAttribute('aria-label', '模型管理'); manage.innerHTML = '<i data-lucide="settings-2"></i>';
      manage.onclick = () => { close(); if (options.manage) options.manage(); else showSettings(4); }; menu.querySelector('.select-menu-heading').append(manage);
    }
    controls.set(select, c); sync(c);
    trigger.onclick = () => opened === c ? close() : open(c);
    select.addEventListener('change', () => sync(c));
    c.filter.oninput = () => { filter(c); highlight(c, c.index); };
    c.filter.onkeydown = event => {
      if (['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key)) {
        event.preventDefault(); event.stopPropagation();
        if (event.key === 'Escape') return close(true);
        if (event.key === 'Enter') return choose(c, c.index);
        const next = Math.max(0, Math.min(c.visible.length - 1, c.visible.indexOf(c.index) + (event.key === 'ArrowDown' ? 1 : -1)));
        highlight(c, c.visible[next] ?? -1);
      }
      if (event.key === 'Tab' && !focusSupplement(c, event)) close();
    };
    trigger.onkeydown = async event => {
      const key = event.key;
      if (key === 'Tab') { if (!focusSupplement(c, event)) close(); return; }
      if (key === 'Escape') { if (opened === c) { event.preventDefault(); event.stopPropagation(); close(true); } return; }
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        if (opened !== c) await open(c); else choose(c, c.index);
        return;
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
        event.preventDefault();
        if (opened !== c) await open(c);
        if (opened !== c || !c.visible.length) return;
        const available = c.visible;
        const current = available.indexOf(c.index);
        const next = key === 'Home' ? 0 : key === 'End' ? available.length - 1 : Math.max(0, Math.min(available.length - 1, current + (key === 'ArrowDown' ? 1 : -1)));
        highlight(c, available[next]);
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (opened !== c) await open(c);
        if (opened !== c) return;
        c.search = Date.now() - c.searchTime > 600 ? key : c.search + key;
        c.searchTime = Date.now();
        const found = c.visible.find(i => select.options[i].textContent.toLowerCase().startsWith(c.search.toLowerCase()));
        if (found !== undefined) highlight(c, found);
      }
    };
  }
  function focusSupplement(c, event) {
    if (opened !== c || event.shiftKey) return false;
    const control = c.supplement?.querySelector('button:not(:disabled), select:not(:disabled)');
    if (!control?.getClientRects().length || control.closest('[hidden]')) return false;
    event.preventDefault(); control.focus({ preventScroll: true }); return true;
  }
  function setSupplement(select, supplement) {
    const c = controls.get(select);
    if (!c || c.supplement === supplement) return;
    c.supplement?.remove();
    c.supplement = supplement;
    if (!supplement) {
      if (c.supplementArea) {
        c.supplementArea.before(c.list); c.supplementArea.remove(); c.supplementArea = null;
      }
    } else {
      if (!c.supplementArea) {
        c.supplementArea = document.createElement('div');
        c.supplementArea.className = 'select-options-with-supplement';
        c.list.before(c.supplementArea); c.supplementArea.append(c.list);
      }
      c.supplementArea.append(supplement);
    }
    if (opened === c) position(c);
  }
  function closeFor(select) { if (opened?.select === select) close(); }
  document.addEventListener('focusin', event => {
    if (opened?.supplement && !opened.wrapper.contains(event.target) && !event.target.closest('dialog[open]')) close();
  });
  function refresh() {
    for (const [select, c] of controls) {
      if (!select.isConnected) { if (opened === c) close(); controls.delete(select); }
    }
    document.querySelectorAll('select').forEach(enhance);
    controls.forEach(sync);
  }
  document.addEventListener('pointerdown', event => {
    if (opened && !opened.wrapper.contains(event.target) && !event.target.closest('dialog[open]')) close();
  });
  document.addEventListener('keydown', event => {
    if (opened && event.key === 'Escape' && !event.target.closest('dialog[open]')) { event.preventDefault(); event.stopPropagation(); close(true); }
  }, true);
  document.addEventListener('scroll', event => {
    if (!opened || opened.menu.contains(event.target)) return;
    const rect = opened.trigger.getBoundingClientRect();
    const container = opened.trigger.closest('.settings-content')?.getBoundingClientRect();
    if (rect.bottom < (container?.top || 0) || rect.top > (container?.bottom || innerHeight)) close();
    else position(opened);
  }, true);
  window.addEventListener('resize', () => { if (opened && options.preserveOnResize) position(opened); else close(); });
  window.selectControls = { refresh, close, closeFor, setSupplement, createPreview, configure(value) { options = value; } };
})();
