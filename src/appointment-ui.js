(() => {
  'use strict';
  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const statuses = {
    pending: '待确认', activating: '正在生效', active: '已生效', rejected: '已拒绝',
    cancelled: '已解除', fulfilled: '已履行', failed: '履约失败', expired: '已过期',
  };
  let panel, panelOwner, viewVersion = 0;
  let appointmentButton, inline, inlineTicket = 0, inlineOwner;
  function isAvailable(session = active()) {
    return !!session && state.builtinPlugins?.appointments === true && (session.mode !== lifetimeMode.id || state.builtinPlugins.lifetime);
  }
  function button(label, handler, className = 'command') {
    const control = node('button', label, className);
    control.type = 'button';
    control.onclick = async () => {
      control.disabled = true;
      try { await handler(); } catch (error) { showError(error); }
      finally { control.disabled = false; }
    };
    return control;
  }
  function dialog(sessionId, title) {
    panel?.close();
    const next = node('dialog', '', 'agent-hub appointment-dialog');
    next.append(node('h2', title));
    next.addEventListener('close', () => {
      next.remove();
      if (next === panel) { panel = null; panelOwner = null; }
    }, { once: true });
    $('#app').append(next);
    panel = next;
    panelOwner = sessionId;
    next.showModal();
    return next;
  }
  function checkSession(sessionId) {
    if (active()?.id !== sessionId || !isAvailable()) throw new Error('当前会话已切换或约定插件已停用');
  }
  async function review(sessionId, id) {
    checkSession(sessionId);
    const session = active(), prompt = $('#prompt');
    if (runs.has(sessionId) || preparingSend || turnHistoryBusy) throw new Error('请等待当前回复完成后再审核');
    if (prompt.value.trim() || session.attachments?.length) throw new Error('请先发送或清理输入框中的草稿和附件，再审核约定');
    panel?.close();
    prompt.value = `请审核这份约定（${id}）。`;
    await send();
  }
  async function openList(sessionId = active()?.id) {
    checkSession(sessionId);
    const target = panel?.open && panel.dataset.appointmentList && panelOwner === sessionId ? panel : dialog(sessionId, '约定');
    target.dataset.appointmentList = 'true';
    const ticket = ++viewVersion;
    const items = await api.appointments(sessionId, 'list');
    if (ticket !== viewVersion || panel !== target || !target.open || active()?.id !== sessionId) return;
    const list = node('div', '', 'appointment-list');
    for (const item of [...items].reverse()) {
      const card = node('article', '', 'appointment-card');
      const header = node('div', '', 'appointment-card-heading');
      header.append(node('strong', item.content), node('small', statuses[item.status] || item.status));
      card.append(header);
      if (item.description) card.append(node('p', item.description));
      if (item.dueAt) card.append(node('time', new Date(item.dueAt).toLocaleString()));
      const actions = node('div', '', 'form-actions');
      const decide = async accept => { checkSession(sessionId); await api.appointments(sessionId, 'decide', { id: item.id, accept }); await openList(sessionId); };
      if (item.status === 'pending' && item.proposer === 'model') actions.append(button('拒绝', () => decide(false)), button('接受约定', () => decide(true)));
      if (item.status === 'pending' && item.proposer === 'user') actions.append(button('请助手审核', () => review(sessionId, item.id)));
      if (['pending', 'active'].includes(item.status)) actions.append(button(item.status === 'active' ? '解除' : '撤回', async () => {
        checkSession(sessionId);
        await api.appointments(sessionId, 'cancel', { id: item.id });
        await openList(sessionId);
      }));
      if (actions.childElementCount) card.append(actions);
      list.append(card);
    }
    if (!items.length) list.append(node('p', '此会话暂无约定。', 'subtle'));
    const footer = node('div', '', 'form-actions');
    footer.append(button('新建提议', () => openForm(sessionId)), button('关闭', () => target.close()));
    target.replaceChildren(node('h2', '约定'), list, footer);
  }
  function openForm(sessionId) {
    checkSession(sessionId);
    const target = dialog(sessionId, '提出约定');
    const form = node('form', '', 'appointment-form');
    function field(label, control) { const row = node('label', '', 'field'); row.append(node('span', label), control); form.append(row); }
    const content = node('textarea'); content.required = true; content.maxLength = 1000;
    const description = node('textarea'); description.maxLength = 2000;
    const kind = node('select'); kind.dataset.nativeSelect = '';
    for (const [id, label] of [['standing', '长期遵循'], ['timed', '到期在当前会话履行'], ['occasion', '纪念日或惊喜']]) {
      const option = node('option', label); option.value = id; kind.append(option);
    }
    const due = node('input'); due.type = 'datetime-local';
    field('约定内容', content); field('介绍（可选）', description); field('履行方式', kind); field('履行时间', due);
    function updateDate() { due.parentElement.hidden = kind.value === 'standing'; due.required = kind.value !== 'standing'; }
    kind.onchange = updateDate; updateDate();
    const footer = node('div', '', 'form-actions');
    const confirm = node('button', '提交提议', 'command'); confirm.type = 'submit';
    footer.append(button('返回', () => openList(sessionId)), confirm);
    form.append(footer); target.append(form);
    form.onsubmit = async event => {
      event.preventDefault();
      confirm.disabled = true;
      try {
        checkSession(sessionId);
        await persist();
        checkSession(sessionId);
        await api.appointments(sessionId, 'propose', { content: content.value, description: description.value, kind: kind.value, dueAt: due.required ? new Date(due.value).toISOString() : '' });
        await openList(sessionId);
      } catch (error) { showError(error); } finally { confirm.disabled = false; }
    };
  }
  async function command(argument, sessionId = active()?.id) {
    try {
      checkSession(sessionId);
      await persist(); checkSession(sessionId);
      const input = argument?.trim();
      if (!input || input.toLowerCase() === 'list') { await openList(sessionId); return; }
      const [content, ...description] = input.split(/\s*\|\s*/);
      await api.appointments(sessionId, 'propose', { content, description: description.join(' | '), kind: 'standing' });
      await openList(sessionId);
    } catch (error) { showError(error); }
  }
  async function refreshInline() {
    const ticket = ++inlineTicket;
    const sessionId = active()?.id;
    if (!isAvailable()) {
      inline.hidden = true;
      inline.replaceChildren();
      return;
    }
    if (inlineOwner !== sessionId) {
      inline.hidden = true;
      inline.replaceChildren();
      inlineOwner = sessionId;
    }
    const items = await api.appointments(sessionId, 'list');
    if (ticket !== inlineTicket || active()?.id !== sessionId || !isAvailable()) return;
    const proposal = items.findLast(item => item.proposer === 'model' && item.status === 'pending');
    inline.hidden = !proposal;
    inline.replaceChildren();
    if (!proposal) return;
    const decide = async accept => {
      checkSession(sessionId);
      await api.appointments(sessionId, 'decide', { id: proposal.id, accept });
      await refreshInline();
    };
    const copy = node('div');
    copy.append(node('strong', proposal.content));
    if (proposal.description) copy.append(node('p', proposal.description));
    const controls = node('div', '', 'form-actions');
    controls.append(button('拒绝', () => decide(false)), button('接受约定', () => decide(true)));
    inline.append(copy, controls);
  }
  function sync() {
    if (!appointmentButton) return;
    void refreshInline().catch(error => { if (inlineOwner === active()?.id && isAvailable()) console.warn('约定读取失败', error.message); });
    appointmentButton.hidden = !isAvailable();
    if (panel?.open && (!isAvailable() || active()?.id !== panelOwner)) panel.close();
  }
  function openSession(sessionId) {
    const target = state.sessions.find(item => item.id === sessionId);
    if (!target || (target.mode === lifetimeMode.id && !state.builtinPlugins.lifetime)) return;
    const previous = active();
    if (previous) previous.draft = $('#prompt').value;
    state.settings.taskMode = target.mode;
    state.activeSessionId = target.id;
    delete target.archivedAt;
    showSessionList(); renderActive(); scheduleSave();
  }
  function receive(event) {
    if (!loaded) return;
    if (event.kind === 'session') {
      state.appointmentRevision = Math.max(state.appointmentRevision || 0, event.revision);
      if (!state.sessions.some(item => item.id === event.session.id)) state.sessions.unshift(event.session);
      renderSessions();
    } else if (event.kind === 'open') {
      openSession(event.sessionId);
    } else if (event.kind === 'ready') {
      showFulfillment(event);
    } else if (event.kind === 'change' && (!event.sessionId || active()?.id === event.sessionId)) {
      sync();
      if (isAvailable() && panel?.open && panel.dataset.appointmentList) void openList(panelOwner).catch(showError);
    }
  }
  function showFulfillment({ sessionId, title, theme, layout }) {
    const host = node('aside', '', 'appointment-fulfillment');
    host.setAttribute('role', 'status');
    host.dataset.theme = theme || 'default';
    host.dataset.layout = layout || 'compact';
    const body = node('div', '', 'appointment-fulfillment-copy');
    body.append(node('strong', '约定已履行'));
    if (title) body.append(node('span', title));
    const dismiss = () => { clearTimeout(timer); host.remove(); };
    const close = button('关闭', dismiss);
    const open = button('打开会话', () => { openSession(sessionId); dismiss(); });
    const actions = node('div', '', 'appointment-fulfillment-actions');
    actions.append(open, close);
    host.append(body, actions);
    const stack = $('#appointmentFulfillments');
    if (stack.children.length >= 3) stack.firstElementChild.remove();
    stack.append(host);
    const timer = setTimeout(dismiss, 15000);
  }
  function initialize() {
    const fulfillments = node('div', '', 'appointment-fulfillments');
    fulfillments.id = 'appointmentFulfillments';
    $('#app').append(fulfillments);
    appointmentButton = button('', () => command('list'), 'icon-btn appointment-button');
    appointmentButton.title = '约定'; appointmentButton.setAttribute('aria-label', '约定');
    appointmentButton.innerHTML = icon('handshake');
    inline = node('aside', '', 'appointment-inline appointment-card');
    inline.hidden = true;
    inline.setAttribute('aria-label', '新的约定提议');
    $('#prompt').closest('.composer-wrap').prepend(inline);
    $('#prompt').closest('.composer').querySelector('.composer-controls').prepend(appointmentButton);
    window.addEventListener('ui-plugins-applied', ({ detail }) => {
      if (!loaded) return;
      state.builtinPlugins = { appointments: detail.includes(lifetimeMode.appointmentPlugin), lifetime: detail.includes(lifetimeMode.lifetimePlugin) };
      if (!state.builtinPlugins.lifetime && active()?.mode === lifetimeMode.id) window.modeSwitcher.select('work');
      sync();
    });
    api.onAppointment?.(receive);
    sync();
  }
  window.appointmentUI = { initialize, isAvailable, sync, command, openForm, openList };
})();
