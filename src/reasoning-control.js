'use strict';
(() => {
  const nodes = new WeakMap();
  const t = text => window.i18n?.translate(text) || text;

  function createUltra() {
    const panel = document.createElement('div');
    panel.className = 'reasoning-ultra';
    panel.hidden = true;
    panel.innerHTML = `<button class="reasoning-ultra-toggle" type="button" role="switch" aria-checked="false" aria-controls="ultraChildSettings">
      <span class="reasoning-ultra-label"><span class="reasoning-ultra-name" translate="no">Ultra</span><span class="reasoning-ultra-caption"></span></span><span class="reasoning-ultra-switch" aria-hidden="true"></span></button>
      <p class="reasoning-ultra-note" id="ultraAvailability" hidden></p>
      <div class="reasoning-child" id="ultraChildSettings" hidden>
        <label for="ultracodeChildEffort"></label>
        <select id="ultracodeChildEffort" data-native-select></select>
      </div>`;
    return { panel, button: panel.querySelector('button'), note: panel.querySelector('p'), child: panel.querySelector('.reasoning-child'),
      effort: panel.querySelector('select'), caption: panel.querySelector('.reasoning-ultra-caption'), title: panel.querySelector('label') };
  }

  function updateUltra(node, ultra) {
    const { panel, button, note, child, effort, caption, title } = node.ultra;
    caption.textContent = t('并行协作');
    title.textContent = t('子代理强度');
    if (!ultra) { panel.hidden = true; return; }
    const enabled = ultra.enabled === true;
    // The renderer passes null when unavailable, otherwise a session snapshot.
    panel.hidden = ultra.visible === false && !enabled;
    button.disabled = !ultra.ready && !enabled;
    button.setAttribute('aria-checked', String(enabled));
    button.setAttribute('aria-label', `${t('Ultra 协作')}：${enabled ? t('已开启') : t('已关闭')}`);
    note.hidden = Boolean(ultra.ready);
    const message = ultra.ready ? '' : t(ultra.unavailable || 'Ultra 暂不可用');
    if (note.textContent !== message) note.textContent = message;
    child.hidden = !enabled || !ultra.ready;
    effort.disabled = !enabled || !ultra.ready;
    if (!enabled || !ultra.ready) return;

    const levels = new Map();
    for (const provider of ultra.providers || []) {
      for (const option of reasoningConfig.uiOptions(provider)) {
        if (option.value !== modelModes.ALPHA && !levels.has(option.value)) levels.set(option.value, option.label);
      }
    }
    if (ultra.effort && !levels.has(ultra.effort)) levels.set(ultra.effort, ultra.effort);
    const choices = [...levels].filter(([value]) => value !== '').sort(([a], [b]) => modelModes.effortOrder(a) - modelModes.effortOrder(b));
    choices.unshift(['', t('跟随主模型')]);
    if (choices.length !== effort.length || choices.some(([value, label], i) => effort[i].value !== value || effort[i].text !== label)) {
      effort.replaceChildren(...choices.map(([value, label]) => {
        const option = new Option(label, value);
        if (value) option.translate = false;
        return option;
      }));
    }
    effort.value = ultra.effort || '';
    effort.onchange = () => node.ultraState?.onEffort(effort.value);
  }

  function mount(select) {
    const composer = select.closest('.composer');
    if (!composer?.querySelector('.composer-controls')) return null;

    const options = document.createElement('div');
    options.className = 'reasoning-options';
    options.setAttribute('role', 'listbox');
    const chooser = document.createElement('div'); chooser.className = 'reasoning-chooser'; chooser.id = 'reasoningPopover';
    chooser.setAttribute('popover', 'auto'); chooser.setAttribute('role', 'dialog');
    const trigger = document.createElement('button');
    trigger.type = 'button'; trigger.id = 'reasoningTrigger';
    trigger.setAttribute('popovertarget', chooser.id);
    trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', chooser.id);
    trigger.innerHTML = '<span class="effort-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="reasoning-trigger-label"></span>';
    const node = { options, chooser, trigger, triggerLabel: trigger.lastElementChild };
    node.ultra = createUltra();
    node.ultra.button.onclick = async () => {
      const current = node.ultraState;
      if ((!current?.ready && !current?.enabled) || node.ultraPending) return;
      const { sessionId, providerId } = node;
      node.ultraPending = true;
      try {
        await current.onToggle(!current.enabled);
        if (sessionId !== node.sessionId || providerId !== node.providerId || node.ultra.panel.hidden || !trigger.getClientRects().length) return;
        // showModal() dismisses auto popovers. Return to the same conversation's controls.
        if (!chooser.matches(':popover-open')) {
          trigger.focus({ preventScroll: true });
          trigger.click();
        }
        if (chooser.matches(':popover-open')) (node.ultra.child.hidden ? node.ultra.button : node.ultra.effort).focus();
      } finally { node.ultraPending = false; }
    };
    node.options.onclick = event => {
      const option = event.target.closest('button[data-index]');
      if (!option || option.disabled) return;
      chooser.hidePopover();
      trigger.focus({ preventScroll: true });
      commit(Number(option.dataset.index));
    };
    // Navigate without saving or opening the Alpha dialog until Enter/Space.
    node.options.onkeydown = event => {
      const option = event.target.closest('[role="option"]');
      if (!option) return;
      const last = node.options.childElementCount - 1;
      const index = Number(option.dataset.index);
      const next = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      option.tabIndex = -1;
      const target = node.options.children[next];
      target.tabIndex = 0;
      target.focus();
    };
    chooser.append(options, node.ultra.panel);
    select.before(trigger);
    // Fixed / top-layer, so it follows the composer when moved into the side
    // chat without taking grid space or escaping an inert composer.
    composer.append(chooser);

    function positionChooser() {
      if (!chooser.matches(':popover-open')) return;
      const anchor = trigger.getBoundingClientRect();
      const margin = 12, gap = 7;
      const above = anchor.top - margin - gap;
      const below = innerHeight - anchor.bottom - margin - gap;
      const up = above >= chooser.scrollHeight + 2 || above >= below;
      chooser.style.maxHeight = `${Math.max(1, Math.min(360, up ? above : below))}px`;
      const width = chooser.offsetWidth;
      const left = Math.max(margin, Math.min(anchor.right - width, innerWidth - width - margin));
      chooser.style.left = `${Math.round(left)}px`;
      chooser.style.top = `${Math.round(up ? anchor.top - gap - chooser.offsetHeight : anchor.bottom + gap)}px`;
      chooser.dataset.placement = up ? 'above' : 'below';
    }
    const layout = new ResizeObserver(positionChooser);
    chooser.addEventListener('beforetoggle', event => {
      if (event.newState === 'closed') {
        chooser.classList.remove('is-positioned');
        for (const option of node.options.children) option.tabIndex = option.autofocus ? 0 : -1;
        if (chooser.contains(document.activeElement) && !trigger.hidden && !trigger.disabled) {
          queueMicrotask(() => trigger.focus({ preventScroll: true }));
        }
      }
    });
    chooser.addEventListener('toggle', () => {
      const open = chooser.matches(':popover-open');
      trigger.setAttribute('aria-expanded', String(open));
      if (open) {
        positionChooser();
        chooser.classList.add('is-positioned');
        layout.observe(chooser);
        layout.observe(composer);
        layout.observe(trigger);
        window.addEventListener('resize', positionChooser);
        window.addEventListener('scroll', positionChooser, true);
      } else {
        layout.disconnect();
        window.removeEventListener('resize', positionChooser);
        window.removeEventListener('scroll', positionChooser, true);
      }
    });

    function commit(index) {
      if (select.disabled || !select.options[index]) return;
      if (select.selectedIndex !== index) {
        select.selectedIndex = index;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    nodes.set(select, node);
    return node;
  }

  function update(select, provider, { level, sessionId, alphaAvailable, alphaActive, ultra } = {}) {
    const choices = provider ? reasoningConfig.uiOptions(provider).filter(choice => choice.value !== modelModes.ALPHA).map(choice => ({
      ...choice,
      label: /^ultra$/i.test(choice.label) ? (choice.value.toLowerCase() === 'ultra' ? `${t('服务商')} · ${choice.label}` : choice.value) : choice.label,
    })) : [];
    choices.sort((a, b) => modelModes.effortOrder(a.value) - modelModes.effortOrder(b.value));
    if (alphaAvailable) choices.push({ value: modelModes.ALPHA, label: 'Alpha', tone: 'alpha' });
    const configured = alphaActive ? modelModes.ALPHA : level ?? provider?.reasoningLevel ?? '';
    const entries = [{ value: '', label: t('服务默认') }, ...choices];
    const index = Math.max(0, entries.findIndex(choice => choice.value === configured));
    const optionsChanged = select.options.length !== entries.length || entries.some(({ value, label, tone }, i) => select.options[i]?.value !== value || select.options[i]?.textContent !== label || (select.options[i]?.dataset.tone || '') !== (tone || ''));
    if (optionsChanged) {
      select.replaceChildren(...entries.map(({ value, label, tone }) => {
        const option = new Option(label, value);
        if (value) option.translate = false;
        if (tone) option.dataset.tone = tone;
        return option;
      }));
    }
    select.hidden = true; select.tabIndex = -1; select.setAttribute('aria-hidden', 'true');
    const node = nodes.get(select) || mount(select);
    if (!node) return;
    const { chooser, trigger, triggerLabel, options } = node;
    const hidden = !provider || (!choices.length && (!ultra || ultra.visible === false) && !ultra?.enabled);
    const sessionChanged = node.sessionId !== sessionId || node.providerId !== provider?.id;
    const contextChanged = sessionChanged || optionsChanged;
    if ((hidden || contextChanged) && chooser.matches(':popover-open')) chooser.hidePopover();
    trigger.hidden = hidden;
    options.hidden = !choices.length;
    const litBars = entries[index].value ? Math.max(1, Math.round(4 * index / Math.max(1, entries.length - 1))) : 0;
    trigger.querySelectorAll('.effort-bars i').forEach((bar, i) => bar.classList.toggle('lit', i < litBars));
    trigger.dataset.tone = entries[index].tone || '';
    options.setAttribute('aria-label', t('推理强度'));
    node.ultraState = ultra;
    updateUltra(node, ultra);
    const triggerText = choices.length ? entries[index].label : 'Ultra';
    if (triggerLabel.textContent !== triggerText) triggerLabel.textContent = triggerText;
    triggerLabel.translate = Boolean(choices.length && !entries[index].value);
    trigger.title = `${t('推理强度')} · ${triggerLabel.textContent}`;
    trigger.setAttribute('aria-label', trigger.title);
    chooser.setAttribute('aria-label', t('推理强度'));
    select.disabled = hidden || !choices.length;
    select.selectedIndex = index;
    node.ultra.button.autofocus = select.disabled && !node.ultra.button.disabled;
    chooser.tabIndex = -1;
    chooser.autofocus = select.disabled && node.ultra.button.disabled;
    node.sessionId = sessionId; node.providerId = provider?.id;
    if (contextChanged || !options.childElementCount) {
      options.replaceChildren(...entries.map(({ value, label, tone }, optionIndex) => {
        const option = document.createElement('button');
        option.type = 'button'; option.dataset.index = String(optionIndex); option.setAttribute('role', 'option');
        option.textContent = label; option.title = label;
        if (value) option.translate = false;
        if (tone) option.dataset.tone = tone;
        return option;
      }));
    }
    const focused = options.contains(document.activeElement) ? document.activeElement : null;
    for (const option of options.children) {
      const selected = Number(option.dataset.index) === index;
      option.setAttribute('aria-selected', String(selected));
      option.autofocus = selected && !select.disabled;
      option.tabIndex = (focused ? option === focused : selected) ? 0 : -1;
    }
  }

  window.reasoningControl = { update };
})();
