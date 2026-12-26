window.conversationHistory = (() => {
  let host, rail, owner, pending, frame, geometry, userScrollAt = 0, pinned = false, count = 0;
  let entries = [], byId = new Map(), structureDirty = true, firstVisible = 0, endVisible = 0, selected = -1;
  const dirtyLabels = new Set();
  const current = () => state?.sessions.find(item => item.id === owner);
  const measure = () => [host.clientWidth, host.clientHeight].join(':');

  // Articles are laid out in order in the scroll column. Find the viewport
  // boundary without asking the browser for every message's box.
  function firstBelow(nodes, top) {
    let low = 0, high = nodes.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (nodes[middle].getBoundingClientRect().bottom > top) high = middle;
      else low = middle + 1;
    }
    return low;
  }
  function capture() {
    const session = current();
    if (!host || pending || !session) return;
    const top = host.scrollTop, height = host.clientHeight;
    const bottom = !pinned && host.scrollHeight - height - top < 40;
    let anchor, offset = 0;
    if (!bottom && height) {
      const viewTop = host.getBoundingClientRect().top;
      const nodes = host.children;
      anchor = nodes[firstBelow(nodes, viewTop + 1)];
      if (anchor) offset = anchor.getBoundingClientRect().top - viewTop;
    }
    session.conversationPosition = { bottom, top, anchor: anchor?.dataset.messageId, offset };
    geometry = measure();
  }
  function beforeRender() {
    if (!host) return;
    const session = active(), messages = session?.messages.length || 0;
    if (owner !== session?.id || messages !== count) pinned = false;
    count = messages;
    if (owner !== session?.id) {
      capture(); owner = session?.id; pending = session?.conversationPosition || { bottom: true };
      structureDirty = true;
    } else if (!pending) {
      capture(); pending = session?.conversationPosition || { bottom: true };
    }
    refresh();
  }
  function layoutChanged() {
    if (!host || geometry === measure()) return;
    // Retain the position measured before attachments, docking or reflow resized the viewport.
    pending ||= current()?.conversationPosition || { bottom: true };
    refresh();
  }
  function updateLabel(entry, message) {
    // Bound the normalization even for a reply with megabytes of output.
    const prefix = String(message?.content || message?.status || '').slice(0, 256);
    if (entry.prefix === prefix) return;
    entry.prefix = prefix;
    const snippet = prefix.replace(/\s+/g, ' ').slice(0, 72).replace(/[\uD800-\uDBFF]$/, '');
    const title = `${entry.index + 1} \u00b7 ${snippet}`;
    if (entry.tick.title === title) return;
    entry.tick.title = title;
    entry.tick.setAttribute('aria-label', title);
  }
  function rebuildRail(messages) {
    const fragment = document.createDocumentFragment();
    entries = []; byId = new Map(); firstVisible = endVisible = 0; selected = -1;
    // Batch DOM operations
    const nodes = Array.from(host.children);
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const id = node.dataset.messageId;
      const tick = document.createElement('button');
      tick.type = 'button';
      tick.dataset.historyMessage = id;
      const entry = { node, tick, index: i };
      updateLabel(entry, messages[i]);
      tick.setAttribute('translate', 'no');
      tick.setAttribute('aria-current', 'false');
      tick.tabIndex = -1;
      const index = i;
      tick.onclick = () => {
        host.scrollTo({
          top: index === 0 ? 0 : host.scrollTop + node.getBoundingClientRect().top - host.getBoundingClientRect().top,
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
        });
      };
      tick.onkeydown = event => {
        if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const targetIndex = event.key === 'Home' ? 0 :
                           event.key === 'End' ? entries.length - 1 :
                           Math.max(0, Math.min(entries.length - 1, index + (event.key === 'ArrowUp' ? -1 : 1)));
        entries[targetIndex].tick.focus();
      };
      entries.push(entry);
      byId.set(id, entry);
      fragment.append(tick);
    }
    rail.replaceChildren(fragment);
    structureDirty = false;
  }
  function updateRailLabels(messages) {
    if (structureDirty) rebuildRail(messages);
    else {
      // Keep live labels fresh even when a status update leaves the DOM unchanged.
      const latest = messages.at(-1)?.id, running = window.run?.messageId;
      if (latest) dirtyLabels.add(latest);
      if (running) dirtyLabels.add(running);
      for (const id of dirtyLabels) {
        const entry = byId.get(id);
        if (entry) updateLabel(entry, messages[entry.index]);
      }
    }
    dirtyLabels.clear();
  }
  function updateVisible(first, end) {
    for (let i = firstVisible; i < endVisible; i++) {
      if (i < first || i >= end) entries[i].tick.classList.remove('visible-message');
    }
    for (let i = first; i < end; i++) {
      if (i < firstVisible || i >= endVisible) entries[i].tick.classList.add('visible-message');
    }
    firstVisible = first; endVisible = end;
    const next = first < end ? first : -1;
    if (next === selected) return;
    if (selected >= 0) {
      const tick = entries[selected].tick;
      tick.setAttribute('aria-current', 'false'); tick.tabIndex = -1;
    }
    selected = next;
    if (selected >= 0) {
      const tick = entries[selected].tick;
      tick.setAttribute('aria-current', 'true'); tick.tabIndex = 0;
    }
  }
  function refresh() {
    if (!host || frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      updateRailLabels(current()?.messages || []);
      // While the user is scrolling, their position wins over any restore.
      if (pending && Date.now() - userScrollAt < 400) { pending = null; capture(); }
      if (pending) {
        const saved = pending, anchor = byId.get(saved.anchor)?.node;
        if (saved.bottom) host.scrollTop = host.scrollHeight;
        else if (anchor) host.scrollTop += anchor.getBoundingClientRect().top - host.getBoundingClientRect().top - saved.offset;
        else host.scrollTop = saved.top || 0;
        pending = null;
        capture();
      }
      const hidden = entries.length < 2 || !host.clientHeight;
      if (rail.hidden !== hidden) rail.hidden = hidden;
      if (hidden) return;
      const rect = host.getBoundingClientRect();
      const nodes = host.children, first = firstBelow(nodes, rect.top);
      let end = first;
      while (end < nodes.length && nodes[end].getBoundingClientRect().top < rect.bottom) end++;
      updateVisible(first, end);
      const tick = entries[selected]?.tick;
      if (tick && !rail.matches(':hover, :focus-within')) {
        const height = rail.clientHeight;
        const target = Math.max(0, Math.min(rail.scrollHeight - height, tick.offsetTop - height / 2));
        if (Math.abs(rail.scrollTop - target) >= 1) rail.scrollTop = target;
      }
    });
  }
  function initialize() {
    host = $('#messages'); rail = document.createElement('nav'); rail.className = 'conversation-history';
    rail.setAttribute('aria-label', '对话历史'); rail.hidden = true; host.after(rail);
    const userScroll = () => { userScrollAt = Date.now(); pinned = false; };
    for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown']) host.addEventListener(type, userScroll, { passive: true });
    host.addEventListener('scroll', () => { capture(); refresh(); scheduleSave(); }, { passive: true });
    // Expanding a block (thinking, tool output) keeps it where the user clicked instead of
    // following the stream to the bottom and pulling the opened content out of view.
    host.addEventListener('toggle', event => { if (event.target.closest?.('.message') && event.target.open) { pinned = true; capture(); } }, true);
    const resize = new ResizeObserver(() => { layoutChanged(); refresh(); });
    for (const element of [host, host.parentElement, $('.main-pane'), $('#workspaceShell'), $('#workspaceChatHost')].filter(Boolean)) resize.observe(element);
    $('#workspaceShell').addEventListener('transitionend', refresh);
    $('#workspaceShell').addEventListener('transitioncancel', refresh);
    new MutationObserver(refresh).observe($('#workspaceShell'), { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(records => {
      for (const { target } of records) {
        if (target === host) structureDirty = true;
        else {
          const element = target.nodeType === Node.ELEMENT_NODE ? target : target.parentElement;
          const article = element?.closest('article[data-message-id]');
          if (article?.parentElement === host) dirtyLabels.add(article.dataset.messageId);
        }
      }
      refresh();
    }).observe(host, { childList: true, subtree: true, characterData: true });
  }
  return { initialize, beforeRender, refresh, capture };
})();
