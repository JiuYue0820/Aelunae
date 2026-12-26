'use strict';
const $ = id => document.getElementById(id);
const text = {
  screen: '全屏分析', analyze: '分析截图', remove: '移除引用',
  reply: 'AI 回复', copied: '已复制。', 'copy-failed': '无法复制，可手动选中回复。',
  preview: '截图预览', history: '对话历史', drag: '拖动输入框', discard: '移除', collapse: '收起',
  'preview-note': '发送后才会将这张截图传给主模型。',
  'screen-prompt': '想分析什么？留空则概览屏幕。',
  selection: '所选文字', file: '文件名', folder: '文件夹名', image: '所选图片',
  'image-note': '发送后才会将所选图片及可用路径传给主模型。',
  'image-vision-unavailable': '当前主模型不支持识图。本次不会附带图片或路径。',
  'image-unavailable': '无法读取这张图片。请重新打开图片，或移除引用后仅发送文字。',
  'truncated-reference': '（仅引用开头部分）',
  waiting: '正在请求主模型…', receiving: '正在生成…',
  done: '回复完成。', canceled: '已停止。',
  limited: '已达到本次回复长度上限。',
  'model-required': '请先在模型设置中配置并启用主模型。',
  'vision-required': '当前主模型未启用图片输入。请在模型设置中选择支持图片的主模型。',
  'model-changed': '主模型已变更，请关闭后重新打开此窗口。',
  'capture-failed': '无法获取当前显示器的截图。请检查系统截屏权限后重试。',
  'invalid-prompt': '请输入有效的问题（最多 4000 字符）。',
  timeout: '请求超时，请重试。',
  credentials: '主模型拒绝了请求，请检查 API Key 和模型权限。',
  busy: '已有一个请求在执行。',
  'empty-response': '主模型没有返回可显示的回复。',
  'request-failed': '无法获取回复，请检查主模型配置或网络后重试。',
  'init-failed': '快问窗口加载失败，请关闭后重试。',
};
const api = window.quickAsk;
const app = $('app'), form = $('questionForm'), prompt = $('prompt'), send = $('send'), reply = $('reply'), answer = $('answer'), drawer = $('answerDrawer');
const { aelunaeAppearance, i18n, lucide, messageMarkdown } = window;
const shared = { send: '发送', stop: '停止生成', close: '关闭窗口', copy: '复制回复', prompt: '输入消息…' };
let ready = false, blocked = false, fullscreen = false, includeContext = false;
let composing = false, serial = 0, running = 0, rawAnswer = '';
let info, statusKey, statusError, pendingAppearance, lastLayout;
const queue = [];
const log = $('logScroll');
let expanded = true, closing = false;
function syncLayout() {
  const available = !reply.hidden || !!statusKey || !$('currentQuestion').hidden;
  const visible = available && (fullscreen || expanded);
  drawer.hidden = !visible;
  $('historyToggle').hidden = fullscreen || !available;
  $('historyToggle').setAttribute('aria-expanded', String(visible));
  $('historyToggle').title = visible ? t('collapse') : t('history');
  if (fullscreen) return;
  // Fit short replies, then scroll the log independently of the composer.
  const extra = visible ? Math.min(334, $('logHeader').offsetHeight + $('logContents').offsetHeight + $('pending').offsetHeight + 32) : 0;
  const height = Math.ceil(form.getBoundingClientRect().height) + 12 + extra;
  if (height === lastLayout) return;
  lastLayout = height;
  api.layout(height);
}
const layoutObserver = new ResizeObserver(syncLayout);
for (const node of [form, $('logContents'), $('pending'), $('logHeader')]) layoutObserver.observe(node);
const t = (key, ...args) => i18n.translate(shared[key] ?? text[key], ...args);
const set = (id, key) => { $(id).textContent = t(key); };

function renderIcons() {
  lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
  document.querySelectorAll('svg[data-lucide]').forEach(svg => svg.removeAttribute('data-lucide'));
}
function labelButton(id, key, shortcut = '') {
  const button = $(id);
  button.setAttribute('aria-label', t(key));
  button.title = shortcut ? t(key) + ' (' + shortcut + ')' : t(key);
}
function status(key, error = false) {
  statusKey = key;
  statusError = error;
  const node = $('status');
  node.hidden = !key;
  node.textContent = key ? t(key) : '';
  node.toggleAttribute('data-error', error);
  node.classList.toggle('sr-status', !fullscreen && (key === 'done' || key === 'receiving'));
  syncLayout();
}
const hasImage = () => includeContext && info?.context?.kind === 'image';
function canSubmit() { return ready && !blocked && (fullscreen || hasImage() || !!prompt.value.trim()); }
function updateSend() {
  const stopping = fullscreen && !!running;
  send.disabled = !stopping && !canSubmit();
  labelButton('send', stopping ? 'stop' : fullscreen ? 'analyze' : 'send', stopping ? '' : 'Enter');
  if (stopping) send.removeAttribute('aria-keyshortcuts');
  else send.setAttribute('aria-keyshortcuts', 'Enter');
  $('sendIcon').hidden = stopping;
  $('stopIcon').hidden = !stopping;
  send.toggleAttribute('data-stop', stopping);
  $('stop').hidden = fullscreen || !running;
  $('removeReference').disabled = fullscreen && !!running;
  reply.setAttribute('aria-busy', String(!!running));
  syncLayout();
}
function resizePrompt() {
  prompt.style.height = '32px';
  prompt.style.height = Math.min(prompt.scrollHeight, 124) + 'px';
}
const scroller = () => fullscreen ? answer : log;
const isAtEnd = () => scroller().scrollHeight - scroller().scrollTop - scroller().clientHeight < 24;
function scrollToEnd() { scroller().scrollTop = scroller().scrollHeight; }
function streamAnswer(value, append = false) {
  const pinned = isAtEnd();
  if (append) {
    rawAnswer += value;
    if (answer.firstChild) answer.firstChild.appendData(value);
    else answer.append(document.createTextNode(value));
  } else answer.textContent = rawAnswer = value;
  if (pinned) scrollToEnd();
}
function formatAnswer() {
  const pinned = isAtEnd(), scrollTop = scroller().scrollTop;
  const template = document.createElement('template');
  template.innerHTML = messageMarkdown.render(rawAnswer, { fileReferences: false });
  // The chat formatter is shared; this window has no workspace or link-opening privileges.
  for (const link of template.content.querySelectorAll('a')) {
    link.removeAttribute('href');
    link.setAttribute('role', 'link');
    link.setAttribute('aria-disabled', 'true');
  }
  answer.classList.remove('is-streaming');
  answer.replaceChildren(template.content);
  renderIcons();
  scroller().scrollTop = pinned ? scroller().scrollHeight : scrollTop;
}
// Keep each question and its reference decision local to this popup. The
// provider receives one independent request at a time, never the log itself.
function renderQueue() {
  const pending = $('pending');
  pending.hidden = $('queueCount').hidden = queue.length === 0;
  $('queueCount').textContent = queue.length || '';
  $('historyToggle').setAttribute('aria-label', queue.length ? i18n.translate('{0}（另有 {1} 条待发）', t('history'), queue.length) : t('history'));
  pending.replaceChildren(...queue.map(item => {
    const row = document.createElement('div'), label = document.createElement('span');
    label.translate = false;
    label.textContent = item.label.replace(/\s+/g, ' ');
    row.innerHTML = '<i data-lucide="clock"></i>';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.title = t('discard');
    remove.setAttribute('aria-label', t('discard') + ' ' + item.label);
    remove.innerHTML = '<i data-lucide="x"></i>';
    remove.onclick = () => { queue.splice(queue.indexOf(item), 1); renderQueue(); };
    row.append(label, remove);
    return row;
  }));
  if (queue.length) renderIcons();
}
function showQuestion(label) {
  const question = $('currentQuestion');
  if (!question.hidden) {
    const previous = document.createElement('article');
    const promptCopy = question.cloneNode(true);
    promptCopy.removeAttribute('id');
    previous.append(promptCopy);
    if (rawAnswer.trim()) {
      const body = document.createElement('div');
      body.className = answer.className;
      body.dir = 'auto'; body.translate = false;
      while (answer.firstChild) body.append(answer.firstChild);
      const copy = $('copy').cloneNode(true), content = rawAnswer;
      copy.removeAttribute('id');
      copy.onclick = () => void copyText(content);
      previous.append(body, copy);
    }
    if (statusError || ['limited', 'canceled'].includes(statusKey)) {
      const note = document.createElement('small');
      note.textContent = $('status').textContent;
      previous.append(note);
    }
    $('history').append(previous);
  }
  question.hidden = false;
  question.textContent = label;
}
function submit() {
  if (closing || !canSubmit() || (fullscreen && running)) return;
  const question = prompt.value;
  queue.push({ question, label: question.trim() || info.context?.text || '', includeContext });
  if (!fullscreen) {
    prompt.value = '';
    resizePrompt();
    prompt.focus({ preventScroll: true });
    expanded = true;
  }
  if (!running) void runNext();
  else { renderQueue(); updateSend(); }
}
async function runNext() {
  if (closing || blocked || running || !queue.length) return;
  const id = running = ++serial;
  const item = queue.shift();
  renderQueue();
  if (!fullscreen) showQuestion(item.label);
  $('referenceDetails').open = false;
  reply.hidden = false;
  $('copy').hidden = true;
  streamAnswer('');
  answer.classList.add('is-streaming');
  updateSend();
  status('waiting');
  try {
    if (!fullscreen) scrollToEnd();
    const result = await api.submit(id, item.question, item.includeContext);
    if (closing || running !== id) return;
    if (result.content && result.content !== rawAnswer) streamAnswer(result.content);
    if (result.error === 'model-changed') blocked = true;
    if (result.error === 'reply-limit' || result.limited) status('limited');
    else if (result.error) status(Object.hasOwn(text, result.error) ? result.error : 'request-failed', result.error !== 'canceled');
    else status('done');
  } catch { if (running === id) status('request-failed', true); }
  finally {
    if (!closing && running === id) {
      running = 0;
      const empty = !rawAnswer.trim();
      reply.hidden = empty;
      $('copy').hidden = empty;
      if (document.activeElement === send && blocked) prompt.focus({ preventScroll: true });
      updateSend();
      if (!empty) {
        try { formatAnswer(); }
        catch { answer.textContent = rawAnswer; }
      }
      if (!fullscreen && !blocked) void runNext();
    }
  }
}
api.onToken((id, chunk) => {
  if (id !== running) return;
  if (!rawAnswer) status('receiving');
  streamAnswer(chunk, true);
});
form.onsubmit = event => { event.preventDefault(); if (!composing) void submit(); };
const stop = () => { if (running) void api.cancel().catch(() => {}); };
send.onclick = event => { if (fullscreen && running) { event.preventDefault(); stop(); } };
$('stop').onclick = stop;
$('historyToggle').onclick = () => {
  expanded = !expanded;
  syncLayout();
  if (expanded) scrollToEnd();
  prompt.focus({ preventScroll: true });
};
prompt.oninput = () => { resizePrompt(); updateSend(); };
prompt.addEventListener('compositionstart', () => { composing = true; });
prompt.addEventListener('compositionend', () => { composing = false; resizePrompt(); updateSend(); });
prompt.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && !composing && event.keyCode !== 229) {
    event.preventDefault();
    if (!event.repeat) void submit();
  }
});
const close = () => {
  closing = true;
  queue.length = 0;
  void api.close().catch(() => { closing = false; });
};
$('escape').onclick = close;
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && !composing && event.keyCode !== 229) {
    event.preventDefault(); close();
  }
}, { capture: true });
$('close').onclick = close;
$('removeReference').onclick = () => {
  includeContext = false;
  $('reference').hidden = true;
  $('referenceDetails').open = false;
  $('referenceSummary').textContent = $('referenceText').textContent = $('referenceNote').textContent = '';
  $('referenceNote').hidden = true;
  if (!running && statusKey === 'image-unavailable') status();
  updateSend();
  prompt.focus({ preventScroll: true });
};
async function copyText(value) {
  const generation = serial;
  try { await api.copy(value); if (!running && generation === serial) status('copied'); }
  catch { if (!running && generation === serial) status('copy-failed', true); }
}
$('copy').onclick = () => void copyText(rawAnswer);
log.addEventListener('click', event => {
  const code = event.target.closest('[data-copy-code]')?.closest('.markdown-code')?.querySelector('code');
  if (code) void copyText(code.textContent);
});

function localize(appearance) {
  aelunaeAppearance.apply(document, appearance);
  i18n.set(document.documentElement.lang);
  document.title = fullscreen ? t('screen') : 'Ask Aelunae';
  set('screenLabel', 'screen');
  set('replyLabel', 'reply');
  labelButton('close', 'close', 'Esc');
  labelButton('escape', 'close', 'Esc');
  labelButton('historyToggle', 'history');
  labelButton('stop', 'stop');
  set('logTitle', 'history');
  $('grip').title = t('drag') + ' · Esc ' + t('close');
  renderQueue();
  labelButton('removeReference', 'remove');
  labelButton('copy', 'copy');
  prompt.placeholder = t(fullscreen ? 'screen-prompt' : 'prompt');
  prompt.setAttribute('aria-label', prompt.placeholder);
  if (info?.modelLabel) $('modelInfo').title = $('modelLabel').textContent = i18n.translate('主模型：{0}', info.modelLabel);
  if (includeContext && info?.context) {
    set('referenceLabel', info.context.kind);
    set('referenceNote', hasImage() ? 'image-note' : 'truncated-reference');
  }
  if (info?.image) {
    set('previewLabel', 'preview');
    set('previewNote', 'preview-note');
    $('snapshot').alt = t('preview');
  }
  status(statusKey, statusError);
  updateSend();
}
api.onAppearance(appearance => {
  pendingAppearance = appearance;
  if (ready) localize(appearance);
});

async function initialize() {
  try {
    info = await api.initial();
    fullscreen = info.mode === 'screen';
    app.classList.toggle('screen', fullscreen);
    if (fullscreen) app.setAttribute('aria-labelledby', 'title');
    else $('stop').before($('modelInfo'));
    $('modelInfo').hidden = !info.modelLabel;
    if (info.context) {
      includeContext = true;
      $('reference').hidden = false;
      $('referenceIcon').dataset.lucide = { selection: 'quote', file: 'file-text', folder: 'folder', image: 'image' }[info.context.kind];
      $('referenceSummary').textContent = info.context.text.replace(/\s+/g, ' ');
      $('referenceText').textContent = info.context.path || info.context.text;
      $('referenceNote').hidden = !hasImage() && !info.context.truncated;
    }
    if (info.image) {
      $('snapshot').src = info.image;
      $('preview').hidden = false;
    }
    blocked = !!info.error;
    statusKey = info.error || info.warning;
    statusError = blocked;
    ready = true;
    localize(pendingAppearance ?? info.appearance);
    prompt.focus({ preventScroll: true });
  } catch { status('init-failed', true); }
  finally {
    renderIcons();
    app.setAttribute('data-ready', '');
  }
}
void initialize();
