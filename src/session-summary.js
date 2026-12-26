'use strict';
(() => {
  const tr = (label, ...values) => window.i18n.translate(label, ...values);
  const node = (tag, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const put = (element, value) => { if (element.textContent !== value) element.textContent = value; };
  const dynamic = element => { element.setAttribute('translate', 'no'); return element; };
  function details(className) {
    const row = node('details', className);
    row.setAttribute('data-no-motion', ''); // native keyboard handling and no layout animation
    return row;
  }
  function external(label, url) {
    const link = node('a', 'summary-source', label);
    link.href = url;
    link.onclick = event => { event.preventDefault(); api.openExternalLink(url).catch(showError); };
    return link;
  }

  const activityLabels = {
    zh: '任务动态', en: 'Task activity', ja: 'タスクの進捗', de: 'Aufgabenaktivität',
    ru: 'Ход задач', fr: 'Suivi des tâches', es: 'Actividad de tareas', it: 'Avanzamento attività',
    pt: 'Atividade das tarefas', ko: '작업 현황',
  };
  const activityEmptyLabels = {
    zh: '当前会话暂无任务', en: 'No tasks in this conversation', ja: 'この会話にタスクはありません',
    de: 'Keine Aufgaben in dieser Unterhaltung', ru: 'В этом разговоре нет задач',
    fr: 'Aucune tâche dans cette conversation', es: 'No hay tareas en esta conversación',
    it: 'Nessuna attività in questa conversazione', pt: 'Não há tarefas nesta conversa',
    ko: '이 대화에 작업이 없습니다',
  };

  function activityGroup(id) {
    const section = node('section', 'summary-task-group');
    const heading = node('h3', 'summary-task-heading'); heading.id = id;
    const label = dynamic(node('span')), count = dynamic(node('span', 'summary-task-count'));
    heading.append(label, ' ', count);
    const list = node('div', 'summary-agent-list');
    section.append(heading, list);
    section.setAttribute('aria-labelledby', id);
    section.hidden = true;
    return { section, label, count, list };
  }

  // The thread lives beside the overview so its scroll position and controls stay intact.
  function createAgentThread(host) {
    const view = node('section', 'agent-thread');
    view.id = 'agentThread'; view.hidden = true;
    const header = node('header', 'agent-thread-header');
    const back = button('arrow-left', '返回', () => close());
    const avatar = node('span', 'summary-agent-portrait');
    const name = dynamic(node('strong')), status = dynamic(node('small'));
    name.id = 'agentThreadName';
    view.setAttribute('aria-labelledby', name.id);
    header.append(back, avatar, name, status);
    const log = node('div', 'agent-thread-log');
    log.tabIndex = 0;
    log.setAttribute('role', 'region');
    log.setAttribute('aria-labelledby', name.id);
    view.append(header, log); host.append(view);
    bindMessageLinks(log);
    let selected, owner, restoreFocus, following = true, listOffset = 0;
    const list = host.querySelector('.summary-scroll');
    log.onscroll = () => { following = log.scrollHeight - log.scrollTop - log.clientHeight < 36; };
    function close(restore = true) {
      if (!selected) return;
      selected = owner = null;
      view.hidden = true; host.classList.remove('watching-agent');
      log.replaceChildren();
      if (restore) {
        list.scrollTop = listOffset;
        const target = restoreFocus?.isConnected ? restoreFocus : $('#summaryClose');
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest' });
      }
      restoreFocus = null;
    }
    function render(session) {
      if (!selected) return;
      if (session?.id !== owner) return close(false);
      const turns = [];
      for (const message of session.messages) {
        if (message.role !== 'assistant') continue;
        for (const block of message.timeline || message.blocks || []) {
          if (block.kind === 'subagent' && block.agentId === selected) turns.push(block);
        }
      }
      const latest = turns.at(-1);
      if (!latest) return close(false);
      const slot = window.agentRoster.slotOf(session.messages, latest);
      if (avatar.slotIndex !== slot) {
        avatar.innerHTML = window.agentPortraits.icons[slot]; avatar.slotIndex = slot;
      }
      put(name, window.agentPortraits.name(latest, slot, tr('子代理')));
      name.title = [latest.model, latest.reasoningLevel].filter(Boolean).join(' · ');
      put(status, tr(({ running: '执行中', canceled: '已取消', failed: '失败' })[latest.state] || '已完成'));
      status.dataset.state = latest.state || 'done';
      for (const [index, block] of turns.entries()) {
        let turn = log.children[index];
        if (!turn || turn._agent !== block) {
          const next = node('article', 'agent-turn');
          next._agent = block;
          next.append(dynamic(node('p', 'agent-assignment')), node('div', 'response-output'));
          if (turn) turn.replaceWith(next); else log.append(next);
          turn = next;
        }
        if (turn._settled && turn._locale === window.i18n.language && turn._state === block.state && turn._result === block.result) continue;
        turn._settled = block.state !== 'running';
        turn._state = block.state; turn._result = block.result; turn._locale = window.i18n.language;
        put(turn.firstElementChild, block.task || '');
        turn.firstElementChild.hidden = !block.task;
        syncResponseOutput(turn.lastElementChild, block.child || {}, false, block);
      }
      while (log.children.length > turns.length) log.lastElementChild.remove();
      icons();
      if (following) log.scrollTop = log.scrollHeight;
    }
    return { render, close, get visible() { return Boolean(selected); },
      open(session, block, origin) {
        if (!block?.agentId || !session) return;
        if (!selected) listOffset = list.scrollTop;
        owner = session.id; selected = block.agentId; restoreFocus = origin;
        following = true; view.hidden = false; host.classList.add('watching-agent');
        render(session); back.focus({ preventScroll: true });
      } };
  }

  function createAgents(host) {
    const empty = node('p', 'summary-empty');
    const runningGroup = activityGroup('summaryActiveTasks');
    const finishedGroup = activityGroup('summaryFinishedTasks');
    const list = runningGroup.list, finished = finishedGroup.list;
    host.append(empty, runningGroup.section, finishedGroup.section);
    const rows = new Map();
    const status = { running: ['circle-dashed', '执行中'], failed: ['circle-alert', '失败'], canceled: ['circle-minus', '已取消'], done: ['circle-check', '已完成'] };
    function create(key) {
      const root = node('button', 'summary-agent-row');
      root.type = 'button'; root.dataset.agentKey = key;
      root.setAttribute('aria-controls', 'agentThread');
      root.onclick = () => window.chatSummary.showAgent(rows.get(key).block, root);
      const portrait = node('span', 'summary-agent-portrait');
      const symbol = node('span', 'summary-agent-status'); symbol.setAttribute('aria-hidden', 'true');
      const identity = node('span', 'summary-agent-identity');
      const name = dynamic(node('b')), preview = dynamic(node('small'));
      identity.append(name, preview);
      const meta = dynamic(node('small', 'summary-agent-meta'));
      const arrow = node('span', 'summary-row-arrow'); arrow.innerHTML = icon('chevron-right'); arrow.setAttribute('aria-hidden', 'true');
      const statusLine = node('span', 'summary-agent-state');
      statusLine.append(symbol, meta);
      root.append(portrait, identity, statusLine, arrow);
      return { root, portrait, symbol, name, preview, meta };
    }
    return (session, switched, locale) => {
      if (switched) { list.replaceChildren(); finished.replaceChildren(); rows.clear(); }
      const agents = window.agentRoster.collect(session?.messages);
      const completed = [...agents.values()].filter(agent => agent.block.state !== 'running').length;
      empty.hidden = agents.size > 0;
      const running = agents.size - completed;
      for (const [group, label, count] of [[runningGroup, '进行中', running], [finishedGroup, '已结束', completed]]) {
        put(group.label, tr(label));
        put(group.count, count.toLocaleString(locale));
        // Unhide a row's destination before moving it so focus can follow it.
        if (count) group.section.hidden = false;
      }
      let draw = false;
      const keep = new Set();
      const positions = new Map([[list, 0], [finished, 0]]);
      for (const [key, { block, slot }] of [...agents].reverse()) {
        const row = rows.get(key) || create(key);
        keep.add(key); rows.set(key, row);
        const parent = block.state === 'running' ? list : finished;
        const index = positions.get(parent);
        if (parent.children[index] !== row.root) {
          const focused = document.activeElement;
          const restoreFocus = focused && row.root.contains(focused);
          parent.insertBefore(row.root, parent.children[index] || null);
          if (restoreFocus && document.activeElement !== focused) focused.focus();
        }
        positions.set(parent, index + 1);
        const state = block.state || 'done', [glyph, label] = status[state] || status.done;
        if (row.root.dataset.state !== state) { row.root.dataset.state = state; row.symbol.innerHTML = icon(glyph); draw = true; }
        if (row.slot !== slot) {
          row.slot = slot;
          row.portrait.innerHTML = window.agentPortraits.icons[slot];
        }
        put(row.name, window.agentPortraits.name(block, slot, tr('子代理')));
        row.block = block;
        put(row.preview, String(block.task || '').replace(/\s+/g, ' ').trim() || String(block.model || ''));
        row.name.title = row.name.textContent; row.preview.title = row.preview.textContent;
        put(row.meta, tr(label));
        row.meta.title = block.duration ? tr('耗时 {0} 秒', Math.round(block.duration / 1000)) : tr(label);
      }
      for (const [key, row] of rows) if (!keep.has(key)) { row.root.remove(); rows.delete(key); }
      runningGroup.section.hidden = running === 0;
      finishedGroup.section.hidden = completed === 0;
      if (draw) icons();
    };
  }

  function createSpend(host) {
    const empty = node('p', 'summary-empty');
    const totals = node('div', 'summary-spend-totals');
    const knownTokens = dynamic(node('span'));
    const knownCost = dynamic(node('strong'));
    totals.append(knownTokens, knownCost);
    const list = node('div', 'summary-model-list');
    const footnote = node('p', 'summary-empty summary-spend-note', '仅统计已记录的 API 用量。费用按官方参考价估算，不是账单。');
    const coverage = dynamic(node('p', 'summary-empty summary-spend-note'));
    const currency = dynamic(node('div', 'summary-spend-fx'));
    const exchangeValue = node('span');
    currency.append(exchangeValue);
    let exchangeLink;
    const deepSeekNote = node('p', 'summary-empty summary-spend-note', 'DeepSeek 采用中国大陆人民币参考价。');
    host.append(empty, totals, coverage, list, footnote, deepSeekNote, currency);
    const models = new Map();
    let renderKey;
    const labels = { input: '输入合计', cacheRead: '缓存命中', cacheWrite: '缓存写入', output: '输出', cacheWriteShort: '短时缓存写入', cacheWriteLong: '长时缓存写入' };
    const bands = { standard: '标准', long: '长上下文', offPeak: '空闲时段', peak: '高峰时段' };
    const usageFields = ['input', 'cacheRead', 'cacheWrite', 'output'];
    const rateFields = ['input', 'cacheRead', 'cacheWriteShort', 'cacheWriteLong', 'output'];
    function pair(container, label, value, originalPrice) {
      const amount = node('dd', '', value);
      if (originalPrice) amount.append(node('small', '', originalPrice));
      container.append(node('dt', '', label), amount);
    }
    function modelNode() {
      const root = details('summary-model');
      const heading = node('summary'), identity = node('span', 'summary-model-identity');
      const model = node('b'), meta = node('small'); identity.append(model, meta);
      const cost = node('span', 'summary-model-cost'), arrow = node('span', 'summary-row-arrow');
      arrow.innerHTML = icon('chevron-right'); arrow.setAttribute('aria-hidden', 'true');
      heading.append(identity, cost, arrow);
      const body = node('div', 'summary-model-body');
      const fields = node('dl', 'summary-model-metrics'), notes = node('p', 'summary-empty');
      const rates = node('div', 'summary-model-rates');
      body.append(fields, notes, rates); root.append(heading, body); dynamic(root);
      return { root, model, meta, cost, fields, notes, rates };
    }
    return (session, locale, switched) => {
      const usage = session?.modelUsage, rows = usage?.models || [];
      const legacy = !rows.length && (session?.messages || []).some(message => message.role === 'assistant' && !message.inProgress);
      const key = JSON.stringify([session?.id, usage?.revision, legacy, locale]);
      if (key === renderKey) return;
      renderKey = key;
      if (switched) { models.clear(); list.replaceChildren(); }
      if (!rows.length) {
        empty.hidden = false;
        empty.textContent = legacy ? '历史记录没有分模型用量；新请求将开始记录。' : '模型返回用量后，将在这里显示。';
        for (const element of [totals, list, coverage, footnote, deepSeekNote, currency]) element.hidden = true;
        return;
      }
      empty.hidden = true;
      deepSeekNote.hidden = !rows.some(row => row.family === 'deepseek' && row.rates);
      for (const element of [totals, list, footnote]) element.hidden = false;
      const number = new Intl.NumberFormat(locale);
      const formatMoney = new Intl.NumberFormat(locale, { style: 'currency', currency: 'CNY', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: 4 });
      const rateOptions = { style: 'currency', minimumFractionDigits: 2, maximumFractionDigits: 5 };
      const cnyRate = new Intl.NumberFormat(locale, { ...rateOptions, currency: 'CNY', currencyDisplay: 'narrowSymbol' });
      const usdRate = new Intl.NumberFormat(locale, { ...rateOptions, currency: 'USD', currencyDisplay: 'code' });
      const money = value => value > 0 && value < .0001 ? '< ' + formatMoney.format(.0001) : formatMoney.format(value);
      const quote = cost => {
        if (!cost) return '—';
        const low = money(cost.min), high = money(cost.max);
        return low === high ? low : `${low}–${high}`;
      };
      const count = value => value == null ? '—' : number.format(value);
      const reportedRows = rows.filter(row => row.reportedTotalCalls === row.calls && row.tokens.total != null);
      const prices = rows.filter(row => row.cost);
      const skipped = rows.reduce((sum, row) => sum + row.calls - row.priced, 0);
      const reportedTotal = reportedRows.reduce((sum, row) => sum + row.tokens.total, 0);
      const amount = reportedRows.length && Number.isSafeInteger(reportedTotal) && reportedTotal >= 0 ? count(reportedTotal) : null;
      knownTokens.hidden = amount == null;
      put(knownTokens, amount == null ? '' : tr('已回报 {0} Token', amount));
      const combined = prices.length ? prices.reduce((total, row) => ({ min: total.min + row.cost.min, max: total.max + row.cost.max }), { min: 0, max: 0 }) : null;
      put(knownCost, combined ? `≈ ${quote(combined)}` : tr('暂无估价'));
      coverage.hidden = !skipped;
      put(coverage, skipped ? tr('另有 {0} 次请求未计价。', count(skipped)) : '');
      totals.title = tr('已回报的 Token 总数与已计价部分的估算');

      const exchange = usage.exchange;
      const convert = Boolean(exchange && rows.some(row => row.rates?.currency === 'USD'));
      currency.hidden = !convert;
      if (convert) {
        const fx = new Intl.NumberFormat(locale, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
        put(exchangeValue, `${exchange.date} · USD 1 = CNY ${fx.format(exchange.usdToCny)}`);
        if (exchangeLink?.getAttribute('href') !== exchange.source) {
          exchangeLink?.remove();
          exchangeLink = external('', exchange.source);
          currency.append(exchangeLink);
        }
        put(exchangeLink, tr('汇率来源'));
      }
      for (const [index, data] of rows.entries()) {
        const row = models.get(data.key) || modelNode();
        models.set(data.key, row);
        if (list.children[index] !== row.root) list.insertBefore(row.root, list.children[index] || null);
        put(row.model, data.model); row.model.title = data.model;
        const origin = { openai: 'OpenAI', anthropic: 'Anthropic', deepseek: 'DeepSeek', local: tr('本地模型') }[data.family] || data.origin || tr('非官方接口');
        const hasReportedTotal = data.reportedTotalCalls === data.calls && data.tokens.total != null;
        put(row.meta, hasReportedTotal ? `${origin} · ${count(data.tokens.total)} Token` : origin); row.meta.title = row.meta.textContent;
        put(row.cost, data.cost ? `≈ ${quote(data.cost)}` : tr('暂无估价'));
        row.cost.classList.toggle('unpriced', !data.cost);
        row.cost.title = data.cost ? tr('按官方单价估算') : tr('暂无估价');
        row.fields.replaceChildren();
        for (const field of usageFields) if (data.tokens[field] != null) pair(row.fields, tr(labels[field]), count(data.tokens[field]));
        const notes = [];
        if (data.missing) notes.push(tr('{0} 次请求没有回报用量。', count(data.missing)));
        if (data.partial) notes.push(tr('{0} 次请求用量不完整。', count(data.partial)));
        if (data.fallback) notes.push(tr('{0} 次请求未回报模型 ID，按请求模型归类。', count(data.fallback)));
        if (!data.rates) notes.push(tr(data.family === 'unlisted' ? '非官方接口，无法核对价格。' : data.family === 'local' ? '本地模型没有 API 单价。' : '此模型的官方单价未收录。'));
        else if (data.priced < data.calls) notes.push(tr('仅对可核对的用量估价。'));
        put(row.notes, notes.join(' ')); row.notes.hidden = !notes.length;
        const rateKey = JSON.stringify([data.rates, exchange, locale]);
        if (row.rateKey === rateKey) continue;
        row.rateKey = rateKey;
        row.rates.replaceChildren();
        if (!data.rates) continue;
        const rate = data.rates;
        row.rates.append(node('strong', '', tr('官方单价 · 每百万 Token')));
        for (const band of rate.bands) {
          if (rate.bands.length > 1) {
            const threshold = rate.threshold && count(rate.threshold);
            row.rates.append(node('p', 'summary-empty', tr(bands[band.id]) + (threshold ? ` · ${band.id === 'long' ? '>' : '≤'} ${threshold}` : '')));
          }
          const metrics = node('dl', 'summary-model-metrics');
          const fx = rate.currency === 'USD' ? exchange?.usdToCny : 1;
          for (const field of rateFields) {
            const unitPrice = band[field];
            if (unitPrice == null) continue;
            const original = rate.currency === 'USD' ? usdRate.format(unitPrice) : undefined;
            const amount = fx == null ? original : cnyRate.format(unitPrice * fx);
            pair(metrics, tr(field === 'input' ? '未缓存输入' : labels[field]), amount, fx == null ? undefined : original);
          }
          row.rates.append(metrics);
        }
        row.rates.append(external(tr('官方价格'), rate.source), node('small', '', rate.checkedOn));
      }
      for (const [key, row] of models) if (!rows.some(data => data.key === key)) { row.root.remove(); models.delete(key); }
      icons();
    };
  }

  window.sessionSummary = { create(host) {
    const scroller = host.querySelector('.summary-scroll');
    const tasks = host.querySelector('#summaryAgents');
    const panel = window.taskPanel.mount(tasks);
    const activityOption = dynamic(host.querySelector('#summaryView option[value="summaryAgents"]'));
    const localizeActivity = locale => {
      const language = locale.split('-')[0];
      put(activityOption, activityLabels[language] || activityLabels.en);
      const empty = tasks.querySelector(':scope > .summary-empty');
      if (empty) put(empty, activityEmptyLabels[language] || activityEmptyLabels.en);
    };
    const agents = createAgents(tasks);
    const thread = createAgentThread(host);
    localizeActivity(window.i18n.language);
    const spend = createSpend(host.querySelector('#summarySpend'));
    let sessionId, language;
    return { tasks: panel, thread, render(session, { activity = true } = {}) {
      const locale = window.i18n.language;
      if (language !== locale) localizeActivity(locale);
      const switched = sessionId !== session?.id;
      if (switched) { sessionId = session?.id; scroller.scrollTop = 0; }
      if (activity || switched || language !== locale) agents(session, switched, locale);
      thread.render(session);
      panel.render(session);
      spend(session, locale, switched);
      language = locale;
    } };
  } };
})();
