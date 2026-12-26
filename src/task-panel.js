'use strict';
(() => {
  const labels = {
    running: ['执行中', 'Running'], waiting: ['等待确认', 'Waiting for input'],
    stopped: ['已中断', 'Interrupted'], failed: ['执行失败', 'Failed'],
    review: ['待核对', 'Needs review'], ended: ['已结束', 'Finished'],
    stale: ['改动后未复查', 'Changed since check'], denied: ['未获批准', 'Denied'],
    unknown: ['无退出码', 'No exit code'], passed: ['退出码 0', 'Exit code 0'],
  };
  const en = () => !window.i18n.language.startsWith('zh');
  const t = (zh, english) => en() ? english : zh;
  const label = key => t(...labels[key]);
  const node = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const line = text => String(text || '').replace(/\s+/g, ' ').trim();
  function action(glyph, name, handler) {
    const el = button(glyph, name, handler);
    el.className = 'task-action';
    el.append(document.createTextNode(name));
    return el;
  }
  function requestFor(session, reply) {
    const messages = session.messages;
    return reply.replyTo ? messages.find(item => item.role === 'user' && item.id === reply.replyTo)
      : messages.slice(0, messages.indexOf(reply)).findLast(item => item.role === 'user');
  }
  const receipts = new WeakMap();
  function receipt(reply) {
    let result = receipts.get(reply);
    if (!result || result.inProgress !== reply.inProgress || result.status !== reply.status) {
      result = { inProgress: reply.inProgress, status: reply.status, value: window.taskReview.summarize(reply, responseState.records(reply)) };
      receipts.set(reply, result);
    }
    return result.value;
  }
  function inspectable(reply) {
    return reply.role === 'assistant' && reply.id && !reply.scheduleTaskId &&
      (reply.inProgress || reply.error || reply.status || reply.changes?.length || reply.plan?.length || reply.steering?.length ||
        reply.timeline?.some(item => ['batch', 'subagent', 'request'].includes(item.kind)) || reply.activities?.length);
  }
  const diagnosticText = result => t('已诊断 ' + result.inspected + ' 个文件，发现 ' + result.issues + ' 条提示',
    result.inspected + ' files inspected · ' + result.issues + ' diagnostics');
  function summaryText(goal, result, steering) {
    return [goal, ...(steering || []), label(result.state),
      ...result.plan.map(step => (step.status === 'completed' ? '[x] ' : '[ ] ') + line(step.text)),
      ...(result.inspected ? [diagnosticText(result)] : []),
      ...result.checks.map(check => check.label + ' · ' + label(check.state)),
      ...(result.checks.length ? [] : [t('未识别到检查命令', 'No recognized check command')]),
      ...result.files, t('工具失败次数 ', 'Failed calls ') + result.failed,
    ].join('\n');
  }
  function resume(session, reply) {
    if (active() !== session || runs.has(session.id) || window.latestTurn.pair(session.messages)?.replyId !== reply.id || session.pendingUndo) return;
    window.workspacePanel.expandWorkspace(false);
    const input = $('#prompt');
    if (input.value.trim() || session.attachments?.length) {
      notice(t('请先处理输入框中的草稿或附件', 'Finish the existing draft or attachments first'));
    } else {
      input.value = t('请继续上一轮任务，保留原来的要求和限制。先检查实际状态和已完成的操作，只处理剩余事项。不要重复已完成或被拒绝的操作，结果不明的外部操作先向我确认。最后说明验证结果和仍有的限制。',
        'Continue the previous task under its original constraints. Check the current state and previous results first. Only address outstanding work. Do not repeat completed or denied actions. Ask before retrying external actions with uncertain outcomes. Report checks and remaining limits.');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    input.focus();
  }
  function instructionBox() {
    const box = node('div', 'task-steer');
    const input = node('textarea', '');
    input.maxLength = 2000; input.rows = 2;
    const hint = node('p', 'task-caption');
    const send = action('arrow-up', '', submit);
    const drafts = new WeakMap(), pending = new WeakSet();
    let target;
    input.oninput = () => { if (target) drafts.set(target, input.value); };
    box.append(input, hint, send);
    async function submit() {
      const reply = target, session = active(), current = runs.get(session?.id);
      if (!reply || !current || current.messageId !== reply.id || pending.has(reply) || !input.value.trim()) return;
      const text = input.value;
      pending.add(reply);
      sync(reply);
      let accepted = false;
      try { accepted = await api.steerAgent(session.id, current.runId, text); }
      catch (error) { showError(error); }
      finally {
        pending.delete(reply);
        if (accepted) drafts.delete(reply);
        if (target === reply) {
          if (accepted) input.value = '';
          sync(reply);
        }
        if (active() === session) notice(accepted ? t('补充指令已加入当前任务', 'Instruction added to this task') :
          t('本轮未接收，已保留文字', 'Not received. Text retained.'));
      }
    }
    function sync(reply) {
      if (target !== reply) {
        target = reply;
        input.value = drafts.get(reply) || '';
      }
      const canSend = Boolean(reply?.inProgress && reply.round && (!reply.maxRounds || reply.round < reply.maxRounds));
      const waiting = pending.has(reply);
      box.hidden = !canSend && !drafts.get(reply);
      input.disabled = waiting;
      input.placeholder = t('补充要求，例如只修改导出模块', 'Add a correction for this task');
      input.setAttribute('aria-label', t('补充指令', 'Task instructions'));
      hint.textContent = waiting ? t('等待当前任务接收…', 'Waiting for this task…') : canSend ?
        t('下一轮生效，已开始的操作会继续', 'Applies next round. Started operations continue.') :
        t('已停止接收，可复制文字到输入框', 'No more rounds. Copy this text to the composer.');
      send.hidden = !canSend;
      send.disabled = waiting;
      send.lastChild.textContent = send.title = t('补充指令', 'Send instruction');
      send.setAttribute('aria-label', send.title);
    }
    return { box, sync };
  }
  function mount(host) {
    const root = node('section', 'task-panel');
    root.id = 'taskPanel';
    root.translate = false;
    const nav = node('div', 'task-nav'), counter = node('strong', ''), body = node('div', 'task-body');
    const older = button('chevron-left', '', () => move(1));
    const newer = button('chevron-right', '', () => move(-1));
    nav.append(counter, older, newer);
    const steering = instructionBox();
    root.append(nav, body, steering.box);
    host.prepend(root);
    let owner, selection, turns = [], key, follow = true, view, viewedReply;
    function move(offset) {
      const at = turns.findIndex(item => item.id === selection);
      const next = turns[at + offset];
      if (next) show(next.id);
    }
    function show(id) {
      const session = active();
      owner = session?.id;
      selection = id;
      follow = false;
      render(session);
      $('#chatSummary .summary-scroll').scrollTop = 0;
    }
    function render(session) {
      if (owner !== session?.id) { owner = session?.id; follow = true; key = null; }
      turns = (session?.messages || []).filter(inspectable).reverse();
      root.hidden = !turns.length;
      const empty = host.querySelector(':scope > .summary-empty');
      if (empty) empty.hidden = Boolean(turns.length || host.querySelector('.summary-agent-row'));
      if (!turns.length) { steering.sync(null); selection = null; key = null; body.replaceChildren(); return; }
      const reply = (!follow && turns.find(item => item.id === selection)) || turns[0];
      steering.sync(reply);
      selection = reply.id;
      follow = reply === turns[0];
      const at = turns.indexOf(reply);
      const user = requestFor(session, reply);
      const goal = line(user?.content) || t('本轮任务', 'Task');
      const current = window.latestTurn.pair(session.messages)?.replyId === reply.id && !runs.has(session.id) && !session.pendingUndo;
      const result = receipt(reply);
      if (viewedReply !== reply) { viewedReply = reply; view = null; }
      const hasAgents = Boolean(host.querySelector('.summary-agent-row'));
      const nextKey = JSON.stringify([owner, selection, goal, current, hasAgents, result, turns.length, at, reply.round, reply.elapsed, reply.status, reply.steering, reply.changes?.length, window.i18n.language]);
      if (key === nextKey) return;
      key = nextKey;
      const focused = body.contains(document.activeElement) && document.activeElement.dataset.action;
      counter.textContent = goal;
      counter.title = goal;
      older.hidden = newer.hidden = turns.length < 2;
      for (const [el, name, disabled] of [[older, t('上一项', 'Older task'), at === turns.length - 1], [newer, t('下一项', 'Newer task'), at === 0]]) {
        el.title = name; el.setAttribute('aria-label', name); el.disabled = disabled;
      }
      body.replaceChildren();
      const meta = node('div', 'task-meta');
      const status = node('span', 'task-status', label(result.state));
      status.dataset.state = result.state; status.setAttribute('role', 'status');
      meta.append(status);
      if (reply.round) meta.append(node('span', '', reply.round + (reply.maxRounds ? ' / ' + reply.maxRounds : '') + t(' 轮', ' rounds')));
      if (result.tools) meta.append(node('span', '', result.tools + t(' 次调用', ' calls')));
      if (reply.elapsed != null) meta.append(node('span', '', (reply.elapsed / 1000).toFixed(1) + ' s'));
      body.append(meta);
      if (reply.status || reply.error) body.append(node('p', 'task-warning', line(reply.status || reply.content).slice(0, 260)));
      if (result.failed) body.append(node('p', 'task-warning', t('失败记录 ', 'Failed calls ') + result.failed + t(' 次，含重试前的失败', ' including earlier attempts')));

      const tabs = node('div', 'task-views'), pages = new Map();
      tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', t('任务视图', 'Task views'));
      body.append(tabs);
      const choose = id => {
        for (const [name, { control, pane }] of pages) {
          pane.hidden = name !== id;
          control.setAttribute('aria-pressed', String(name === id));
        }
      };
      function page(id, text, count) {
        const control = node('button', 'task-view', text);
        control.type = 'button'; control.dataset.action = id;
        if (count) control.append(node('small', '', count));
        const pane = node('div', 'task-section');
        pane.id = 'task-section-' + id;
        control.setAttribute('aria-controls', pane.id);
        control.onclick = () => { view = id; choose(id); };
        tabs.append(control); body.append(pane);
        pages.set(id, { control, pane });
        return pane;
      }
      if (result.files.length) {
        const files = page('changes', t('更改', 'Changes'), result.files.length);
        const items = summarizeFileChanges(reply).files;
        for (const [path, change] of items) {
          const entry = node('details', 'task-file'), head = node('summary', '');
          head.innerHTML = icon('chevron-right') + icon('file');
          const name = node('span', 'task-path', path); name.title = path;
          head.append(name);
          if (change.additions) head.append(node('span', 'task-added', '+' + change.additions));
          if (change.deletions) head.append(node('span', 'task-removed', '−' + change.deletions));
          const preview = node('div', 'task-preview');
          const paint = () => {
            if (!entry.open || preview.childNodes.length) return;
            preview.innerHTML = renderFileChangePreview(change);
            if (!preview.childNodes.length) preview.textContent = t('没有可预览的文本差异', 'No text diff available');
          };
          entry.append(head, preview); entry.ontoggle = paint;
          entry.open = items.size === 1; paint(); files.append(entry);
        }
        const diff = action('file-diff', t('查看全部更改', 'View all changes'), () => openReplyChanges(reply, session));
        diff.dataset.action = 'diff'; files.append(diff);
      }
      const progress = page('progress', t('过程', 'Activity'), result.plan.length ? (result.plan.length - result.open) + '/' + result.plan.length : '');
      for (const step of result.plan) {
        const row = node('div', 'task-step');
        const done = step.status === 'completed';
        const working = step.status === 'in_progress' && reply.inProgress;
        row.dataset.step = done ? 'done' : working ? 'working' : 'pending';
        row.innerHTML = icon(done ? 'check' : working ? 'circle-dot' : 'circle');
        row.append(node('span', '', step.text)); progress.append(row);
      }
      for (const text of reply.steering || []) progress.append(node('p', 'task-direction', text));
      if (result.reviewed) progress.append(node('p', 'task-caption', t('已触发收尾核对', 'Final review requested')));
      if (!progress.childNodes.length && !hasAgents) progress.append(node('p', 'task-caption', reply.inProgress ? t('等待执行计划', 'Waiting for a plan') : t('本轮没有分步计划', 'No plan for this turn')));
      if (result.checks.length || result.inspected || result.files.length) {
        const checks = page('checks', t('检查', 'Checks'), result.checks.length);
        for (const check of result.checks) {
          const row = node('div', 'task-check');
          row.dataset.state = check.state;
          row.append(node('code', '', check.label), node('span', '', label(check.state)));
          checks.append(row);
        }
        if (result.inspected) checks.append(node('p', result.issues ? 'task-warning' : 'task-caption', diagnosticText(result)));
        if (!result.checks.length) checks.append(node('p', 'task-caption', t('未识别到检查命令', 'No recognized check command')));
      }
      const issue = result.issues || result.checks.some(item => !['running','passed'].includes(item.state));
      choose(pages.has(view) ? view : reply.inProgress ? 'progress' : issue ? 'checks' : result.files.length ? 'changes' : result.checks.length ? 'checks' : 'progress');
      tabs.hidden = pages.size === 1;
      const actions = node('div', 'task-actions');
      if (current) {
        const draft = button('corner-down-right', t('起草续做请求', 'Draft follow-up'), () => resume(session, reply));
        draft.dataset.action = 'draft'; actions.append(draft);
      }
      const copy = button('copy', t('复制交接摘要', 'Copy handoff'), async () => {
        try { await api.copyText(summaryText(goal, result, reply.steering)); notice(t('已复制任务摘要', 'Task summary copied')); }
        catch (error) { showError(error); }
      });
      copy.dataset.action = 'copy'; actions.append(copy);
      meta.append(actions);
      if (focused) body.querySelector('[data-action="' + focused + '"]')?.focus({ preventScroll: true });
      icons();
    }
    return { render, show };
  }
  window.taskPanel = { mount, inspectable, receipt, label, invalidate: message => receipts.delete(message) };
})();
