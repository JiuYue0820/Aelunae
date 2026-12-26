(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format;
  const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short' }).format;
  let profileName = '';

  function setName(name) {
    profileName = typeof name === 'string' ? name.trim() : '';
    const label = $('#homeName');
    if (label) label.textContent = profileName || window.desktopUserProfile?.defaultName || 'Chaser';
  }

  function makeLaunchData(entries, start, end) {
    const counts = new Map();
    for (const entry of entries) {
      const date = new Date(entry);
      if (Number.isNaN(date.getTime()) || date < start || date > end) continue;
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const result = [];
    for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const day = new Date(date);
      const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
      result.push({ date: day, value: counts.get(key) || 0 });
    }
    return result;
  }

  function showTip(tip, point, value, heatmap, maxValue = 8) {
    const rect = point.getBoundingClientRect();
    tip.textContent = point.getAttribute('aria-label');
    tip.hidden = false;
    const x = rect.left + (rect.width - tip.offsetWidth) / 2;
    const y = rect.top + (heatmap ? 0 : rect.height * (1 - value / maxValue)) - tip.offsetHeight - 8;
    tip.style.left = `${Math.max(4, Math.min(x, innerWidth - tip.offsetWidth - 4))}px`;
    tip.style.top = `${Math.max(4, Math.min(y, innerHeight - tip.offsetHeight - 4))}px`;
  }

  function bindPoints(points, visible, tip, heatmap, maxValue = 8) {
    let active = points[0];
    const hide = () => { tip.hidden = true; };
    points.forEach((point, index) => {
      const { date, value } = visible[index];
      point.tabIndex = point === active ? 0 : -1;
      point.setAttribute('role', 'img');
      point.setAttribute('aria-label', `${fmt(date)} · ${value} app launch${value === 1 ? '' : 'es'}`);
      const show = () => showTip(tip, point, value, heatmap, maxValue);
      point.addEventListener('pointerenter', show);
      point.addEventListener('pointerdown', show);
      point.addEventListener('pointerleave', hide);
      point.addEventListener('blur', hide);
      point.addEventListener('focus', () => {
        active.tabIndex = -1;
        active = point;
        active.tabIndex = 0;
        show();
      });
      point.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        let next = index;
        switch (event.key) {
          case 'Home': next = 0; break;
          case 'End': next = points.length - 1; break;
          case 'ArrowLeft': next -= heatmap ? 7 : 1; break;
          case 'ArrowRight': next += heatmap ? 7 : 1; break;
          case 'ArrowUp': if (!heatmap || date.getDay() !== 0) next--; break;
          case 'ArrowDown': if (!heatmap || date.getDay() !== 6) next++; break;
          default: return;
        }
        event.preventDefault();
        points[next]?.focus();
      });
    });
  }

  function drawCalendar(plot, visible, year) {
    const offset = visible[0].date.getDay();
    const daysInYear = new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
    const columns = Math.ceil((offset + daysInYear) / 7);
    plot.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    plot.style.removeProperty('aspect-ratio');
    const points = [];
    for (let i = 0; i < columns * 7; i++) {
      const cell = document.createElement('div');
      cell.className = 'login-history-cell';
      const item = visible[i - offset];
      if (item) {
        cell.dataset.level = String(item.value);
        points.push(cell);
      } else {
        cell.setAttribute('aria-hidden', 'true');
      }
      plot.append(cell);
    }
    for (let month = 0; month < 12; month++) {
      const label = document.createElement('span');
      label.className = 'login-history-month';
      label.textContent = monthFmt(new Date(year, month, 1));
      label.style.left = `${(month + .5) * 100 / 12}%`;
      plot.append(label);
    }
    return points;
  }

  function drawSeries(plot, visible, line) {
    plot.style.removeProperty('grid-template-columns');
    plot.style.removeProperty('aspect-ratio');
    const maxValue = Math.max(1, ...visible.map(item => item.value));
    for (let i = 0; i <= 4; i++) {
      const grid = document.createElement('i');
      grid.className = 'login-history-gridline';
      grid.style.bottom = `${i * 25}%`;
      grid.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = String(Math.round(maxValue * i / 4));
      grid.append(label);
      plot.append(grid);
    }
    if (line) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'login-history-line');
      svg.setAttribute('viewBox', '0 0 300 80');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      const polyline = document.createElementNS(ns, 'polyline');
      polyline.setAttribute('points', visible.map(({ value }, i) => `${10 * i + 5},${76 - value / maxValue * 72}`).join(' '));
      svg.append(polyline);
      plot.append(svg);
    }
    return visible.map(({ date, value }, index) => {
      const day = document.createElement('div');
      day.className = 'login-history-day';
      day.dataset.value = String(value);
      const mark = document.createElement('div');
      mark.className = line ? 'login-history-dot' : 'login-history-bar';
      mark.style[line ? 'bottom' : 'height'] = `${value / maxValue * 100}%`;
      day.append(mark);
      if ([0, 7, 14, 21, 29].includes(index)) {
        const label = document.createElement('span');
        label.className = 'login-history-day-label';
        label.textContent = fmt(date);
        day.append(label);
      }
      plot.append(day);
      return day;
    });
  }

  function mount() {
    const welcome = $('#welcome');
    if (!welcome) return;
    const title = $('.welcome-title', welcome);
    // Release updates keep a reference to the wordmark after startup.
    if (!title.querySelector('.brand-word')) {
      title.innerHTML = window.brandArt.markup('welcome');
      window.brandArt.mount(welcome);
    }
    setName(profileName);

    const host = $('#homeDashboard', welcome);
    if (!host || host.dataset.mounted === 'true') return;
    const buttons = host.querySelectorAll('.login-history-modes button[data-chart]');
    const stats = host.querySelectorAll('.login-history-stats dd');
    const plot = $('.login-history-plot', host);
    const tip = $('.login-history-tooltip', host);
    const range = $('.login-history-range', host);
    let launches = [];

    function draw(mode) {
      tip.hidden = true;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.chart === mode)));
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const end = new Date(today); end.setHours(23, 59, 59, 999);
      const year = end.getFullYear();
      const heatmap = mode === 'calendar';
      const start = heatmap ? new Date(year, 0, 1) : new Date(today);
      if (!heatmap) start.setDate(start.getDate() - 29);
      const data = makeLaunchData(launches, start, end);
      const visible = heatmap ? data.filter(item => item.date.getFullYear() === year) : data.slice(-30);
      const total = visible.reduce((sum, item) => sum + item.value, 0);
      stats[0].textContent = String(total);
      stats[1].textContent = String(visible.filter(item => item.value > 0).length);
      stats[2].textContent = (total / visible.length).toFixed(1);
      range.textContent = `${fmt(visible[0].date)} – ${fmt(end)}, ${year}`;
      plot.classList.toggle('is-heatmap', heatmap);
      plot.replaceChildren();
      const points = heatmap ? drawCalendar(plot, visible, year) : drawSeries(plot, visible, mode === 'line');
      bindPoints(points, visible, tip, heatmap, heatmap ? 8 : Math.max(1, ...visible.map(item => item.value)));
    }

    draw($('.login-history-modes [aria-pressed="true"]', host)?.dataset.chart || 'bars');
    window.aelunae?.loadLoginHistory?.().then(value => {
      launches = Array.isArray(value) ? value : [];
      draw($('.login-history-modes [aria-pressed="true"]', host)?.dataset.chart || 'bars');
    }).catch(() => {});
    buttons.forEach(button => button.addEventListener('click', () => draw(button.dataset.chart)));
    const hideTip = () => { tip.hidden = true; };
    document.addEventListener('scroll', hideTip, { capture: true, passive: true });
    window.addEventListener('resize', hideTip, { passive: true });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') tip.hidden = true;
    });
    host.dataset.mounted = 'true';
  }

  window.homeDashboard = { mount, setName };
})();
