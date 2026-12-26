window.modeSwitcher = (() => {
  let anchor, temporary = false;
  const current = () => taskModes.normalize(state.settings.taskMode, state.settings.sessionGroups);
  function control(id) {
    return `<button id="${id}" class="mode-choice" type="button" aria-label="选择任务模式" aria-haspopup="menu" aria-expanded="false" popovertarget="taskModeMenu"><span class="mode-word" translate="no">Work</span>${icon('chevron-down')}</button>`;
  }
  function select(mode) {
    if (temporary) return;
    mode = taskModes.normalize(mode, state.settings.sessionGroups);
    if (mode === current() || (mode === lifetimeMode.id && !state.builtinPlugins?.lifetime)) return;
    window.marketplace?.close({ returnFocus: false });
    window.workspacePanel?.capture(); window.conversationHistory?.capture();
    const previous = active();
    if (previous) { previous.draft = $('#prompt').value; state.settings.modeSessions ||= {}; state.settings.modeSessions[current()] = previous.id; }
    state.settings.taskMode = mode;
    state.activeSessionId = state.settings.modeSessions?.[mode] || '';
    ensureActiveSession(); showSessionList(); renderActive(); scheduleSave();
    if ($('#settings').classList.contains('open') && settingsPage === 12) showSettings(12);
  }
  function sync() {
    const mode = taskModes.get(active()?.mode, state.settings.sessionGroups);
    $('#newSession').disabled = mode.id === lifetimeMode.id;
    state.settings.taskMode = mode.id; state.settings.modeSessions ||= {};
    state.settings.modeSessions[mode.id] = active().id;
    if (!temporary) paintMode();
    $('#prompt').placeholder = window.shareComposer?.prepared(active().id)
      ? '您还可以通过enter发送消息...' : mode.custom || mode.id === lifetimeMode.id ? mode.placeholder
      : active().messages?.length ? '继续对话…' : '让思维发散…';
    $('#app').dataset.taskMode = mode.id;
    window.brandArt.refresh();
  }
  function paintMode() {
    const mode = temporary ? null : taskModes.get(current(), state.settings.sessionGroups);
    const label = mode?.label || 'Task';
    for (const element of document.querySelectorAll('.mode-choice .mode-word')) { element.translate = false; element.textContent = label; element.title = element.textContent; }
    $('#sidebarMode').setAttribute('aria-description', label);
  }
  function initializeRail() {
    const slot = $('.sidebar-mode-slot');
    slot.insertAdjacentHTML('beforeend', control('sidebarMode'));
    const picker = $('#sidebarMode');
    picker.title = '选择任务模式';
    picker.onkeydown = event => {
      if (!temporary && event.key === 'ArrowDown') { event.preventDefault(); picker.click(); }
    };
  }
  function setTemporary(on) {
    temporary = on;
    const menu = $('#taskModeMenu');
    if (menu.matches(':popover-open')) menu.hidePopover();
    for (const button of document.querySelectorAll('.mode-choice')) button.disabled = on;
    paintMode();
  }
  function initialize() {
    initializeRail();
    $('#app').insertAdjacentHTML('beforeend', '<div id="taskModeMenu" class="task-mode-menu" popover="auto" role="menu" aria-label="选择任务模式"></div>');
    const menu = $('#taskModeMenu');
    document.querySelectorAll('.mode-choice').forEach(button => { button.addEventListener('click', () => { anchor = button; }); });
    menu.addEventListener('beforetoggle', event => {
      if (event.newState !== 'open') return;
      if (temporary) { event.preventDefault(); return; }
      menu.innerHTML = taskModes.list(state.settings.sessionGroups, state.builtinPlugins?.lifetime).map(mode => `<button type="button" role="menuitemradio" aria-checked="${mode.id === current()}" data-task-mode="${mode.id}">${icon(mode.icon)}<span><strong translate="no">${escape(mode.label)}</strong><small${mode.custom && mode.description !== '自定义会话组' ? ' translate="no"' : ''}>${escape(mode.description)}</small></span>${mode.id === current() ? icon('check') : ''}</button>`).join('');
      icons();
      const rect = (anchor || $('#sidebarMode')).getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(rect.left, innerWidth - 256)) + 'px';
      menu.style.top = Math.max(8, Math.min(rect.bottom + 8, innerHeight - 208)) + 'px';
      menu.style.maxHeight = (innerHeight - parseFloat(menu.style.top) - 8) + 'px';
    });
    menu.addEventListener('toggle', () => {
      const opened = menu.matches(':popover-open');
      document.querySelectorAll('.mode-choice').forEach(button => button.setAttribute('aria-expanded', String(opened && button === anchor)));
      if (opened) (menu.querySelector('[aria-checked=true]') || menu.querySelector('button'))?.focus();
      else menu.scrollTop = 0;
    });
    menu.onclick = event => {
      const mode = event.target.closest('[data-task-mode]')?.dataset.taskMode; if (!mode) return;
      menu.hidePopover();
      if (!temporary) select(mode);
      anchor?.focus();
    };
    menu.onkeydown = event => {
      const items = [...menu.querySelectorAll('button')], index = items.indexOf(document.activeElement);
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault(); items[event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
      } else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); menu.hidePopover(); anchor?.focus(); }
      else if (event.key === 'Tab') menu.hidePopover();
    };
    window.addEventListener('resize', () => { if (menu.matches(':popover-open')) menu.hidePopover(); });
    window.homeDashboard.mount();
  }
  return { initialize, sync, select, current, setTemporary };
})();
