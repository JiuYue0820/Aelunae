'use strict';
window.sessionGroupsPage = (() => {
  const read = () => state.settings.sessionGroups;
  const action = (label, glyph, run, variant) => settingsUI.action(label, run, { icon: glyph, variant });
  let writePending = false;

  async function commit(next, removedId) {
    if (writePending) return false;
    const previous = read();
    const migrated = removedId ? state.sessions.filter(session => session.mode === removedId) : [];
    const selected = state.settings.taskMode;
    const recent = state.settings.modeSessions;
    const updateMode = selected === removedId;
    const recentNext = removedId ? { ...recent } : recent;
    if (removedId) {
      delete recentNext[removedId];
      if (updateMode) recentNext.work = state.activeSessionId;
      migrated.forEach(session => { session.mode = 'work'; });
      if (updateMode) state.settings.taskMode = 'work';
      state.settings.modeSessions = recentNext;
    }
    state.settings.sessionGroups = next;
    writePending = true;
    try { await persist(); }
    catch (error) {
      state.settings.sessionGroups = previous;
      migrated.forEach(session => { session.mode = removedId; });
      if (removedId) { state.settings.taskMode = selected; state.settings.modeSessions = recent; }
      throw error;
    } finally { writePending = false; }
    modeSwitcher.sync(); renderSessions();
    return true;
  }

  function render(host, focusId = '') {
    host.innerHTML = '<div class="skills-home" id="settingsSessionGroups"></div>';
    const home = host.firstElementChild;
    const create = action('新建会话组', 'plus', () => { if (!writePending) editor(host); }, 'primary'); create.id = 'newSessionGroup';
    const ai = action('AI 创建会话组', 'sparkles', () => { if (!writePending) editor(host, null, true); }); ai.id = 'draftSessionGroup';
    create.disabled = ai.disabled = read().length >= taskModes.limits.count;
    settingsLibrary.heading(home, 'messages-square', '预制会话组', '每个会话组有独立的历史和基础提示词。', [create, ai]);
    const presets = settingsUI.section(home, { title: '内置会话组', card: false });
    for (const mode of taskModes.definitions) {
      const row = settingsLibrary.row({ glyph: mode.icon, name: mode.label, detail: mode.description, literal: false });
      row.querySelector('strong').translate = false;
      presets.append(row);
    }
    const custom = settingsUI.section(home, { title: '自定义会话组', note: read().length ? '' : '还没有自定义会话组。', card: false });
    for (const group of read()) {
      const row = settingsLibrary.row({ glyph: 'messages-square', name: group.name, detail: group.description || group.prompt });
      row.dataset.sessionGroupId = group.id;
      const actions = row.lastElementChild;
      actions.append(
        button('pencil', '编辑会话组', () => { if (!writePending) editor(host, group); }),
        button('trash-2', '删除会话组', async () => {
          if (writePending || !await appConfirm({ title: '删除会话组？', message: '组内会话将移至 Work，不会删除聊天记录。', accept: '删除会话组', icon: 'trash-2' })) return;
          try { if (await commit(read().filter(item => item.id !== group.id), group.id) && home.isConnected) render(host, 'newSessionGroup'); }
          catch (error) { notice(error.message, true); }
        }),
      );
      custom.append(row);
    }
    icons();
    if (focusId) (document.getElementById(focusId) || home.querySelector(`[data-session-group-id="${focusId}"] button`) || create).focus({ preventScroll: true });
  }

  function editor(host, existing, startWithAI = false) {
    const initial = existing || { name: '', description: '', prompt: '' };
    const limits = taskModes.limits;
    host.innerHTML = `<section class="skills-editor" id="sessionGroupEditor" aria-labelledby="groupEditorTitle">
      <div class="subpage-header"><button class="icon-btn" type="button" id="sessionGroupBack" aria-label="返回会话组列表">${icon('arrow-left')}</button><strong id="groupEditorTitle">${existing ? '编辑会话组' : '新建会话组'}</strong></div>
      ${startWithAI ? `<div id="sessionGroupAi"><label class="field">会话组需求<textarea id="groupRequest" maxlength="4000" rows="3" placeholder="例如：整理读书笔记，最后附上待核实的问题"></textarea></label><div class="form-actions"><button type="button" class="command" id="generateSessionGroup">${icon('sparkles')}<span>生成草稿</span></button><button type="button" class="command" id="stopSessionGroupDraft" hidden>停止生成</button></div></div>` : ''}
      <form class="rule-editor" id="sessionGroupForm" novalidate>
        <label class="field">会话组名称<input id="groupName" maxlength="${limits.name}" value="${escape(initial.name)}" required></label>
        <label class="field">描述（可选）<input id="groupDescription" maxlength="${limits.description}" value="${escape(initial.description)}"></label>
        <label class="field">基础提示词<textarea id="groupPrompt" maxlength="${limits.prompt}" rows="8" required>${escape(initial.prompt)}</textarea></label>
        <div class="form-actions"><button class="command" id="saveSessionGroup" type="submit">${icon('check')}<span>保存会话组</span></button><button type="button" class="command" id="cancelSessionGroup">取消</button></div>
      </form>
      <p class="form-status" id="sessionGroupStatus" role="status"></p>
    </section>`;
    const view = host.firstElementChild, at = id => view.querySelector('#' + id);
    const form = at('sessionGroupForm'), name = at('groupName'), description = at('groupDescription'), prompt = at('groupPrompt');
    const request = at('groupRequest'), generate = at('generateSessionGroup'), stop = at('stopSessionGroupDraft');
    const status = at('sessionGroupStatus'), save = at('saveSessionGroup');
    let draftRequest, saving = false;
    settingsUI.fieldRows(form, {
      groupName: '此名称会显示在会话组切换菜单里。',
      groupPrompt: '只应用于这个会话组，不会修改全局规则或工具权限。',
    });
    const dirtyFields = () => name.value !== initial.name || description.value !== initial.description || prompt.value !== initial.prompt;
    const setDraftBusy = value => {
      if (!generate) return;
      generate.disabled = request.readOnly = value; stop.hidden = !value;
      save.disabled = name.readOnly = description.readOnly = prompt.readOnly = value;
    };
    const cancelDraft = () => {
      if (!draftRequest) return;
      const id = draftRequest; draftRequest = null;
      void api.sessionGroups.cancelDraft(id).catch(() => {});
      setDraftBusy(false);
    };
    const leave = settingsLibrary.guard(view, { dirty: () => dirtyFields() || Boolean(request?.value.trim()), busy: () => saving, onLeave: cancelDraft });
    const toList = id => { render(host, id || existing?.id || (startWithAI ? 'draftSessionGroup' : 'newSessionGroup')); };
    at('sessionGroupBack').onclick = at('cancelSessionGroup').onclick = () => leave(() => toList());
    if (generate) {
      stop.onclick = () => { cancelDraft(); status.textContent = '已停止生成会话组草稿。'; request.focus(); };
      generate.onclick = async () => {
        if (draftRequest || saving) return;
        const input = request.value.trim();
        if (!input) { status.textContent = '请填写有效的会话组需求。'; request.focus(); return; }
        if (dirtyFields() && !await appConfirm({ title: '替换会话组草稿？', message: '新生成的草稿将替换当前表单内容。', accept: '生成草稿', danger: false })) return;
        if (!view.isConnected || draftRequest || saving) return;
        const id = draftRequest = crypto.randomUUID();
        setDraftBusy(true); status.textContent = '正在生成会话组草稿…';
        try {
          const draft = await api.sessionGroups.draft(id, input);
          if (draftRequest !== id || !view.isConnected) return;
          setDraftBusy(false);
          name.value = draft.name; description.value = draft.description; prompt.value = draft.prompt;
          status.textContent = '草稿已生成。你可以修改，保存后才会生效。';
          name.focus();
        } catch (error) { if (draftRequest === id && view.isConnected) status.textContent = i18n.translate(error.message); }
        finally { if (draftRequest === id) { draftRequest = null; setDraftBusy(false); } }
      };
    }
    form.onsubmit = async event => {
      event.preventDefault();
      if (saving || draftRequest || writePending) return;
      const fields = taskModes.fields({ name: name.value, description: description.value, prompt: prompt.value });
      if (!fields) { status.textContent = '请填写会话组名称和基础提示词。'; (name.value.trim() ? prompt : name).focus(); return; }
      const item = { id: existing?.id || 'group-' + crypto.randomUUID(), ...fields };
      const next = existing ? read().map(group => group.id === item.id ? item : group) : [...read(), item];
      if (next.length > limits.count) { status.textContent = '自定义会话组数量已达上限。'; return; }
      if (taskModes.normalizeGroups(next, { migrateWork: false }).length !== next.length) {
        status.textContent = '已存在同名会话组。'; name.focus(); return;
      }
      saving = save.disabled = true;
      if (generate) generate.disabled = true;
      name.readOnly = description.readOnly = prompt.readOnly = true;
      try { if (await commit(next) && view.isConnected) { toList(item.id); notice('会话组已保存'); } }
      catch (error) { status.textContent = error.message; }
      finally { saving = save.disabled = false; if (generate) generate.disabled = false; name.readOnly = description.readOnly = prompt.readOnly = false; }
    };
    $('.settings-content').scrollTop = 0;
    icons(); (request || name).focus();
  }

  return { render };
})();
