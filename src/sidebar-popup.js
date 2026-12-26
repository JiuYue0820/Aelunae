'use strict';

window.sidebarPopup = (() => {
  const edge = 8;
  const gap = 6;

  function position(menu, trigger, align = 'start') {
    const anchor = trigger.getBoundingClientRect();
    const roomAbove = Math.max(0, anchor.top - gap - edge);
    const roomBelow = Math.max(0, innerHeight - anchor.bottom - gap - edge);
    const naturalHeight = Math.max(menu.scrollHeight, menu.getBoundingClientRect().height);
    const above = roomAbove > roomBelow || (roomBelow < naturalHeight && roomAbove >= roomBelow);
    const available = above ? roomAbove : roomBelow;

    menu.style.inset = 'auto';
    menu.style.top = '0px';
    menu.style.bottom = 'auto';
    menu.style.maxHeight = `${Math.max(80, available)}px`;
    const bounds = menu.getBoundingClientRect();
    const width = bounds.width || menu.offsetWidth;
    const height = Math.min(bounds.height || menu.offsetHeight, available);
    const left = align === 'end' ? anchor.right - width : anchor.left;
    menu.style.left = `${Math.max(edge, Math.min(left, innerWidth - width - edge))}px`;
    menu.style.top = `${Math.max(edge, Math.min(above ? anchor.top - gap - height : anchor.bottom + gap, innerHeight - height - edge))}px`;
    menu.dataset.placement = above ? 'top' : 'bottom';
    menu.dataset.align = align;
  }

  function bind(menu, trigger, align = 'start') {
    if (menu.dataset.sidebarPopupBound === 'true') return;
    menu.dataset.sidebarPopupBound = 'true';
    const opened = () => menu.matches(':popover-open');
    const reposition = () => { if (opened()) position(menu, trigger, align); };

    menu.addEventListener('toggle', () => {
      const isOpen = opened();
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) position(menu, trigger, align);
    });
    document.addEventListener('pointerdown', event => {
      if (opened() && !menu.contains(event.target) && !trigger.contains(event.target)) menu.hidePopover();
    }, true);
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
    });
    window.addEventListener('resize', reposition, { passive: true });
    document.addEventListener('scroll', reposition, { passive: true, capture: true });
  }

  return { bind, position };
})();
