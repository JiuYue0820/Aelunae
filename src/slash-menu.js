(() => {
  let sequence = 0;
  window.createSlashMenu = ({ input, anchor, load, action, beforeOpen, afterClose, isAvailable = () => true, error = console.error }) => {
    const menu = document.createElement('div'); menu.className = 'slash-menu'; menu.id = 'slash-menu-' + (++sequence); menu.popover = 'manual'; menu.setAttribute('role', 'listbox'); menu.setAttribute('aria-label', '指令、Skills 与插件');
    (input.closest('#app') || document.body).append(menu);
    input.setAttribute('aria-controls', menu.id); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-expanded', 'false');
    let entries = agentCommands.builtins.filter(isAvailable), filtered = [], selected = 0, opened = false, revision = 0, frame;
    const close = () => { revision++; if (!opened) return; opened = false; cancelTrack(); menu.hidePopover(); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); afterClose?.(); };
    const position = () => {
      if (!opened) return;
      const rect = (anchor || input).getBoundingClientRect(), width = Math.min(650, Math.max(300, rect.width), innerWidth - 24);
      menu.style.width = width + 'px'; menu.style.left = Math.max(12, Math.min(rect.left, innerWidth - width - 12)) + 'px';
      const above = Math.max(80, rect.top - 20); menu.style.maxHeight = Math.min(350, above) + 'px';
      menu.style.top = Math.max(8, rect.top - Math.min(menu.scrollHeight, 350, above) - 8) + 'px';
    };
    // The anchor moves for a few reasons only — scroll, resize, window move —
    // so the menu is repositioned from those events, coalesced into one rAF.
    // A permanent rAF loop here measured layout on every frame of the session.
    const track = () => { if (!opened || frame) return; frame = requestAnimationFrame(() => { frame = 0; position(); }); };
    const trackTargets = ['scroll', 'resize'];
    const startTrack = () => { for (const name of trackTargets) window.addEventListener(name, track, { passive: true, capture: true }); };
    const cancelTrack = () => { cancelAnimationFrame(frame); frame = 0; for (const name of trackTargets) window.removeEventListener(name, track, { passive: true, capture: true }); };
    const highlight = () => {
      menu.querySelectorAll('[role=option]').forEach((row, i) => row.setAttribute('aria-selected', String(i === selected)));
      const row = menu.querySelectorAll('[role=option]')[selected];
      if (row) { input.setAttribute('aria-activedescendant', row.id); row.scrollIntoView({ block: 'nearest' }); }
    };
    const choose = async entry => {
      close();
      if (entry.type === 'local') { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); try { await action(entry.id); } catch (e) { error(e.message); } }
      else { input.value = entry.command + ' '; input.dispatchEvent(new Event('input', { bubbles: true })); }
      input.focus();
    };
    const paint = () => {
      menu.replaceChildren(); let group = '';
      filtered.forEach((entry, i) => {
        if (entry.group !== group) { group = entry.group; const title = document.createElement('div'); title.className = 'slash-group'; title.textContent = group; menu.append(title); }
        const row = document.createElement('button'); row.type = 'button'; row.className = 'slash-option'; row.id = menu.id + '-' + i; row.setAttribute('role', 'option'); row.tabIndex = -1;
        const symbol = document.createElement('i'); symbol.dataset.lucide = entry.icon;
        const text = document.createElement('span'); text.className = 'slash-copy';
        const title = document.createElement('strong'); title.textContent = entry.command + ' · ' + entry.label;
        const description = document.createElement('small'); description.textContent = entry.description;
        const source = document.createElement('span'); source.className = 'slash-source'; source.textContent = entry.source || '';
        text.append(title, description); row.append(symbol, text, source); row.onpointerdown = event => event.preventDefault(); row.onclick = () => choose(entry); menu.append(row);
      });
      if (!filtered.length) { const empty = document.createElement('p'); empty.className = 'slash-group'; empty.textContent = '没有匹配的指令'; menu.append(empty); }
      lucide.createIcons(); highlight(); position();
    };
    const update = async () => {
      const query = input.value;
      if (!/^\/[^\s]*$/.test(query) || input.selectionStart !== query.length) { close(); return; }
      const ticket = ++revision;
      try {
        entries = agentCommands.catalog(await load()).filter(isAvailable);
        if (ticket !== revision) return;
        filtered = entries.filter(entry => `${entry.command} ${entry.label} ${entry.description}`.toLowerCase().includes(query.slice(1).toLowerCase())).slice(0, 100); selected = 0;
        if (!opened) { await beforeOpen?.(); if (ticket !== revision) { afterClose?.(); return; } opened = true; menu.showPopover(); input.setAttribute('aria-expanded', 'true'); startTrack(); }
        paint();
      } catch (e) { close(); error(e.message); }
    };
    input.addEventListener('input', update);
    input.addEventListener('keydown', event => {
      if (!opened || event.isComposing) return;
      if (['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(event.key)) { event.preventDefault(); event.stopImmediatePropagation(); }
      if (event.key === 'Escape') close();
      else if (event.key === 'Enter' || event.key === 'Tab') { if (filtered[selected]) choose(filtered[selected]); }
      else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { selected = (selected + (event.key === 'ArrowDown' ? 1 : filtered.length - 1)) % Math.max(1, filtered.length); highlight(); }
    }, true);
    const onPointer = event => { if (!menu.contains(event.target) && event.target !== input) close(); };
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', position); window.addEventListener('blur', close);
    // A caller that rebuilds the composer would otherwise stack a new set of
    // document listeners per menu, each closing the other's menu.
    function dispose() { document.removeEventListener('pointerdown', onPointer); window.removeEventListener('blur', close); close(); }
    return { close, dispose, async consume(text) { const entry = agentCommands.parse(text); if (entry?.type !== 'local' || !isAvailable(entry)) return false; close(); input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); await action(entry.id, entry.argument); return true; } };
  };
})();
