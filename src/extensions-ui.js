'use strict';
// Shared controls for extension settings and marketplace lists.
(() => {
  let sequence = 0;
  function headerFor(pane) {
    return pane.closest('.settings-extension-module')?.previousElementSibling
      || pane.closest('.settings-content')?.querySelector(':scope > header');
  }
  function toolbar(pane, { label, placeholder, actions = [] }) {
    const header = headerFor(pane);
    header?.querySelector('.extension-settings-header-actions')?.remove();
    const controls = document.createElement('div'); controls.className = 'extension-settings-header-actions';
    const search = document.createElement('label'); search.className = 'extension-search extension-settings-search'; search.innerHTML = icon('search');
    const input = document.createElement('input'); input.type = 'search'; input.dataset.fieldShell = ''; input.autocomplete = 'off'; input.placeholder = placeholder; input.setAttribute('aria-label', label); search.append(input); controls.append(search);
    for (const { id, label: text, title, icon: glyph, run, choices } of actions) {
      const control = document.createElement('button'); control.type = 'button'; control.className = 'extension-settings-action'; control.id = id;
      control.innerHTML = icon(glyph) + (text ? `<span>${escape(text)}</span>` : ''); control.title = title || text; control.setAttribute('aria-label', title || text);
      if (choices) {
        control.setAttribute('aria-haspopup', 'menu');
        control.setAttribute('aria-expanded', 'false');
        control.onclick = () => menu(pane, control, choices);
        controls.append(control);
        continue;
      }
      control.onclick = async () => {
        if (control.disabled) return; control.disabled = true; control.setAttribute('aria-busy', 'true');
        try { await run(); } catch (error) { if (pane.isConnected) notice(error.message, true); }
        finally { control.disabled = false; control.removeAttribute('aria-busy'); }
      }; controls.append(control);
    }
    if (header) { header.classList.add('extension-settings-page-header'); header.append(controls); } else pane.prepend(controls);
    icons(); return { controls, input };
  }
  function bindSearch(input, onChange) {
    const publish = () => onChange(input.value);
    input.addEventListener('input', publish);
    input.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing || !input.value) return;
      event.preventDefault();
      event.stopPropagation();
      input.value = '';
      publish();
    });
  }
  function menu(pane, trigger, actions) {
    const previous = pane.querySelector('[data-extension-settings-menu]'); if (previous) { if (previous.matches(':popover-open')) previous.hidePopover(); previous.remove(); }
    const popup = document.createElement('div'); popup.className = 'extension-settings-menu'; popup.popover = 'auto'; popup.dataset.extensionSettingsMenu = ''; popup.id = 'extension-settings-menu-' + ++sequence; popup.setAttribute('role', 'menu');
    trigger.setAttribute('aria-controls', popup.id); trigger.setAttribute('aria-expanded', 'true');
    function closePopup(restoreFocus = false) {
      if (popup.matches(':popover-open')) popup.hidePopover();
      trigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }
    for (const action of actions) {
      const control = document.createElement('button'); control.type = 'button'; control.setAttribute('role', 'menuitem'); control.title = action.label;
      control.innerHTML = icon(action.icon) + `<span>${escape(action.label)}</span>`; if (action.danger) control.className = 'danger';
      control.onclick = async () => {
        closePopup(); trigger.disabled = true;
        try { await action.run(); }
        catch (error) { if (pane.isConnected) notice(error.message, true); }
        finally {
          trigger.disabled = false;
          if (trigger.isConnected && document.activeElement === document.body) trigger.focus({ preventScroll: true });
        }
      };
      popup.append(control);
    }
    popup.addEventListener('toggle', event => { if (event.newState === 'closed') { trigger.setAttribute('aria-expanded', 'false'); popup.remove(); } });
    popup.onkeydown = event => {
      const items = [...popup.querySelectorAll('button')], index = items.indexOf(document.activeElement);
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closePopup(true); }
      else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[next]?.focus(); }
    };
    pane.append(popup); icons(); popup.showPopover();
    const anchor = trigger.getBoundingClientRect(), bounds = popup.getBoundingClientRect();
    popup.style.left = Math.max(8, Math.min(anchor.right - bounds.width, innerWidth - bounds.width - 8)) + 'px'; popup.style.top = Math.max(8, Math.min(anchor.bottom + 4, innerHeight - bounds.height - 8)) + 'px'; popup.querySelector('button')?.focus({ preventScroll: true });
  }
  // Only these first-party plugin names are UI labels. Keep imported names literal.
  function hasLocalizedName(item) {
    return item.builtin && (item.id === 'aelunae-appointments' || item.id === 'aelunae-long-term');
  }

  function pluginName(item) {
    return hasLocalizedName(item) ? i18n.translate(item.name) : item.name;
  }

  function identity(item, kind, name = item.name) {
    const description = item.description || item.source || '暂无描述';
    return `${window.extensionArt.forItem(item, kind)}<span class="extension-card-copy"><strong translate="${hasLocalizedName(item) ? 'yes' : 'no'}" title="${escape(name)}">${escape(name)}</strong><small title="${escape(description)}">${escape(description)}</small></span>`;
  }

  const pendingRatings = new Map();
  function ratingButton(pane, item) {
    const control = document.createElement('button');
    control.type = 'button';
    control.dataset.skillRating = item.id;
    control.className = 'extension-settings-more extension-rating';
    control.title = i18n.translate('我的评价（仅本机）');
    control.setAttribute('aria-label', i18n.translate('评价 Skill：{0}', item.name));
    control.setAttribute('aria-haspopup', 'menu');
    control.setAttribute('aria-expanded', 'false');
    function update(value) {
      item.rating = value;
      control.innerHTML = icon('star') + (value ? `<span>${value} / 5</span>` : '');
      control.classList.toggle('is-rated', Boolean(value));
    }
    update(item.rating);
    const existing = pendingRatings.get(item.id);
    if (existing) {
      control.disabled = true;
      existing.then(update, () => {}).finally(() => { control.disabled = false; icons(); });
    }
    control.onclick = () => {
      if (pendingRatings.has(item.id)) return;
      const values = [1, 2, 3, 4, 5, ...(item.rating ? [null] : [])];
      menu(pane, control, values.map(value => ({
        label: value === null ? '清除评价' : i18n.translate('{0} 星', value),
        icon: value === null ? 'x' : 'star',
        run: async () => {
          const write = api.skills.rate(item.id, value);
          pendingRatings.set(item.id, write);
          control.setAttribute('aria-busy', 'true');
          try { update(await write); icons(); }
          finally {
            pendingRatings.delete(item.id);
            control.removeAttribute('aria-busy');
            const updated = pane.querySelector(`[data-skill-rating="${CSS.escape(item.id)}"]`);
            if (updated !== control && document.activeElement === document.body) updated?.focus({ preventScroll: true });
          }
        },
      })));
    };
    return control;
  }

  window.extensionSettingsUI = { headerFor, toolbar, bindSearch, menu, identity, hasLocalizedName, pluginName, ratingButton };
})();
