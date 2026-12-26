'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const t = value => window.i18n?.translate(value) || value;
  const glyph = name => window.customIconSvg?.(name) || `<i data-lucide="${name}"></i>`;
  const node = (tag, text = '', className = '') => { const element = document.createElement(tag); element.textContent = text; element.className = className; return element; };
  const drawIcons = () => window.lucide?.createIcons();
  const date = (value, timeZone) => value ? new Date(value).toLocaleString(window.i18n?.language || 'zh-CN', { hour12: false, timeZone }) : '';
  function dateTimeField(value, timeZone) {
    const instant = new Date(value);
    if (!Number.isFinite(instant.getTime())) return '';
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const fields = Object.fromEntries(format.formatToParts(instant).map(part => [part.type, part.value]));
    return fields.year + '-' + fields.month + '-' + fields.day + 'T' + fields.hour + ':' + fields.minute + ':' + fields.second;
  }
  let tasks = [], approvals = [], currentId, renderedOwner, host, content, body, search, generation = 0, bootstrap;
  const folded = new Map();
  let activeBadgeBySession = new Map();
  function button(label, symbol, action) {
    const control = node('button', '', 'command'); control.type = 'button'; control.innerHTML = glyph(symbol); control.append(document.createTextNode(t(label)));
    control.onclick = async () => { control.disabled = true; try { await action(); } catch (error) { notice(error.message, true); } finally { control.disabled = false; } }; return control;
  }
  function updateBadgeIndex() {
    const previous = activeBadgeBySession;
    activeBadgeBySession = new Map();
    for (const task of tasks) {
      if (task.sessionId) {
        const active = Boolean(task.running || task.enabled || activeBadgeBySession.get(task.sessionId));
        activeBadgeBySession.set(task.sessionId, active);
      }
    }
    if (previous.size !== activeBadgeBySession.size) return true;
    for (const [id, active] of activeBadgeBySession) if (previous.get(id) !== active) return true;
    return false;
  }
  function badge(sessionId) {
    const active = activeBadgeBySession.get(sessionId);
    if (active === undefined) return '';
    const paused = !active;
    return `<span class="session-schedule-badge${paused ? ' paused' : ''}" title="${t(paused ? '定时任务已停用' : '此会话有定时任务')}" aria-label="${t(paused ? '定时任务已停用' : '此会话有定时任务')}">${glyph('alarm-clock')}</span>`;
  }
  function buildSchedule(input) {
    const days = Array.isArray(input.days) ? input.days : [];
    if (input.type === 'daily') return { type: 'daily', time: input.time, days };
    if (input.type === 'once') return input.onceMode === 'delay' ? { type: 'once', delaySeconds: Number(input.delay) * ({ minutes: 60, hours: 3600 }[input.delayUnit] || 1) } : { type: 'once', at: input.at };
    if (input.type === 'interval' && input.unit === 'seconds') return { type: 'interval', seconds: Number(input.interval) };
    const minutes = Number(input.interval) * (input.unit === 'hours' ? 60 : 1);
    return input.type === 'window' ? { type: 'window', start: input.start, end: input.end, minutes, days } : { type: 'interval', minutes };
  }
  function update(value, sessionId) {
    if (!value || !Array.isArray(value.tasks)) return;
    generation++;
    if (sessionId) {
      const previousIds = new Set(tasks.filter(task => task.sessionId === sessionId).map(task => task.id));
      tasks = [...tasks.filter(task => task.sessionId !== sessionId), ...value.tasks.filter(task => task.sessionId === sessionId)];
      approvals = [...approvals.filter(item => item.sessionId !== sessionId && !previousIds.has(item.taskId)), ...(value.approvals || [])];
    } else { tasks = value.tasks; approvals = value.approvals || []; }
    const badgesChanged = updateBadgeIndex();
    if (host) {
      render();
      if (badgesChanged && typeof renderSessions === 'function') renderSessions();
    }
  }
  async function refresh(sessionId) {
    const version = generation, value = await api.schedules(sessionId);
    if (version === generation) update(value, sessionId);
  }
  function dialog(title) {
    const previous = $('#sessionScheduleDialog'); previous?.close(); previous?.remove();
    const view = node('dialog', '', 'agent-hub'); view.id = 'sessionScheduleDialog';
    const header = node('header'), heading = node('h2', t(title)), close = button('', 'x', () => view.close());
    heading.id = 'sessionScheduleDialogTitle'; close.setAttribute('aria-label', t('关闭')); close.classList.add('hub-close');
    view.setAttribute('aria-labelledby', heading.id); header.append(heading, close); view.append(header); $('#app').append(view); view.showModal(); return view;
  }
  function approvalCard(item, owner) {
    const card = node('section', '', 'hub-card session-schedule-approval'); card.dataset.approvalId = item.id;
    const question = item.payload?.type === 'question';
    card.append(node('strong', question ? item.payload.question : t('等待审批') + ' · ' + (item.payload?.tool || '')));
    const details = node('details'), label = node('summary', t('查看操作'));
    details.append(label, node('pre', JSON.stringify(item.payload?.arguments || {}, null, 2))); card.append(details);
    const answer = node('input'); answer.placeholder = t('补充回答'); answer.setAttribute('aria-label', t('补充回答')); if (question) card.append(answer);
    const actions = node('div', '', 'hub-toolbar');
    for (const [label, symbol, approved] of [['允许 / 回答', 'check', true], ['拒绝', 'x', false]]) actions.append(button(label, symbol, async () => { await api.answerSchedule(item.id, { approved, text: answer.value }, owner); await refresh(owner); }));
    card.append(actions); return card;
  }
  function status(item) {
    return item.running ? t('执行中') : item.status === 'waiting' ? t('等待会话空闲') : item.status === 'failed' ? t('执行失败') : !item.enabled ? t('已停用') : t('已启用');
  }
  function fold(value) {
    folded.set(currentId, value); body.hidden = value; host.classList.toggle('is-collapsed', value);
    $('#sessionScheduleToggle').setAttribute('aria-expanded', String(!value));
  }
  function render() {
    if (!host || !currentId) return;
    const owner = currentId, owned = tasks.filter(task => task.sessionId === owner), ids = new Set(owned.map(task => task.id));
    const pending = approvals.filter(item => item.sessionId === owner || ids.has(item.taskId));
    const focused = document.activeElement?.closest('.session-schedule-approval');
    if (owner === renderedOwner && focused && host.contains(focused) && pending.some(item => item.id === focused.dataset.approvalId)) return;
    renderedOwner = owner;
    const scrollTop = content.scrollTop;
    content.replaceChildren();
    $('#sessionScheduleCount').textContent = String(owned.length);
    const attention = $('#sessionSchedulePending'); attention.hidden = !pending.length; attention.textContent = pending.length + ' ' + t('待审批');
    search.hidden = owned.length <= 5 && !search.value;
    fold(Boolean(folded.get(owner)));
    if (!owned.length) content.append(node('p', t('当前会话尚无定时任务。'), 'session-schedules-empty'));
    for (const item of pending) content.append(approvalCard(item, owner));
    const query = search.value.trim().toLocaleLowerCase();
    const visible = owned.filter(item => !query || [item.title, item.prompt, item.scheduleText].some(value => String(value || '').toLocaleLowerCase().includes(query)));
    if (owned.length && !visible.length) content.append(node('p', t('没有匹配的任务。'), 'session-schedules-empty'));
    for (const item of visible) {
      const card = node('section', '', 'session-schedule-card'); card.dataset.taskId = item.id;
      card.classList.toggle('is-paused', !item.enabled && !item.running); card.classList.toggle('has-error', item.status === 'failed');
      const row = button('', item.running ? 'loader-circle' : 'clock-3', () => details(item, owner)); row.className = 'session-schedule-open';
      row.setAttribute('aria-label', t('打开定时任务') + '：' + (item.title || t('定时任务'))); row.title = [item.title, status(item), item.scheduleText].filter(Boolean).join(' · ');
      const heading = node('div', '', 'session-schedule-heading'), title = node('strong', item.title || t('定时任务')); title.title = title.textContent;
      heading.append(title);
      if (item.running || item.status === 'waiting' || item.status === 'failed') heading.append(node('span', status(item), 'session-schedule-status'));
      const timing = node('span', item.scheduleText || '', 'session-schedule-timing'); timing.title = [item.scheduleText, item.nextAt && t('下次执行') + ' ' + date(item.nextAt, item.schedule?.timeZone)].filter(Boolean).join(' · ');
      row.append(heading, timing); card.append(row); content.append(card);
    }
    const legacy = tasks.filter(task => !task.sessionId);
    if (legacy.length) {
      const migration = node('details', '', 'session-schedule-legacy');
      migration.append(node('summary', t('旧任务待绑定') + ' · ' + legacy.length));
      migration.append(node('p', t('旧任务已停用。选择绑定后仍保持停用，编辑确认后可启用。'), 'session-schedules-empty'));
      for (const item of legacy) {
        const row = node('section', '', 'session-schedule-card'); row.append(node('strong', item.title || t('定时任务')), node('p', item.scheduleText || '', 'session-schedule-timing'));
        row.append(button('绑定到本会话', 'link', async () => {
          await api.saveSchedule({ id: item.id, sessionId: owner, title: item.title, prompt: item.prompt, execution: item.execution, schedule: item.schedule, enabled: false });
          await refresh();
        })); migration.append(row);
      }
      content.append(migration);
    }
    content.scrollTop = scrollTop;
    drawIcons();
  }
  async function details(item, owner) {
    const value = await api.scheduleDetail(item.id, owner);
    if (owner !== currentId) return;
    const live = { ...item, ...tasks.find(task => task.id === item.id), ...value };
    const view = dialog(live.title || '定时任务'), info = node('div', '', 'session-schedule-detail');
    info.append(node('p', live.scheduleText || item.scheduleText || '', 'session-schedule-detail-time'));
    info.append(node('p', [status(live), live.nextAt && t('下次执行') + ' ' + date(live.nextAt, live.schedule?.timeZone)].filter(Boolean).join(' · '), 'subtle'));
    info.append(node('p', live.prompt || '', 'session-schedule-prompt'));
    info.append(node('p', t(live.execution === 'plan' ? '只读分析 · 不执行实际操作' : '执行任务 · 审批跟随输入框当前选项'), 'subtle'));
    if (live.error) info.append(node('p', live.error, 'hub-error'));
    const actions = node('div', '', 'hub-toolbar');
    const mutate = async action => { await action(); await refresh(owner); if (view.open || view.hasAttribute('open')) await details(live, owner); };
    actions.append(button(live.enabled ? '停用' : '启用', live.enabled ? 'pause' : 'play', () => mutate(() => api.enableSchedule(live.id, !live.enabled, owner))));
    actions.append(live.running ? button('取消执行', 'square', () => mutate(() => api.cancelSchedule(live.id, owner))) : button('立即运行', 'zap', () => mutate(() => api.runSchedule(live.id, owner))));
    const editButton = button('编辑', 'pencil', () => edit(live, owner)); editButton.disabled = Boolean(live.running);
    actions.append(editButton, button('历史', 'history', () => history(live, owner)));
    const remove = button('删除', 'trash-2', async () => {
      if (!await appConfirm({ title: t('删除定时任务？'), message: t('停止此任务的后续触发并删除执行历史。会话消息保留。'), accept: t('删除'), icon: 'trash-2' })) return;
      await api.removeSchedule(live.id, owner); view.close(); await refresh(owner);
    }); remove.disabled = Boolean(live.running); actions.append(remove);
    info.append(actions); view.append(info); drawIcons();
  }
  async function history(item, owner) {
    const value = await api.scheduleDetail(item.id, owner), view = dialog(item.title || '执行历史'), transcript = node('div', '', 'hub-transcript');
    if (!value.history?.length) transcript.append(node('p', t('尚无执行记录。'), 'subtle'));
    for (const run of value.history || []) {
      transcript.append(node('strong', `${t(run.trigger === 'manual' ? '手动' : '计划')} · ${run.status} · ${date(run.startedAt)}`));
      if (run.content) transcript.append(node('pre', run.content)); if (run.error) transcript.append(node('p', run.error, 'hub-error'));
    }
    view.append(transcript); drawIcons();
  }
  function edit(item = {}, owner = currentId) {
    if (!owner) return;
    const plan = item.schedule || { type: 'interval', minutes: 60 }, view = dialog(item.id ? '编辑定时任务' : '新建定时任务'), form = node('form', '', 'hub-form');
    form.id = 'sessionScheduleForm';
    const timeZone = plan.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    form.append(node('p', t('任务仅属于当前会话，结果写回此会话。') + ' ' + t('执行时区') + '：' + timeZone, 'subtle'));
    const field = (label, control, id) => { const wrap = node('label', t(label)); control.id = id; wrap.htmlFor = id; wrap.append(control); form.append(wrap); return control; };
    const title = field('任务标题', node('input'), 'sessionScheduleTitle'); title.value = item.title || ''; title.maxLength = 120;
    const prompt = field('任务内容', node('textarea'), 'sessionSchedulePrompt'); prompt.rows = 3; prompt.required = true; prompt.value = item.prompt || '';
    const execution = field('任务行为', node('select'), 'sessionScheduleExecution');
    for (const [value, label] of [['execute', '执行任务'], ['plan', '只读分析']]) { const option = node('option', t(label)); option.value = value; execution.append(option); } execution.value = item.execution || (item.id ? 'plan' : 'execute');
    form.append(node('p', t('审批跟随输入框当前选项。自动执行时不重复询问；只读分析不执行实际操作。'), 'subtle'));
    const type = field('计划类型', node('select'), 'sessionScheduleType');
    for (const [value, label] of [['daily', '每天固定时间'], ['interval', '按间隔重复'], ['window', '指定时段内重复'], ['once', '单次执行']]) { const option = node('option', t(label)); option.value = value; type.append(option); } type.value = plan.type;
    const interval = field('重复间隔', node('input'), 'sessionScheduleInterval'); interval.type = 'number'; interval.min = '1'; interval.max = '10080'; interval.step = '1';
    const unit = field('间隔单位', node('select'), 'sessionScheduleUnit');
    for (const [value, label] of [['seconds', '秒'], ['minutes', '分钟'], ['hours', '小时']]) { const option = node('option', t(label)); option.value = value; unit.append(option); }
    const hours = plan.minutes && plan.minutes % 60 === 0; unit.value = plan.seconds ? 'seconds' : hours ? 'hours' : 'minutes'; interval.value = String(plan.seconds || (plan.minutes || 60) / (hours ? 60 : 1));
    const time = field('执行时间', node('input'), 'sessionScheduleTime'); time.type = 'time'; time.step = '1'; time.value = plan.time || '09:00';
    const start = field('时段开始', node('input'), 'sessionScheduleStart'); start.type = 'time'; start.value = plan.start || '12:00';
    const end = field('时段结束', node('input'), 'sessionScheduleEnd'); end.type = 'time'; end.value = plan.end || '22:00';
    const week = node('fieldset', '', 'session-schedule-days'); week.append(node('legend', t('重复日期')));
    const dayBoxes = ['日', '一', '二', '三', '四', '五', '六'].map((label, index) => { const wrap = node('label'), box = node('input'); box.type = 'checkbox'; box.value = index; box.checked = !plan.days?.length || plan.days.includes(index); wrap.append(box, document.createTextNode(t(label))); week.append(wrap); return box; }); form.append(week);
    const onceMode = field('单次执行方式', node('select'), 'sessionScheduleOnceMode');
    for (const [value, label] of [['delay', '一段时间后'], ['at', '指定日期与时间']]) { const option = node('option', t(label)); option.value = value; onceMode.append(option); } onceMode.value = plan.at ? 'at' : 'delay';
    const delay = field('延迟', node('input'), 'sessionScheduleDelay'); delay.type = 'number'; delay.min = '1'; delay.step = '1'; delay.value = String(plan.delaySeconds || 5);
    const delayUnit = field('延迟单位', node('select'), 'sessionScheduleDelayUnit');
    for (const [value, label] of [['seconds', '秒'], ['minutes', '分钟'], ['hours', '小时']]) { const option = node('option', t(label)); option.value = value; delayUnit.append(option); } delayUnit.value = 'seconds';
    const at = field('执行日期与时间', node('input'), 'sessionScheduleAt'); at.type = 'datetime-local'; at.step = '1';
    if (plan.at) at.value = dateTimeField(plan.at, timeZone);
    // Browsers can omit :00. Compare the value after the control normalizes it.
    const initialAt = at.value;
    const note = node('p', '', 'hub-error'); note.setAttribute('role', 'status'); form.append(note);
    const toggleField = (control, visible) => { control.closest('label').hidden = !visible; control.disabled = !visible; };
    const updateFields = () => {
      for (const control of [interval, unit]) toggleField(control, ['interval', 'window'].includes(type.value));
      unit.querySelector('option[value=seconds]').disabled = type.value === 'window'; if (type.value === 'window' && unit.value === 'seconds') unit.value = 'minutes';
      interval.max = unit.value === 'hours' ? type.value === 'window' ? '24' : '168' : unit.value === 'seconds' ? '604800' : type.value === 'window' ? '1440' : '10080';
      toggleField(time, type.value === 'daily'); for (const control of [start, end]) toggleField(control, type.value === 'window');
      week.hidden = !['daily', 'window'].includes(type.value); week.disabled = week.hidden; toggleField(onceMode, type.value === 'once');
      const delayed = type.value === 'once' && onceMode.value === 'delay';
      for (const control of [delay, delayUnit]) toggleField(control, delayed);
      delay.max = String(604800 / ({ minutes: 60, hours: 3600 }[delayUnit.value] || 1)); delay.required = delayed;
      toggleField(at, type.value === 'once' && !delayed);
      at.required = type.value === 'once' && !delayed; interval.required = ['interval', 'window'].includes(type.value);
      window.selectControls?.refresh();
    }; type.onchange = onceMode.onchange = unit.onchange = delayUnit.onchange = updateFields; updateFields();
    const submit = node('button', t('保存任务'), 'command'); submit.type = 'submit'; form.append(submit);
    form.onsubmit = async event => {
      event.preventDefault(); submit.disabled = true;
      try {
        const schedule = buildSchedule({ type: type.value, interval: interval.value, unit: unit.value, time: time.value, start: start.value, end: end.value, at: at.value, onceMode: onceMode.value, delay: delay.value, delayUnit: delayUnit.value, days: dayBoxes.filter(box => box.checked).map(box => Number(box.value)) });
        if (['daily', 'window'].includes(type.value) && !dayBoxes.some(box => box.checked)) throw new Error(t('请至少选择一天'));
        if (schedule.type !== 'interval') schedule.timeZone = timeZone;
        // A title-only edit must not move an instant to the first DST fold or drop milliseconds.
        if (schedule.type === 'once' && initialAt && schedule.at === initialAt) schedule.at = plan.at;
        await api.saveSchedule({ id: item.id, sessionId: owner, title: title.value, prompt: prompt.value, execution: execution.value, schedule, enabled: item.id ? item.enabled : true });
        view.close(); await refresh(owner);
      } catch (error) { note.textContent = error.message; } finally { submit.disabled = false; }
    };
    view.append(form); drawIcons(); window.selectControls?.refresh(); prompt.focus();
  }
  function initialize(mount) {
    if (host || !mount) return;
    host = node('section', '', 'session-schedules'); host.id = 'sessionSchedules'; host.setAttribute('aria-label', t('当前会话定时任务'));
    const shell = node('div', '', 'session-schedules-shell'), header = node('header', '', 'session-schedules-header'), heading = node('strong', t('定时任务')), count = node('span', '0'); count.id = 'sessionScheduleCount';
    const toggle = node('button', '', 'session-schedules-toggle summary-section-head'); toggle.id = 'sessionScheduleToggle'; toggle.type = 'button'; toggle.setAttribute('aria-controls', 'sessionScheduleBody'); toggle.setAttribute('aria-expanded', 'true'); toggle.innerHTML = glyph('chevron-down'); const sectionCount = node('small', '', 'summary-section-count'); sectionCount.append(count); toggle.prepend(heading, sectionCount); toggle.onclick = () => fold(!folded.get(currentId));
    const pending = button('', 'shield-alert', () => { fold(false); content.querySelector('.session-schedule-approval button')?.focus(); }); pending.id = 'sessionSchedulePending'; pending.hidden = true;
    const add = button('新建任务', 'plus', () => edit()); add.id = 'sessionScheduleAdd';
    header.append(toggle, pending, add);
    body = node('div', '', 'session-schedules-body'); body.id = 'sessionScheduleBody';
    search = node('input', '', 'session-schedules-search'); search.id = 'sessionScheduleSearch'; search.type = 'search'; search.placeholder = t('搜索任务'); search.setAttribute('aria-label', t('搜索定时任务')); search.hidden = true; search.oninput = render;
    content = node('div', '', 'session-schedules-list'); content.id = 'sessionScheduleList'; body.append(search, content); shell.append(header, body); host.append(shell); mount.append(host);
    render(); bootstrap = refresh().catch(error => notice(error.message, true));
  }
  function sync(sessionId) {
    if (sessionId === currentId) return; currentId = sessionId; if (search) search.value = ''; $('#sessionScheduleDialog')?.close(); render();
    if (host) Promise.resolve(bootstrap).then(() => { if (currentId === sessionId) return refresh(sessionId); }).catch(error => notice(error.message, true));
  }
  window.sessionSchedules = { initialize, sync, update, refresh, badge, buildSchedule, edit, details };
})();
