'use strict';
// Sample a short foreground interaction instead of spending one frame callback
// per refresh until the user closes the app. The automatic tier only steps down.
(() => {
  if (window.motionBudget) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tiers = ['lite', 'balanced', 'full'];
  const listeners = new Set();
  const samples = [];
  let tier = -1, override = null, frame = 0, previous = null, until = 0, nextProbe = 0, slowBursts = 0;

  function initialTier() {
    const cores = navigator.hardwareConcurrency || 8;
    const memory = navigator.deviceMemory || 8;
    // More aggressive memory-based downgrade
    if (cores <= 2 || memory <= 3) return 'lite';
    if (cores <= 4 || memory <= 6 || (window.devicePixelRatio || 1) >= 2.5) return 'balanced';
    return 'full';
  }

  function apply(next, source) {
    if (next === 'lite') cancelReveals();
    window.motionBudgetSource = source;
    if (tiers[tier] === next) return;
    tier = tiers.indexOf(next);
    root.dataset.motion = next;
    root.classList.toggle('perf-lite', next === 'lite');
    for (const listener of listeners) { try { listener(next); } catch (error) { console.error(error); } }
    document.dispatchEvent(new CustomEvent('aelunae:motion', { detail: { tier: next, source } }));
  }

  function stopProbe() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
    samples.length = 0;
  }

  function sample(now) {
    frame = 0;
    if (document.hidden || reduced.matches || override || tier <= 0) { stopProbe(); return; }
    if (previous !== null) samples.push(now - previous);
    previous = now;
    if (samples.length < 14 && now < until) {
      frame = requestAnimationFrame(sample);
      return;
    }
    nextProbe = now + 4000;
    if (samples.length >= 4) {
      samples.sort((a, b) => a - b);
      const p75 = samples[Math.floor(samples.length * .75)];
      slowBursts = p75 > (tier === 2 ? 24 : 33) ? slowBursts + 1 : 0;
      if (slowBursts >= 2) {
        slowBursts = 0;
        apply(tiers[tier - 1], 'watchdog');
      }
    }
    stopProbe();
  }

  function probe(event) {
    if (event.repeat || frame || document.hidden || reduced.matches || override || tier <= 0) return;
    const now = performance.now();
    if (now < nextProbe) return;
    until = now + 540;
    frame = requestAnimationFrame(sample);
  }

  function setPreference() {
    stopProbe();
    slowBursts = 0;
    nextProbe = 0;
    if (reduced.matches) apply('lite', 'reduced');
    else if (override) apply(override, 'manual');
    else apply(initialTier(), 'auto');
  }

  const reveals = new Map();
  function cancelReveals() {
    for (const animation of reveals.values()) animation.cancel();
    reveals.clear();
  }
  const api = Object.freeze({
    get tier() { return tiers[tier]; },
    get full() { return tier === 2; },
    get reduced() { return reduced.matches; },
    get animate() { return tier > 0 && !document.hidden && !reduced.matches; },
    get frameInterval() { return tier === 2 ? 1000 / 30 : tier === 1 ? 1000 / 20 : 1000 / 15; },
    get step() { return tier === 2 ? 1 : tier === 1 ? .7 : .5; },
    set(next) { if (tiers.includes(next) && override !== next) { override = next; setPreference(); } },
    clear() { if (override || window.motionBudgetSource === 'watchdog') { override = null; setPreference(); } },
    onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    reveal(element, visible = true) {
      reveals.get(element)?.cancel();
      reveals.delete(element);
      if (visible && api.animate) {
        // The box has already landed in layout; this only animates its paint.
        const animation = element.animate([{ opacity: .58 }, { opacity: 1 }], {
          duration: tier === 2 ? 160 : 120, easing: 'cubic-bezier(.2,0,0,1)',
        });
        reveals.set(element, animation);
        const settle = () => { if (reveals.get(element) === animation) reveals.delete(element); };
        animation.onfinish = animation.oncancel = settle;
      }
    },
  });
  window.motionBudget = api;

  function syncVisibility() {
    root.dataset.windowHidden = String(document.hidden);
    if (document.hidden) { stopProbe(); cancelReveals(); }
  }
  document.addEventListener('pointerdown', probe, { capture: true, passive: true });
  document.addEventListener('keydown', probe, { capture: true, passive: true });
  document.addEventListener('visibilitychange', syncVisibility);
  reduced.addEventListener('change', setPreference);
  syncVisibility();
  setPreference();
})();
