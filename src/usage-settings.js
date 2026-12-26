'use strict';
(() => {
  const labels = { input: '输入合计', output: '输出', cacheRead: '缓存读取', cacheWrite: '缓存写入', calls: '请求数' };
  const series = ['input', 'output'];
  const tokenFields = [...series, 'cacheRead', 'cacheWrite'];
  const ns = 'http://www.w3.org/2000/svg';
  let dispose = () => {}, mode = 'bar', range = 7;
  const t = (label, ...values) => window.i18n.translate(label, ...values);

  function svg(tag, attributes = {}, text) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text != null) node.textContent = text;
    return node;
  }
  function chartValue(day, field) {
    return day.tracked && !day.calls ? 0 : day.tokens[field];
  }
  function tickStep(maximum) {
    const target = Math.max(1, maximum / 4), unit = 10 ** Math.floor(Math.log10(target));
    return [1, 2, 2.5, 5, 10].map(base => Math.ceil(base * unit)).find(step => step >= target);
  }
  function render(root) {
    dispose();
    const controller = new AbortController(), { signal } = controller;
    const api = window.aelunae;
    root.innerHTML = `
      <div class="usage-intro"><span class="usage-eyebrow">Token</span><h4 id="usageHeading">每日用量</h4><p>按本机日期汇总模型请求和 Token 用量。</p></div>
      <dl id="usageMetrics" class="usage-metrics"></dl>
      <section class="usage-card" aria-labelledby="usageChartHeading">
        <header class="usage-card-header">
          <div><h4 id="usageChartHeading">用量趋势</h4><p id="usagePeriod" translate="no"></p></div>
          <div class="usage-controls">
            <div class="usage-segment" role="group" aria-label="时间范围">
              <button type="button" data-usage-range="7">最近 7 天</button><button type="button" data-usage-range="30">最近 30 天</button>
            </div>
            <div class="usage-segment usage-chart-types" role="group" aria-label="图表类型">
              <button type="button" data-usage-mode="bar" aria-label="柱形图" title="柱形图"><i data-lucide="chart-column"></i></button>
              <button type="button" data-usage-mode="line" aria-label="折线图" title="折线图"><i data-lucide="chart-line"></i></button>
            </div>
          </div>
        </header>
        <div class="usage-empty" id="usageState" hidden>
          <span aria-hidden="true"><i data-lucide="chart-no-axes-column"></i></span>
          <div role="status"><strong></strong><p></p></div><button type="button" class="usage-retry" hidden>重试</button>
        </div>
        <div class="usage-observation" hidden>
          <div class="usage-visual">
            <div class="usage-legend" aria-hidden="true"><span><i class="input"></i>输入合计</span><span><i class="output"></i>输出</span></div>
            <p class="usage-chart-note" hidden>有请求记录，但服务商未上报输入或输出 Token。</p>
            <div class="usage-chart-frame">
              <svg class="usage-y-axis" aria-hidden="true" translate="no"></svg>
              <div class="usage-scroll"><div class="usage-plot">
                <svg class="usage-svg" aria-hidden="true" translate="no"></svg>
                <div class="usage-day-strip" role="group" aria-label="每日用量" aria-describedby="usageChartHelp" translate="no"></div>
              </div></div>
            </div>
            <p id="usageChartHelp" class="usage-hint">悬停或按 Tab 进入图表，再用 ←/→ 查看。点击或按 Enter 固定明细，按 Esc 关闭。</p>
            <p class="usage-scroll-hint usage-hint" hidden>可横向滚动查看更多日期。</p>
          </div>
          <div class="usage-inspector"><h4 id="usageDetailsHeading">单日明细</h4><div id="usageDayDetails" aria-labelledby="usageDetailsHeading" role="region"></div></div>
        </div>
      </section>
      <div class="usage-footnote"><i data-lucide="info" aria-hidden="true"></i><div><p>按新版开始记录的请求统计，不补记旧会话。缓存读取和写入已计入输入合计。</p><p>「—」表示服务商未上报；部分上报时只合计已知值。</p></div></div>`;
    const $ = query => root.querySelector(query);
    const plot = $('.usage-plot'), scroller = $('.usage-scroll'), drawing = $('.usage-svg'), axis = $('.usage-y-axis'), strip = $('.usage-day-strip');
    const frame = $('.usage-chart-frame');
    const observation = $('.usage-observation'), details = $('#usageDayDetails'), status = $('#usageState'), retry = $('.usage-retry');
    const rangeButtons = [...root.querySelectorAll('[data-usage-range]')], modeButtons = [...root.querySelectorAll('[data-usage-mode]')];
    let snapshot, days = [], fetching = false, queued = false, showRetry = false;
    let hoverDate, focusDate, pinnedDate, rovingDate, renderedDate;
    let dateKey = new Date().toDateString(), previousScrollLimit = 0;
    const alive = () => !signal.aborted && root.isConnected;
    const on = (element, name, listener) => element.addEventListener(name, listener, { signal });
    const locale = () => window.i18n.language;
    let formatters;
    function format() {
      if (formatters?.locale !== locale()) {
        const language = locale(), dateFormat = options => new Intl.DateTimeFormat(language, { timeZone: 'UTC', ...options });
        formatters = { locale: language, number: new Intl.NumberFormat(language), compact: new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }),
          long: dateFormat({ dateStyle: 'long' }), day: dateFormat({ month: 'numeric', day: 'numeric' }), period: dateFormat({ year: 'numeric', month: 'short', day: 'numeric' }) };
      }
      return formatters;
    }
    const calendarDay = value => new Date(value + 'T00:00:00Z');
    const number = value => format().number.format(value);
    const date = value => format().long.format(calendarDay(value));
    const node = (tag, text, css) => {
      const item = document.createElement(tag);
      if (text != null) item.textContent = text;
      if (css) item.className = css;
      return item;
    };
    const textNumber = value => {
      const item = node('strong', value == null ? '—' : number(value));
      item.translate = false;
      return item;
    };
    function fillMetrics(container, row, fields) {
      const visibleFields = fields.filter(field => field === 'calls' ? row?.calls != null : row?.tokens?.[field] != null);
      container.replaceChildren(...visibleFields.map(field => {
        const box = node('div', null, 'usage-metric'), term = node('dt', labels[field]);
        box.dataset.usageField = field;
        const value = field === 'calls' ? row?.calls : row?.tokens?.[field];
        const definition = node('dd'), amount = textNumber(value);
        amount.dataset.usageValue = field;
        if (value == null) amount.setAttribute('aria-label', t('未上报'));
        definition.append(amount);
        box.append(term, definition);
        if (field !== 'calls' && row && row.reported[field] > 0 && row.reported[field] < row.calls) {
          const coverage = node('small', '部分上报', 'usage-partial');
          coverage.title = t('已上报：{0}/{1} 次请求', number(row.reported[field]), number(row.calls));
          definition.append(coverage);
        }
        return box;
      }));
    }
    function renderDetails(force = false) {
      const activeDate = pinnedDate || hoverDate || focusDate;
      for (const button of strip.children) {
        button.classList.toggle('is-inspected', button.dataset.date === activeDate);
        button.setAttribute('aria-pressed', String(button.dataset.date === pinnedDate));
        button.tabIndex = button.dataset.date === rovingDate ? 0 : -1;
      }
      details.parentElement.classList.toggle('is-pinned', Boolean(pinnedDate));
      if (!force && activeDate === renderedDate) return;
      const scrollTop = activeDate === renderedDate ? details.scrollTop : 0;
      renderedDate = activeDate;
      const point = days.find(day => day.date === activeDate);
      if (point) details.tabIndex = 0; else details.removeAttribute('tabindex');
      if (!point) { details.replaceChildren(node('p', '选择一天查看模型与缓存数据。', 'usage-placeholder')); return; }
      const heading = node('strong', date(point.date), 'usage-detail-date'); heading.translate = false;
      const dateRow = node('div', null, 'usage-detail-heading');
      dateRow.append(heading, node('span', '已固定', 'usage-pinned'));
      details.replaceChildren(dateRow);
      if (!point.calls) {
        details.append(node('p', point.tracked ? '当日没有记录到请求。' : '当日尚未开始记录。', 'usage-placeholder'));
        return;
      }
      const aggregate = node('dl', null, 'usage-detail-metrics');
      fillMetrics(aggregate, point, [...tokenFields, 'calls']);
      details.append(aggregate, node('h5', '模型明细'));
      const models = node('ul', null, 'usage-models'); models.setAttribute('role', 'list');
      for (const model of [...point.models].sort((a, b) => b.calls - a.calls || a.model.localeCompare(b.model, locale()))) {
        const item = node('li'), name = node('strong', model.model), provider = node('small', model.provider), counts = node('dl', null, 'usage-detail-metrics');
        name.translate = false; provider.translate = false;
        item.append(name, provider, counts); fillMetrics(counts, model, [...tokenFields, 'calls']);
        if (model.fallback) {
          const fallback = node('p', t('其中 {0} 次请求使用配置的模型名称归类。', number(model.fallback)), 'usage-placeholder');
          fallback.translate = false; item.append(fallback);
        }
        models.append(item);
      }
      details.append(models);
      details.scrollTop = scrollTop;
    }
    function draw() {
      if (!days.length || observation.hidden || !plot.clientWidth) return;
      // Keep the latest dates in view after a resize, unless the user scrolled back.
      const atLatest = scroller.scrollLeft >= previousScrollLimit - 1;
      const height = plot.clientHeight, firstY = 25, lastY = height - 28, right = 9;
      const peak = Math.max(...days.map(day => series.reduce((sum, field) => sum + (chartValue(day, field) ?? 0), 0)));
      const step = tickStep(peak), ceiling = step * 4;
      const ticks = [0, 1, 2, 3, 4].map(index => svg('text', { 'text-anchor': 'end', class: 'usage-axis-label' }, format().compact.format(index * step)));
      axis.replaceChildren(...ticks);
      // Keep the scale fixed when the date axis scrolls, and size it to the actual locale.
      const left = Math.max(39, Math.ceil(Math.max(...ticks.map(tick => tick.getComputedTextLength()))) + 11);
      frame.style.setProperty('--usage-axis-width', left + 'px');
      axis.setAttribute('viewBox', `0 0 ${left} ${height}`);
      const width = plot.clientWidth, cell = (width - right) / days.length;
      const x = index => (index + .5) * cell;
      const y = value => lastY - (lastY - firstY) * value / ceiling;
      drawing.setAttribute('viewBox', `0 0 ${width} ${height}`);
      const lines = svg('g', { class: 'usage-grid' });
      drawing.replaceChildren(lines);
      ticks.forEach((tick, index) => {
        const position = y(index * step);
        tick.setAttribute('x', left - 7); tick.setAttribute('y', position + 4);
        lines.append(svg('line', { x1: 0, x2: width - right, y1: position, y2: position, class: index ? 'usage-grid-line' : 'usage-axis' }));
      });
      axis.append(svg('line', { x1: left - .5, x2: left - .5, y1: firstY, y2: lastY, class: 'usage-axis' }),
        svg('text', { x: 0, y: 13, class: 'usage-axis-label' }, 'Token'));
      const stride = Math.max(1, Math.ceil(49 / cell));
      days.forEach((day, i) => {
        if (i !== days.length - 1 && (i % stride || days.length - 1 - i < stride)) return;
        const anchor = Math.min(width - 24, Math.max(22, x(i)));
        drawing.append(svg('text', { x: anchor, y: height - 7, 'text-anchor': 'middle', class: 'usage-axis-label' }, format().day.format(calendarDay(day.date))));
      });
      const barWidth = Math.min(29, cell * .68);
      for (const field of series) {
        const marks = svg('g', { 'data-usage-series': field });
        let path = '', open = false;
        days.forEach((day, i) => {
          const value = chartValue(day, field);
          if (value == null) { open = false; return; }
          if (mode === 'bar') {
            const base = field === 'output' ? (chartValue(day, 'input') ?? 0) : 0;
            if (value > 0) {
              const top = y(base + value);
              marks.append(svg('rect', { x: x(i) - barWidth / 2, y: top, width: barWidth, height: y(base) - top, rx: 1 }));
            }
            else if (day.calls && day.tokens[field] === 0 && !base) marks.append(svg('circle', { cx: x(i), cy: lastY, r: 2 }));
          } else {
            path += `${open ? 'L' : 'M'}${x(i)},${y(value)} `; open = true;
            if (day.calls) marks.append(svg('circle', { cx: x(i), cy: y(value), r: 2.8 }));
          }
        });
        if (path.includes('L')) marks.prepend(svg('path', { d: path.trim() }));
        drawing.append(marks);
      }
      Object.assign(strip.style, { right: right + 'px', top: firstY + 'px', bottom: height - lastY + 'px' });
      previousScrollLimit = scroller.scrollWidth - scroller.clientWidth;
      if (atLatest && scroller.scrollLeft < previousScrollLimit) scroller.scrollLeft = previousScrollLimit;
      $('.usage-scroll-hint').hidden = previousScrollLimit <= 0;
    }
    function paintDays() {
      const keys = days.map(day => day.date);
      if (!keys.includes(rovingDate)) rovingDate = keys.at(-1);
      if (!keys.includes(pinnedDate)) pinnedDate = undefined;
      if (!keys.includes(hoverDate)) hoverDate = undefined;
      if (!keys.includes(focusDate)) focusDate = undefined;
      const old = [...strip.children], sameDays = old.length === keys.length && old.every((item, i) => item.dataset.date === keys[i]);
      if (!sameDays) {
        const restoreFocus = strip.contains(document.activeElement);
        strip.replaceChildren(...keys.map(key => {
          const button = node('button', null, 'usage-day usage-day-slot');
          button.type = 'button'; button.dataset.date = key;
          button.setAttribute('aria-controls', 'usageDayDetails');
          return button;
        }));
        if (restoreFocus) [...strip.children].find(item => item.dataset.date === rovingDate)?.focus();
      }
      strip.style.setProperty('--usage-slots', days.length);
      plot.classList.toggle('is-month', range === 30);
      days.forEach((day, i) => {
        const info = day.calls ? [t('请求数') + ': ' + number(day.calls), ...series.map(field => t(labels[field]) + ': ' + (day.tokens[field] == null ? t('未上报') : number(day.tokens[field])))]
          : [t(day.tracked ? '当日没有记录到请求。' : '当日尚未开始记录。')];
        strip.children[i].setAttribute('aria-label', [date(day.date), ...info].join(' · '));
      });
      renderDetails(true); draw();
      if (!sameDays) scroller.scrollLeft = scroller.scrollWidth;
    }
    function updateControls() {
      for (const button of rangeButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.usageRange) === range));
      for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.usageMode === mode));
      root.dataset.usageMode = mode;
    }
    function paint() {
      updateControls();
      const total = snapshot?.totals[range];
      days = snapshot?.days.slice(-range) || [];
      $('#usagePeriod').textContent = days.length ? format().period.formatRange(calendarDay(days[0].date), calendarDay(days.at(-1).date)) : '';
      fillMetrics($('#usageMetrics'), total, [...series, 'cacheRead', 'calls']);
      const visible = Boolean(total?.calls);
      const hasReportedTokens = tokenFields.some(field => total?.tokens?.[field] != null);
      const hasChartTokens = series.some(field => total?.tokens?.[field] != null);
      observation.hidden = !visible || !hasReportedTokens;
      $('.usage-visual').hidden = !hasChartTokens;
      status.hidden = hasReportedTokens && !showRetry;
      const [title, note] = showRetry ? ['无法读取用量', '请重试以刷新本机用量记录。'] : !snapshot
        ? ['正在读取用量…', ''] : visible ? ['没有可展示的 Token 明细', `已记录 ${number(total.calls)} 次模型请求；本机未保存输入、输出或缓存明细。`] : ['暂无用量记录', '所选时段没有记录到模型请求。'];
      status.querySelector('strong').textContent = title; status.querySelector('p').textContent = note;
      retry.hidden = !showRetry;
      $('.usage-chart-note').hidden = !visible || hasChartTokens;
      if (visible && hasReportedTokens) paintDays();
    }
    async function load() {
      if (fetching) { queued = true; return; }
      fetching = true;
      try {
        snapshot = await api.loadUsageHistory();
        if (alive()) {
          const retryHadFocus = document.activeElement === retry;
          showRetry = false; paint();
          if (retryHadFocus) modeButtons.find(button => button.getAttribute('aria-pressed') === 'true')?.focus({ preventScroll: true });
        }
      } catch {
        if (alive()) { showRetry = true; paint(); }
      } finally {
        fetching = false;
        if (queued && alive()) { queued = false; void load(); }
      }
    }
    on(retry, 'click', () => { void load(); });
    for (const button of rangeButtons) on(button, 'click', () => { range = Number(button.dataset.usageRange); paint(); });
    for (const button of modeButtons) on(button, 'click', () => { mode = button.dataset.usageMode; updateControls(); draw(); });
    const pointButton = event => event.target.closest('button.usage-day');
    on(strip, 'pointerover', event => {
      const button = pointButton(event);
      if (event.pointerType !== 'touch' && button && hoverDate !== button.dataset.date) { hoverDate = button.dataset.date; renderDetails(); }
    });
    on(observation, 'pointerleave', () => { hoverDate = undefined; renderDetails(); });
    on(strip, 'focusin', event => {
      const button = pointButton(event);
      if (button) { hoverDate = undefined; focusDate = rovingDate = button.dataset.date; renderDetails(); }
    });
    on(observation, 'focusout', event => {
      if (!observation.contains(event.relatedTarget)) { focusDate = undefined; renderDetails(); }
    });
    on(strip, 'click', event => {
      const button = pointButton(event);
      if (!button) return;
      pinnedDate = pinnedDate === button.dataset.date ? undefined : button.dataset.date; renderDetails();
      if (pinnedDate && event.pointerType === 'touch') details.parentElement.scrollIntoView({ block: 'nearest' });
    });
    on(strip, 'keydown', event => {
      const button = pointButton(event), items = [...strip.children], index = items.indexOf(button);
      if (index < 0 || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: items.length - 1 }[event.key];
      if (next == null) return;
      event.preventDefault();
      pinnedDate = undefined;
      const destination = items[Math.max(0, Math.min(next, items.length - 1))];
      destination.focus();
      focusDate = destination.dataset.date; renderDetails();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !renderedDate || !alive() || document.querySelector('dialog[open]')) return;
      const search = document.querySelector('#settingsSearch');
      if (search?.value && event.target.closest?.('.settings-nav')) return;
      event.preventDefault();
      if (details === document.activeElement) [...strip.children].find(button => button.dataset.date === rovingDate)?.focus({ preventScroll: true });
      hoverDate = focusDate = pinnedDate = undefined; renderDetails();
    }, { capture: true, signal });
    const resize = new ResizeObserver(draw); resize.observe(plot); resize.observe(scroller);
    const language = new MutationObserver(() => { strip.setAttribute('aria-label', t('每日用量')); paint(); });
    language.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    const midnight = setInterval(() => {
      const next = new Date().toDateString();
      if (next !== dateKey) { dateKey = next; void load(); }
    }, 60_000);
    const unsubscribe = api.onUsageHistoryChanged(() => { void load(); });
    dispose = () => { controller.abort(); unsubscribe(); resize.disconnect(); language.disconnect(); clearInterval(midnight); dispose = () => {}; };
    strip.setAttribute('aria-label', t('每日用量'));
    paint(); void load();
  }
  window.usageSettings = { render, dispose: () => dispose() };
})();
