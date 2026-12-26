const composerPlanExpanded = new WeakMap();
function scheduledResultPresentation(message) {
  const content = String(message.content ?? '');
  let title = String(message.scheduleTitle || '').trim(), body = content;
  // New results store only the Markdown body. A legacy wrapper was written
  // with the clock marker and a blank line separating the title and body.
  if (message.scheduleContentFormat !== 'markdown') {
    const normalized = content.replace(/\r\n/g, '\n');
    const prefix = /^⏰[ \t]*定时任务[：:][ \t]*/.exec(normalized);
    if (prefix) {
      const payload = normalized.slice(prefix[0].length);
      if (title) {
        const expected = title.replace(/\r\n/g, '\n');
        if (payload === expected) body = '';
        else if (payload.startsWith(expected + '\n')) body = payload.slice(expected.length).replace(/^\n(?:[ \t]*\n)?/, '');
      } else {
        const split = /\n[ \t]*\n/.exec(payload) || /\n/.exec(payload);
        title = (split ? payload.slice(0, split.index) : payload).trim();
        body = split ? payload.slice(split.index + split[0].length) : '';
      }
    }
  }
  let status = message.scheduleStatus === 'canceled' ? 'cancelled' : message.scheduleStatus;
  if (!['complete', 'failed', 'cancelled'].includes(status)) {
    const text = body.trimStart();
    status = message.error || /^执行失败[：:]/.test(text) ? 'failed'
      : /^本次定时任务已取消/.test(text) ? 'cancelled' : status ? 'record' : 'complete';
  }
  const date = value => {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const parsed = new Date(value);
    return Number.isFinite(parsed.getTime()) ? parsed : null;
  };
  const started = date(message.scheduleStartedAt), finished = date(message.scheduleFinishedAt);
  return { title: title || '定时任务', body, status, started, finished, time: finished || date(message.time) || started };
}
function renderScheduledResult(message) {
  const value = scheduledResultPresentation(message);
  const states = { complete: ['check', '已完成'], failed: ['circle-alert', '执行失败'], cancelled: ['circle-minus', '已取消'], record: ['history', '执行记录'] };
  const [symbol, label] = states[value.status];
  const locale = window.i18n?.language || 'zh-CN';
  const timestamp = time => time ? `<time datetime="${time.toISOString()}" title="${escape(time.toLocaleString(locale, { hour12: false }))}">${escape(time.toLocaleString(locale, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))}</time>` : '';
  const elapsed = value.started && value.finished ? value.finished - value.started : -1;
  const timing = elapsed >= 0 ? `<span>${timestamp(value.started)} – ${timestamp(value.finished)} · ${escape(duration(elapsed))}</span>` : timestamp(value.time);
  return `<section class="schedule-result is-${value.status}" aria-label="定时任务结果"><div class="schedule-result-heading"><span class="schedule-result-icon" aria-hidden="true">${icon('clock-3')}</span><div class="schedule-result-heading-text"><div class="schedule-result-eyebrow"><span>定时任务</span><span class="schedule-result-status">${icon(symbol)}${label}</span></div><h3 class="schedule-result-title">${escape(value.title)}</h3></div></div>${value.body ? `<div class="schedule-result-body message-text markdown-body">${messageMarkdown.render(value.body)}</div>` : ''}<div class="schedule-result-footer">${timing}<button type="button" class="schedule-result-copy" data-copy-schedule="${escape(message.id)}" aria-label="复制任务结果">${icon('copy')}<span>复制结果</span></button></div></section>`;
}
function initializeComposerPlan() {
  $('.composer').insertAdjacentHTML('beforebegin', `<details id="composerPlan" class="composer-plan" hidden><summary>${icon('list-checks')}<span class="composer-plan-title">执行计划</span><span class="composer-plan-count" translate="no" aria-live="polite"></span>${icon('chevron-down')}</summary><div class="composer-plan-steps"></div></details>`);
  const host = $('#composerPlan');
  host.addEventListener('toggle', () => {
    if (host._message) composerPlanExpanded.set(host._message, host.open);
    window.conversationHistory?.refresh();
  });
}
function isActiveResponse(message) {
  return message.id != null && run?.messageId === message.id && message.inProgress !== false;
}
function renderComposerPlan(session) {
  const host = $('#composerPlan');
  if (!host) return null;
  // The latest conversation turn owns the plan. A scheduled result may arrive
  // while that turn is running, but it doesn't start a new conversation turn.
  const message = session.messages?.findLast(item => !item.scheduleTaskId);
  const steps = message?.plan ?? (message?.timeline || message?.blocks)?.findLast(block => block.kind === 'plan')?.steps;
  if (message?.role !== 'assistant' || !steps?.length) {
    host.hidden = true; host._message = null; host._markup = '';
    host.querySelector('.composer-plan-steps').replaceChildren();
    return null;
  }
  const changed = host._message !== message;
  host._message = message; host.hidden = !isActiveResponse(message);
  const title = host.querySelector('.composer-plan-title');
  const busy = isActiveResponse(message);
  if (title) title.textContent = busy ? '执行计划' : '上次消息的计划';
  if (changed) host.open = composerPlanExpanded.get(message) ?? false;
  host.classList.toggle('is-running', busy);
  const count = `${steps.filter(step => step.status === 'completed').length} / ${steps.length}`;
  const counter = host.querySelector('.composer-plan-count');
  if (counter.textContent !== count) counter.textContent = count;
  const markup = renderTaskState({ plan: steps }, 'steps');
  if (host._markup !== markup) {
    const body = host.querySelector('.composer-plan-steps'), scroll = changed ? 0 : body.scrollTop;
    // Patch step by step so an in-progress step's spinner never restarts.
    patchList(body, markup); body.scrollTop = scroll; host._markup = markup;
  }
  return message;
}
function toolPresentation(name, args = {}) {
  if (name === 'artifacts') return { glyph: args.action === 'chart' ? 'chart-no-axes-combined' : 'file-output', label: args.action === 'chart' ? '绘制图表' : ['report', 'office'].includes(args.action) ? '导出文档' : '检查文档工具', detail: args.output || args.source || '' };
  if (name === 'selenodesigner') return { glyph: args.action === 'reference' ? 'globe' : 'plug', label: args.action === 'reference' ? '读取设计参考' : 'Selenodesigner', detail: args.url || [args.category, args.source].filter(Boolean).join(' · ') };
  if (name === 'desk') return { glyph: args.action === 'apps' || args.action === 'focus' ? 'panel-right' : ['type', 'key'].includes(args.action) ? 'type' : 'mouse-pointer-2', label: args.action === 'launch' ? '启动应用' : args.action === 'apps' ? '查看窗口' : '操作桌面', detail: [args.action, args.text && String(args.text).slice(0, 40)].filter(Boolean).join(' ') };
  if (name === 'browser') return { glyph: ['click', 'press', 'mouse'].includes(args.action) ? 'mouse-pointer-2' : ['fill', 'type', 'select', 'check', 'uncheck'].includes(args.action) ? 'text-cursor-input' : 'globe', label: '操作浏览器', detail: args.url || args.path || [args.action, args.text && String(args.text).slice(0, 40)].filter(Boolean).join(' ') };
  const files = { read: ['file-text', '读取文件'], list: ['folder-search', '浏览目录'], write: ['file-plus-2', '写入文件'], edit: ['file-pen-line', '编辑文件'], delete: ['trash-2', '删除文件'], mkdir: ['folder-plus', '创建目录'] };
  const tools = { terminal: ['terminal', '运行命令'], web: [args.action === 'search' ? 'search' : 'globe', args.action === 'search' ? '搜索网页' : '读取网页'], computer: args.action === 'draw' ? ['pencil', 'MonthShare Draw'] : ['monitor', '操作电脑'], skills: ['book-open', '读取 Skills'], memory: ['notebook-pen', '更新记忆'], plan: ['list-checks', '更新计划'], ask_user: ['list-filter', '请求选择'], mcp: ['plug', '调用 MCP'], delegate: ['git-branch', '分配子任务'] };
  const [glyph, label] = (name === 'files' ? files[args.action] : tools[name]) || ['wrench', name || '工具调用'];
  const detail = args.path || args.command || args.query || args.url || args.tool || (name === 'computer' ? args.action : '') || '';
  return { glyph, label, detail: String(detail).slice(0, 10000) };
}
function findPendingRequest(blocks) {
  for (const block of blocks || []) {
    if (block.kind === 'request' && block.state === 'running') return block;
    const nested = block.child && findPendingRequest(block.child.timeline || block.child.blocks);
    if (nested) return nested;
  }
  return null;
}
function renderAgentRequestCard(request) {
  const id = request.requestId || request.id, question = request.type === 'question' || request.requestType === 'question';
  const tool = question ? null : toolPresentation(request.tool, request.arguments || {});
  const title = question ? '需要你的回答' : '需要确认的操作';
  const agent = request.agentId && window.agentRoster.collect(active()?.messages).get(request.agentId);
  const sender = agent
    ? '<small class="request-sender" translate="no">' + window.agentPortraits.icons[agent.slot] +
      escape(window.agentPortraits.name(agent.block, agent.slot, responseLocale('子代理'))) + '</small>'
    : request.agentLabel ? '<small>' + escape(request.agentLabel) + '</small>' : '';
  const detail = !question && tool?.detail ? '<span class="agent-request-detail" translate="no">' + escape(String(tool.detail).slice(0, 180)) + '</span>' : '';
  const args = !question && request.arguments ? '<details class="agent-request-details"><summary>查看完整命令</summary><pre>' + escape(JSON.stringify(request.arguments, null, 2)) + '</pre></details>' : '';
  const preview = !question && request.preview?.diff ? '<details class="agent-request-details"><summary>查看变更预览 · ' + escape(request.preview.path || '') + '</summary><pre class="agent-diff-preview">' + request.preview.diff.split('\n').map(line => '<span class="' + (line.startsWith('+') ? 'diff-added' : line.startsWith('-') ? 'diff-removed' : line.startsWith('@@') ? 'diff-location' : '') + '">' + (escape(line) || ' ') + '</span>').join('\n') + '</pre></details>' : '';
  const assessment = request.assessment ? '<p class="agent-request-assessment">' + escape(request.assessment) + '</p>' : '';
  const pages = question ? window.questionPages.pages(request) : [];
  const pageMarkup = pages.map((page, i) => {
    const options = page.options || [];
    const choices = options.map((option, j) => `<label><input data-agent-choice type="${page.multiple ? 'checkbox' : 'radio'}" name="agent-choice-${escape(id)}-${i}" value="${j}"><span>${escape(option)}</span></label>`).join('');
    return `<div data-question-page="${i}"${i ? ' hidden' : ''}><p class="agent-request-question">${escape(page.question || page.text || '')}</p>${choices ? `<fieldset class="answer-options"><legend>${page.multiple ? '可多选' : '请选择一项'}</legend>${choices}</fieldset>` : ''}<textarea class="agent-request-answer" maxlength="8000" aria-label="补充回答" placeholder="${choices ? '其他想法或补充内容（可选）…' : '填写回答…'}" rows="2"></textarea></div>`;
  }).join('');
  const pager = pages.length > 1 ? `<span class="question-page-count" aria-live="polite" translate="no">1 / ${pages.length}</span><button type="button" class="command" data-agent-action="back" hidden>上一步</button><button type="button" class="command" data-agent-action="next" disabled>下一步</button>` : '';
  const timer = question && request.expiresAt ? `<time class="question-countdown" data-expires-at="${Number(request.expiresAt)}" title="剩余回答时间" translate="no">${questionCountdown(request.expiresAt)}</time>` : '';
  const submitLabel = question ? '提交回答' : '允许这次';
  const submitDisabled = (question ? ' disabled' : '') + (pages.length > 1 ? ' hidden' : '');
  const automatic = !question ? '<button class="command" type="button" data-agent-action="automatic">' + icon('shield-off') + '<span>全自动执行</span></button>' : '';
  return '<section class="response-block agent-request-card" data-block-id="active-request" data-request-id="' + escape(id) + '" data-request-type="' + (question ? 'question' : 'approval') + '" role="group" aria-label="' + title + '"><div class="agent-request-heading">' + icon(question ? 'message-circle-question' : 'shield-check') + '<strong>' + title + '</strong>' + sender + timer + '</div><div class="agent-request-body">' + (question ? pageMarkup : '<div class="agent-request-operation">' + icon(tool?.glyph || 'shield-check') + '<strong>' + escape(tool?.label || request.tool || '操作') + '</strong>' + detail + '</div>') + assessment + preview + args + '</div><div class="agent-request-actions">' + automatic + pager + '<button class="command" type="button" data-agent-action="cancel">' + icon('x') + (question ? '取消' : '拒绝') + '</button><button class="command primary" type="button" data-agent-action="submit"' + submitDisabled + '>' + icon(question ? 'send' : 'check') + submitLabel + '</button></div></section>';
}
function questionCountdown(deadline, now = Date.now()) {
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
const questionDrafts = new WeakMap();
function readPageInputs(node, page) {
  const selected = [...node.querySelectorAll('[data-agent-choice]')].filter(input => input.checked).map(input => page.options[Number(input.value)]);
  return { selected, text: node.querySelector('textarea').value };
}
function refreshQuestionPage(card) {
  const request = card._questionRequest;
  if (!request || card.dataset.sending === 'true') return;
  const model = window.questionPages, pages = model.pages(request), index = Number(card.dataset.page || 0);
  const nodes = [...card.querySelectorAll('[data-question-page]')];
  const node = nodes[index], page = pages[index];
  const inputs = [...node.querySelectorAll('[data-agent-choice]')];
  const checked = () => inputs.filter(input => input.checked).map(input => page.options[Number(input.value)]);
  // Removing a parent also clears checked descendants before they are submitted.
  let changed;
  do {
    changed = false;
    for (const input of inputs) {
      const visible = model.visibleOption(page, page.options[Number(input.value)], checked());
      if (!visible && input.checked) { input.checked = false; changed = true; }
      input.disabled = !visible; input.closest('label').hidden = !visible;
    }
  } while (changed);
  const answers = nodes.map((part, i) => readPageInputs(part, pages[i]));
  questionDrafts.set(request, { index, answers });
  nodes.forEach((part, i) => { part.hidden = i !== index; });
  const submit = card.querySelector('[data-agent-action=submit]');
  submit.hidden = index < pages.length - 1; submit.disabled = !answers.every(model.hasAnswer);
  if (pages.length > 1) {
    const next = card.querySelector('[data-agent-action=next]');
    next.hidden = !submit.hidden; next.disabled = !model.hasAnswer(answers[index]);
    card.querySelector('[data-agent-action=back]').hidden = index === 0;
    card.querySelector('.question-page-count').textContent = `${index + 1} / ${pages.length}`;
  }
}
function attachQuestionPage(card, request) {
  card._questionRequest = request;
  const draft = questionDrafts.get(request);
  if (draft) {
    card.dataset.page = draft.index;
    [...card.querySelectorAll('[data-question-page]')].forEach((node, i) => {
      const page = window.questionPages.pages(request)[i];
      node.querySelector('textarea').value = draft.answers[i].text;
      for (const input of node.querySelectorAll('[data-agent-choice]')) input.checked = draft.answers[i].selected.includes(page.options[Number(input.value)]);
    });
  }
  refreshQuestionPage(card);
}
let promptSizeObserver;
function syncTaskPrompt(request, messageId) {
  const layer = document.querySelector('#taskPromptLayer');
  if (!layer) return;
  const id = request?.requestId || request?.id;
  const question = id && (request.type === 'question' || request.requestType === 'question');
  const key = JSON.stringify([messageId || '', String(id)]);
  const current = document.querySelector('#messages .agent-request-card[data-request-type=question]');
  if (current && (!question || current.dataset.requestKey !== key)) current.remove();
  if (!id || question) {
    if (!layer.hidden) {
      layer.hidden = true; layer.replaceChildren(); promptSizeObserver?.disconnect(); promptSizeObserver = null;
    }
    layer.dataset.requestKey = '';
    layer.removeAttribute('data-message-id');
    if (!question || current?.dataset.requestKey === key) return;
    // Keep this form outside orderedBlocks so streaming, folding and docking
    // cannot replace its focused input, selection, page or scroll position.
    const output = document.querySelector('#messages > [data-message-id="' + CSS.escape(messageId) + '"] > .response-output');
    if (!output) return;
    output.insertAdjacentHTML('afterend', renderAgentRequestCard(request));
    const card = output.nextElementSibling;
    card.dataset.requestKey = key;
    attachQuestionPage(card, request);
    return;
  }
  if (layer.dataset.requestKey === key && layer.firstElementChild) return;
  layer.dataset.requestKey = key;
  layer.dataset.messageId = messageId || '';
  layer.innerHTML = renderAgentRequestCard(request);
  layer.hidden = false;
  if (!promptSizeObserver) {
    const pane = layer.parentElement, composer = pane.querySelector('.composer');
    const measure = () => {
      const space = composer.getBoundingClientRect().top - pane.getBoundingClientRect().top - 12;
      layer.style.setProperty('--prompt-space', Math.max(0, Math.floor(space)) + 'px');
    };
    promptSizeObserver = new ResizeObserver(measure);
    for (const box of [pane, composer, pane.querySelector('.conversation-stage'), pane.querySelector('.composer-wrap')]) promptSizeObserver.observe(box);
    measure();
  }
  icons();
}
function turnStatistics(records) {
  let count = 0, failed = 0;
  for (const item of records) {
    if (item.kind !== 'tool' && item.kind !== 'subagent') continue;
    count++;
    if (item.failed || item.state === 'failed' || item.approval === 'denied') failed++;
  }
  return [count > 1 ? responseLocale('{0} 个操作', count) : '', failed ? responseLocale('{0} 条失败', failed) : ''];
}
function turnTokenLabel(message) {
  const tokens = message.turnUsage?.total_tokens;
  return Number.isFinite(tokens) && tokens >= 0 ? `${tokens.toLocaleString()} tokens` : '';
}
const compactLine = value => String(value ?? '').replace(/\s+/g, ' ').trim();
const canAnimateResponse = () => !document.hidden && window.motionBudget?.animate !== false;
const responseLocale = (text, ...args) => window.i18n?.translate(text, ...args) || text.replace(/\{(\d+)\}/g, (_match, index) => args[index] ?? '');
const processSteps = {
  terminal: ['terminal', 'command', '正在运行', '已运行', '运行失败'],
  read: ['book-open', 'read', '正在读取', '已读取', '读取失败'],
  search: ['search', 'read', '正在搜索文件', '已搜索文件', '搜索失败'],
  list: ['folder-open', 'read', '正在读取目录', '已读取目录', '读取失败'],
  write: ['file-plus-2', 'write', '正在写入', '已写入', '写入失败'],
  edit: ['file-pen-line', 'edit', '正在编辑', '已编辑', '编辑失败'],
  mkdir: ['folder-plus', 'write', '正在创建目录', '已创建目录', '创建失败'],
  delete: ['trash-2', 'edit', '正在删除', '已删除', '删除失败'],
};
const processAction = block => responseState.processAction(block);
const isRunningStep = (block, busy) => busy && block.state === 'running' && block.approval !== 'pending' && block.approval !== 'denied';
function describeStep(block, action, busy) {
  const args = block.arguments || {};
  const [glyph, motion, running, done, failed] = processSteps[action];
  // A persisted running state is only live while its owning turn is active.
  const state = block.state === 'running' && !busy ? 'canceled' : block.state;
  const pending = state === 'running' && block.approval === 'pending';
  const denied = block.approval === 'denied';
  const active = isRunningStep(block, busy);
  const problem = Boolean(block.failed || state === 'failed' || denied);
  const label = denied ? '已拒绝' : state === 'canceled' ? '已停止' : pending ? '等待审批' : active ? running : problem ? failed : done;
  if (action === 'terminal') {
    const detail = String(args.command || '');
    return { glyph, motion, running: active, problem, label, detail, preview: compactLine(detail.slice(0, 320)) };
  }
  const path = String(args.path || args.output || '.');
  const range = action === 'read' && args.startLine ? ':' + args.startLine + (args.endLine && args.endLine !== args.startLine ? '–' + args.endLine : '') : '';
  const query = action === 'search' && args.query ? ' · ' + compactLine(String(args.query).slice(0, 160)) : '';
  return { glyph, motion, running: active, problem, label, detail: path + range + query, preview: compactLine((path.replace(/[/\\]+$/, '').split(/[/\\]/).at(-1) || path) + range + query).slice(0, 320) };
}
function toolDetail(block, step) {
  const command = block.name === 'terminal';
  const cap = (value, size) => { const text = String(value ?? '').trim(); return text.length > size ? text.slice(0, size) + '\n…' : text; };
  let output = '';
  if (block.result && (command || step.problem)) {
    try {
      const result = typeof block.result === 'string' ? JSON.parse(block.result) : block.result;
      output = [result.error || result.stderr, result.stdout || result.outputTail || result.output || (!result.error && result.message)].filter(Boolean).join('\n');
      if (!output && Number.isInteger(result.exitCode)) output = responseLocale('退出码：{0}', result.exitCode);
    } catch { output = command ? block.result : ''; }
  }
  return (command && block.arguments?.reason ? '<p class="process-tool-note">' + escape(cap(block.arguments.reason, 200)) + '</p>' : '') +
    (command ? '<div class="terminal-caption">' + '<span>' + escape(responseLocale('终端')) + '</span></div>' : '') +
    '<pre class="process-tool-input" translate="no">' + escape(cap(step.detail, 2000)) + '</pre>' +
    (output ? '<pre class="tool-result" translate="no">' + escape(cap(output, 900)) + '</pre>' : '');
}
// Animate a few freshly visible graphemes, then restore the plain text node.
// Each update reuses the same small animation budget, including long commands.
const responseGraphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const responseTails = new WeakMap();
const responseTextAnimationLimit = 40_000;
function settleResponseTail(tail) {
  const owner = tail._responseOwner;
  if (owner && responseTails.get(owner) === tail) responseTails.delete(owner);
  tail._responseOwner = null;
  const parent = tail.parentNode;
  if (!parent) return;
  tail.replaceWith(document.createTextNode(tail.textContent));
  parent.normalize();
}
// If motion is disabled before the next style pass, no CSS animation was
// started and there is no animationcancel event to remove these wrappers.
window.motionBudget?.onChange(tier => {
  if (tier !== 'lite') return;
  for (const tail of document.querySelectorAll('.response-output .response-stream-tail')) settleResponseTail(tail);
  for (const glyph of document.querySelectorAll('.response-output .process-icon-once')) glyph.classList.remove('process-icon-once');
});
function flashTail(element, newLength = Infinity) {
  if (!canAnimateResponse() || newLength <= 0 || !element) return;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node = walker.lastChild();
  while (node && newLength > 0) {
    const value = node.nodeValue;
    // Markdown adds layout newlines after its visible text nodes. Keep them
    // outside the budget, including when the provider only sent one letter.
    const end = value.trimEnd().length;
    if (end && !node.parentElement?.closest('button,.katex,.markdown-code-header')) {
      const suffix = value.slice(Math.max(0, end - 64), end);
      const segments = responseGraphemes ? [...responseGraphemes.segment(suffix)].map(item => item.segment) : Array.from(suffix);
      const first = Math.max(0, segments.length - (window.motionBudget?.tier === 'balanced' ? 5 : 8));
      const units = [];
      let length = 0;
      for (let index = segments.length - 1; index >= first && (!length || length + segments[index].length <= newLength); index--) {
        length += segments[index].length; units.unshift(segments[index]);
      }
      if (!length) return;
      const tail = document.createElement('span'); tail.className = 'stream-tail response-stream-tail'; tail.translate = false;
      units.forEach((unit, index) => {
        const glyph = document.createElement('span'); glyph.textContent = unit;
        glyph.style.setProperty('--stream-index', index); tail.append(glyph);
      });
      tail._responseOwner = element; responseTails.set(element, tail);
      const settle = () => settleResponseTail(tail);
      tail.lastElementChild.addEventListener('animationend', settle, { once: true });
      tail.lastElementChild.addEventListener('animationcancel', settle, { once: true });
      const range = document.createRange(); range.setStart(node, end - length); range.setEnd(node, end);
      range.deleteContents(); range.insertNode(tail);
      return;
    }
    if (end) newLength -= end;
    node = walker.previousNode();
  }
}
function setResponseText(el, value, animate, newLength) {
  if (el._text === value) return;
  const old = el._text || '';
  el._text = value; el.textContent = value;
  if (animate && value) flashTail(el, newLength ?? (value.startsWith(old) ? value.length - old.length : Infinity));
}
function patchMarkdownFence(current, next) {
  if (!current.matches('.markdown-code') || !next.matches('.markdown-code')) return false;
  if (current.querySelector('.markdown-code-lang').textContent !== next.querySelector('.markdown-code-lang').textContent) return false;
  // The code controls and scroll position belong to the live fence. The parser
  // supplies new lines and code even before the closing delimiter arrives.
  const count = current.querySelector('[data-code-lines]'), updatedCount = next.querySelector('[data-code-lines]');
  if (count.dataset.codeLines !== updatedCount.dataset.codeLines) count.dataset.codeLines = updatedCount.dataset.codeLines;
  if (count.textContent !== updatedCount.textContent) count.textContent = updatedCount.textContent;
  patchMarkdownChildren(current.querySelector('pre code'), next.querySelector('pre code'));
  return true;
}
function patchMarkdownChildren(current, next) {
  // Parse the full source: a late reference or delimiter can change earlier
  // markup. Reconcile that result in place so unchanged content keeps its DOM.
  let node = current.firstChild;
  for (let incoming = next.firstChild; incoming;) {
    const after = incoming.nextSibling, sibling = node?.nextSibling;
    if (!node) current.append(incoming);
    else if (!node.isEqualNode(incoming)) {
      if (node.nodeType === Node.TEXT_NODE && incoming.nodeType === Node.TEXT_NODE) {
        const text = incoming.data, length = node.length;
        if (length < responseTextAnimationLimit && text.startsWith(node.data)) node.appendData(text.slice(length));
        else node.data = text;
      } else if (node.nodeType === Node.ELEMENT_NODE && incoming.nodeType === Node.ELEMENT_NODE && node.tagName === incoming.tagName && node.namespaceURI === incoming.namespaceURI) {
        if (!window.messageArtifacts.same(node, incoming) && !patchMarkdownFence(node, incoming)) {
          const attrs = node.attributes, nextAttrs = incoming.attributes;
          if (attrs.length === nextAttrs.length && Array.prototype.every.call(attrs, attr => incoming.getAttributeNS(attr.namespaceURI, attr.localName) === attr.value)) patchMarkdownChildren(node, incoming);
          else node.replaceWith(incoming);
        }
      } else node.replaceWith(incoming);
    }
    node = sibling; incoming = after;
  }
  while (node) { const sibling = node.nextSibling; node.remove(); node = sibling; }
}
function orderedBlocks(host, rows) {
  const old = new Map([...host.children].map(el => [el.dataset.blockId, el]));
  for (const [index, row] of rows.entries()) {
    let el = old.get(row.id); old.delete(row.id);
    if (!el || el._stamp !== row.stamp) {
      const template = document.createElement('template'); template.innerHTML = row.render();
      const next = template.content.firstElementChild;
      if (!el) {
        el = next;
        if (row.animate && row.type === 'text' && row.stamp.length <= responseTextAnimationLimit) flashTail(el);
      } else if (row.type === 'text') {
        const animateText = row.animate && Math.max(row.stamp.length, el._stamp.length) <= responseTextAnimationLimit && canAnimateResponse();
        const before = animateText ? el.textContent.trimEnd() : '';
        const tail = responseTails.get(el);
        if (tail) settleResponseTail(tail);
        patchMarkdownChildren(el, next);
        if (animateText) {
          const after = el.textContent.trimEnd();
          if (after.startsWith(before)) flashTail(el, after.length - before.length);
        }
      } else {
        el.className = next.className; el.replaceChildren(...next.childNodes);
      }
      el._stamp = row.stamp;
    }
    if (host.children[index] !== el) host.insertBefore(el, host.children[index] || null);
    row.mount?.(el);
  }
  for (const leftover of old.values()) leftover.remove();
}
function patchList(container, markup) {
  const template = document.createElement('template'); template.innerHTML = markup;
  const next = template.content.firstElementChild;
  if (!next) { container.replaceChildren(); return; }
  const current = container.firstElementChild;
  if (!current || current.tagName !== next.tagName || current.className !== next.className) {
    container.replaceChildren(next);
    [...next.children].forEach(li => { li._markup = li.outerHTML; });
    return;
  }
  const news = [...next.children];
  while (current.children.length > news.length) current.lastElementChild.remove();
  news.forEach((li, index) => {
    const old = current.children[index];
    if (old && old._markup === li.outerHTML) return;
    if (old) old.replaceWith(li); else current.append(li);
    li._markup = li.outerHTML;
  });
}

function refreshResponseLocale() {
  for (const host of document.querySelectorAll('.response-output')) {
    if (host._message) syncResponseOutput(host, host._message, false);
  }
}

// Keep the answer separate from a single, lazily rendered activity log.
function activityStep(call, busy) {
  const action = processAction(call);
  if (action) return describeStep(call, action, busy);
  const denied = call.approval === 'denied';
  const problem = denied || call.failed || call.state === 'failed';
  const stopped = call.state === 'canceled' || (call.state === 'running' && !busy);
  const status = denied ? '已拒绝' : problem ? '失败' : stopped ? '已停止' :
    call.state === 'running' && call.approval === 'pending' ? '等待审批' : '';
  return { glyph: 'wrench', label: 'Plugins...', literal: true, plugin: true,
    running: isRunningStep(call, busy), problem, preview: status ? responseLocale(status) : '' };
}
function inspectOperation(call, step) {
  const dialog = document.createElement('dialog');
  dialog.className = 'operation-detail';
  dialog.setAttribute('aria-label', responseLocale(step.label));
  const close = button('x', '关闭', () => dialog.close());
  dialog.innerHTML = toolDetail(call, step);
  dialog.prepend(close);
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  icons(); dialog.showModal();
}
function activityLine(id, type, step, click) {
  const tag = click ? 'button' : 'div';
  const label = step.literal ? step.label : responseLocale(step.label);
  return { id, stamp: type + tag, render: () => '<' + tag + (click ? ' type="button"' : '') +
    ' class="activity-line timeline-' + type + '" data-block-id="' + escape(id) + '" translate="no">' +
    '<span class="timeline-icon"></span><span class="timeline-label"></span><span class="timeline-preview"></span></' + tag + '>',
    mount(el) {
      const [glyph, title, preview] = el.children;
      if (glyph._name !== step.glyph) {
        glyph._name = step.glyph; glyph.innerHTML = step.portrait || icon(step.glyph);
      }
      setResponseText(title, label, false);
      setResponseText(preview, step.preview || '', false);
      el.title = step.detail || step.preview || label;
      el.classList.toggle('is-running', Boolean(step.running));
      el.classList.toggle('is-failed', Boolean(step.problem));
      el.onclick = click || null;
    } };
}
function activityRows(records, busy) {
  const rows = [];
  let pluginGroup;
  for (const [index, item] of records.entries()) {
    const id = item.id || 'log-' + index;
    if (item.kind !== 'tool') pluginGroup = null;
    if (item.kind === 'tool') {
      const step = activityStep(item, busy);
      // Keep the first row stable as calls arrive. Exceptions stay visible on their own.
      if (step.plugin && !step.preview) {
        if (pluginGroup) {
          pluginGroup.running ||= step.running;
          continue;
        }
        pluginGroup = step;
      } else pluginGroup = null;
      const inspect = step.detail && (item.name === 'terminal' || step.problem);
      rows.push(activityLine(id, 'action', step, inspect ? () => inspectOperation(item, step) : null));
    } else if (item.kind === 'subagent') {
      const slot = window.agentRoster.slotOf(active()?.messages, item);
      const state = item.state === 'running' && !busy ? 'canceled' : item.state;
      const status = { running: '执行中', canceled: '已取消', failed: '失败', done: '已完成' }[state] || '已完成';
      const name = window.agentPortraits.name(item, slot, responseLocale('子代理'));
      rows.push(activityLine(id, 'agent', {
        glyph: 'agent-' + slot, portrait: window.agentPortraits.icons[slot], literal: true,
        label: name + ' · ' + responseLocale(status), preview: compactLine(item.task),
        running: state === 'running', problem: state === 'failed',
      }, () => window.chatSummary.showAgent(item)));
    } else if (item.kind === 'prose' && item.text?.trim()) {
      rows.push({ id, stamp: 'update', render: () => '<p class="activity-update" translate="no" data-block-id="' + escape(id) + '"></p>',
        mount: el => setResponseText(el, item.text, false) });
    }
  }
  return rows;
}
function liveStep(message, records, request) {
  if (request) return { label: (request.requestType || request.type) === 'approval' ? '等待审批' : '等待你的回答' };
  const call = records.findLast(item => item.kind === 'tool' && isRunningStep(item, true));
  if (call && call.name !== 'delegate') {
    const step = activityStep(call, true);
    if (call.name === 'terminal' && call.arguments?.reason) step.preview = compactLine(call.arguments.reason);
    return step;
  }
  const agents = records.filter(item => item.kind === 'subagent' && item.state === 'running');
  if (agents.length === 1) {
    const agent = agents[0], slot = window.agentRoster.slotOf(active()?.messages, agent);
    return { label: window.agentPortraits.name(agent, slot, responseLocale('子代理')), literal: true, preview: compactLine(agent.task) };
  }
  if (agents.length) return { label: '子代理', preview: responseLocale('执行中') + ' · ' + agents.length };
  if (call) return activityStep(call, true);
  return { label: responseState.waitingLabel(message.phase) || (message.phase === '正在思考' ? '正在思考' :
    message.phase === '正在回复' ? '正在回复' : '处理中') };
}
function turnHistory(records, live, elapsed, clock, watching) {
  const expandable = records.length > 0;
  const label = live ? live.literal ? live.label : responseLocale(live.label) : responseLocale(elapsed ? '执行了' : '执行过程');
  const tag = expandable ? 'details' : 'div';
  const head = expandable ? 'summary' : 'div';
  return { id: expandable ? 'turn-history' : 'turn-time', stamp: tag,
    render: () => '<' + tag + ' class="turn-history" data-block-id="' + (expandable ? 'turn-history' : 'turn-time') + '" data-no-motion>' +
      '<' + head + ' class="activity-heading" translate="no"><span class="activity-dots" aria-hidden="true"></span><span class="timeline-label"></span><span class="timeline-preview"></span>' +
      '<time></time><span class="turn-count"></span><span class="turn-failures"></span>' + (expandable ? icon('chevron-right') : '') + '</' + head + '></' + tag + '>',
    mount(el) {
      const heading = el.firstElementChild;
      const [, title, preview, time, count, failures] = heading.children;
      const [total, failed] = live ? ['', ''] : turnStatistics(records);
      setResponseText(count, total, false);
      setResponseText(failures, failed, false);
      function updateHeading() {
        const reviewing = live && el.open && !['等待审批', '等待你的回答'].includes(live.label);
        setResponseText(title, reviewing ? responseLocale('执行过程') : label, false);
        setResponseText(preview, reviewing ? '' : live?.preview || '', false);
        preview.hidden = reviewing || !live?.preview;
      }
      updateHeading();
      el.classList.toggle('is-live', Boolean(live));
      time.hidden = !elapsed && !clock;
      time.toggleAttribute('data-live-duration', Boolean(clock));
      setResponseText(time, elapsed, false);
      if (!expandable) return;
      // Opening the dedicated viewer is already a request to follow the live log.
      if (watching && live && el._live == null) el.open = true;
      if (el._live && !live) el.open = false;
      el._live = Boolean(live);
      el.ontoggle = () => {
        updateHeading();
        if (!el.open) { el.children[1]?.remove(); return; }
        if (!el.children[1]) el.insertAdjacentHTML('beforeend', '<div class="turn-history-body"></div>');
        const body = el.children[1];
        const follow = live && body.scrollHeight - body.clientHeight - body.scrollTop < 32;
        orderedBlocks(body, activityRows(records, Boolean(live)));
        if (typeof icons === 'function' && body.querySelector('[data-lucide]')) icons();
        if (follow) body.scrollTop = body.scrollHeight;
      };
      if (el.open || el.children[1]) el.ontoggle();
    } };
}
function syncResponseOutput(host, message, animateChanges = true, agent = null) {
  if (!agent) host._message = message;
  const busy = agent ? agent.state === 'running' : isActiveResponse(message);
  const timeline = responseState.timeline(message);
  let { answer, promoted } = responseState.presentation(message, timeline, busy, agent);
  if (agent && !busy && !answer) answer = responseLocale('没有返回内容');
  const delegated = timeline.some(item => item.kind === 'subagent');
  const records = timeline.flatMap(item => {
    if (item.kind === 'batch') return delegated ? item.calls.filter(call => call.name !== 'delegate' || call.failed) : item.calls;
    if (item.kind === 'subagent' || item.kind === 'tool') return [item];
    if (item.kind === 'prose' && item.text?.trim() && item !== promoted) return [item];
    return [];
  });
  const rows = [];
  const elapsed = agent ? agent.duration : message.elapsed;
  const timed = Number.isFinite(elapsed) && elapsed >= 1000;
  const request = busy && ((!agent && run?.request) || findPendingRequest(timeline));
  if (busy || records.length || (timed && (agent || !message.time))) {
    const live = busy ? liveStep(message, records, request) : null;
    const clock = busy && !agent && Number.isFinite(run?.startedAt);
    const time = clock ? duration(Math.max(0, Date.now() - run.startedAt)) : !busy && timed ? duration(elapsed) : '';
    rows.push(turnHistory(records, live, time, clock, Boolean(agent)));
  }
  if (answer) {
    rows.push({ id: 'answer', type: 'text', stamp: answer, animate: busy && animateChanges,
      render: () => '<div class="message-text markdown-body" data-block-id="answer" translate="no">' +
        messageMarkdown.render(answer, { inlineArtifacts: !agent }) + '</div>',
      mount: el => el.classList.toggle('is-final', Boolean(!busy && !message.status && !message.error)) });
  }
  if (!busy) {
    const tokens = turnTokenLabel(message);
    const label = message.status || (message.error ? responseLocale('请求失败') : '');
    if (tokens || label) rows.push({ id: 'summary', stamp: JSON.stringify([label, tokens, message.error]),
      render: () => '<div class="response-summary' + (message.error ? ' is-error' : label ? ' is-canceled' : '') + '" data-block-id="summary">' +
        (label ? icon(message.error ? 'circle-alert' : 'circle-minus') + '<span>' + escape(label) + '</span>' : '') +
        (tokens ? '<span class="turn-tokens" translate="no">' + escape(tokens) + '</span>' : '') + '</div>' });
  }
  orderedBlocks(host, rows);
}
function initializeResponseControls() {
  const stop = button('composer-stop', '停止生成', () => stopActiveResponse().catch(showError)); stop.id = 'stopResponse'; $('.control-right').append(stop);
}
