// The only input to the wave is a 0..100 envelope. Neither PCM nor
// transcriptions are kept here. Each chat has its own composer and draft.
window.shareComposer = (() => {
  const send = document.getElementById('sendMessage');
  const field = document.getElementById('prompt');
  const wrap = field.closest('.composer-wrap');
  const box = field.closest('.composer');
  const project = wrap.querySelector('.project-strip');
  const back = document.getElementById('shareText');
  const wave = document.getElementById('shareWave');
  const trace = wave.querySelector('path');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const history = new Float32Array(80);
  let link, visible = false, raf = 0, stamp = 0, starting;
  const prepared = id => !!link?.prepared && link.sessionId === id;

  // Propagate the latest measured level from the centre, in 50 ms steps.
  // Interpolate between samples without running an idle animation loop.
  function draw(now = performance.now()) {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!visible || document.hidden) return;
    const width = wave.clientWidth, height = wave.clientHeight;
    if (!width || !height) return;
    const half = Math.max(2, Math.floor((width - 5) / 19));
    const stride = (width - 5) / (half * 2);
    const t = reduce.matches ? 0 : Math.min(1, Math.max(0, (now - stamp) / 50));
    const point = i => history[Math.max(0, i)] || 0;
    let d = '';
    for (let i = -half; i <= half; i++) {
      const k = Math.abs(i);
      const level = point(k) * (1 - t) + point(k - 1) * t;
      const amplitude = .55 + (height / 2 - 3) * level * (1 - .62 * (k / half) ** 3);
      d += 'M' + (width / 2 + stride * i).toFixed(1) + ' ' + (height / 2 - amplitude).toFixed(1) + 'v' + (2 * amplitude).toFixed(1);
    }
    trace.setAttribute('d', d);
    if (t < 1 && !reduce.matches && history.some(Boolean)) raf = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => draw()).observe(wave);
  document.addEventListener('visibilitychange', () => draw());
  function meter({ level, quiet }) {
    if (!visible) return;
    history.copyWithin(1, 0, history.length - 1);
    history[0] = quiet ? 0 : Math.max(0, (level - 32) / 68) ** 1.6;
    stamp = performance.now();
    if (!raf && (history.some(Boolean) || !quiet)) raf = requestAnimationFrame(draw);
  }
  function sync(id) {
    const ready = prepared(id);
    const show = Boolean(link?.interactive && link.sessionId === id && (link.active || link.connecting));
    const title = ready ? '开始 Share 语音对话' : '发送';
    send.classList.toggle('voice-ready', ready);
    send.title = title;
    send.setAttribute('aria-label', title);
    if (show === visible) return;
    visible = show;
    const top = project.getBoundingClientRect().top;
    const oldBox = box.getBoundingClientRect().top;
    const hadFocus = wrap.contains(document.activeElement);
    wrap.classList.toggle('share-speaking', show);
    box.inert = show;
    back.hidden = wave.hidden = !show;
    history.fill(0);
    draw();
    if (hadFocus) (show ? back : field).focus({ preventScroll: true });
    if (reduce.matches || !wrap.clientWidth) return;
    const offset = top - project.getBoundingClientRect().top;
    const motion = { duration: 185, easing: 'cubic-bezier(.2,.78,.24,1)' };
    project.animate([{ transform: 'translateY(' + offset + 'px)' }, { transform: 'none' }], motion);
    const from = oldBox - box.getBoundingClientRect().top;
    box.animate(show ? [
      { visibility: 'visible', opacity: 1, transform: 'translateY(' + from + 'px)' },
      { visibility: 'visible', opacity: 0, transform: 'translateY(' + (from + 32) + 'px)' },
    ] : [{ opacity: 0, transform: 'translateY(17px)' }, { opacity: 1, transform: 'none' }],
    { ...motion, duration: show ? 125 : 165 });
    if (show) wave.animate([{ opacity: 0, transform: 'scaleY(.25)' }, { opacity: 1, transform: 'none' }],
      { ...motion, delay: 65, fill: 'backwards' });
  }
  back.onclick = () => {
    if (visible) api.monthShareSession('text', link.id).catch(showError);
  };
  return { prepared, sync, meter,
    update(value, id) { link = value.id ? value : null; sync(id); },
    async activate(sessionId) {
      if (!prepared(sessionId) || starting === link.id) return;
      const id = starting = link.id;
      try {
        await persist(true);
        if (prepared(sessionId) && link.id === id && active()?.id === sessionId)
          await api.monthShareSession('activate', { sessionId, id });
      } catch (error) { showError(error); }
      finally { if (starting === id) starting = null; }
    },
  };
})();
