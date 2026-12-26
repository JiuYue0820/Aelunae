'use strict';
// Settings page: 规则. Users keep their own standing instructions here, grouped
// by category and individually pausable; enabled rules ride along in the agent
// system prompt (see src/rules.js).
(() => {
  const categoryOf = id => RULE_CATEGORIES.find(item => item.id === id) || RULE_CATEGORIES.at(-1);
  const read = () => normalizeRules(state.settings.rules);
  let writePending = false;

  // Headless push of the new list: keeps ordering rules in one place without
  // touching the credential-owning provider records in the main process.
  async function commit(next) {
    if (writePending) throw new Error('请等待当前保存完成。');
    if (next.length > 200) throw new Error('规则数量已达上限。');
    const previous = state.settings.rules;
    state.settings.rules = next;
    writePending = true;
    try { await persist(); }
    catch (error) { state.settings.rules = previous; throw error; }
    finally { writePending = false; }
  }

  function stamp(rule) { return { ...rule, updatedAt: new Date().toISOString() }; }

  function editor(body, existing, done) {
    if (writePending) return;
    const draft = existing || { category: 'reply', title: '', content: '', enabled: true };
    body.innerHTML = '';
    const host = document.createElement('section');
    host.className = 'skills-editor';
    host.innerHTML = `<div class="subpage-header"><button class="icon-btn" id="ruleBack" title="返回规则列表" aria-label="返回规则列表">${settingsUI.glyph('arrow-left')}</button><strong>${existing ? '编辑规则' : '新建规则'}</strong></div>`;
    body.append(host);

    const card = document.createElement('form');
    card.className = 'rule-editor';
    card.innerHTML = `
      <label class="field">标题<input id="ruleTitle" maxlength="120" placeholder="例如：先给结论" value="${settingsUI.html(draft.title)}"></label>
      <label class="field">分类<select id="ruleCategory" aria-label="规则分类">${RULE_CATEGORIES.map(item => `<option value="${item.id}"${item.id === draft.category ? ' selected' : ''}>${settingsUI.html(item.seed)}</option>`).join('')}</select></label>
      <label class="field">规则内容<textarea id="ruleContent" maxlength="4000" placeholder="用一句或几句话描述你希望 AI 长期遵守的做法">${settingsUI.html(draft.content)}</textarea></label>
      <div class="form-actions"><button class="command" id="saveRule" type="submit">${settingsUI.glyph('check')}${existing ? '保存规则' : '添加规则'}</button><button class="command" id="cancelRule" type="button">取消</button></div>
      <p class="form-status" id="ruleStatus" role="status"></p>`;
    host.append(card);
    settingsUI.fieldRows(card, {
      ruleTitle: '为这条规则取一个方便查找的名字。',
      ruleCategory: '用于整理规则，不会改变规则的优先级。',
      ruleContent: '描述你希望助手在每次对话中遵循的做法。',
    });

    const titleInput = card.querySelector('#ruleTitle'), contentInput = card.querySelector('#ruleContent'), categoryInput = card.querySelector('#ruleCategory');
    const save = card.querySelector('#saveRule');
    const leave = settingsLibrary.guard(host, {
      dirty: () => titleInput.value !== draft.title || contentInput.value !== draft.content || categoryInput.value !== draft.category,
      busy: () => save.disabled,
    });
    host.querySelector('#ruleBack').onclick = card.querySelector('#cancelRule').onclick = () => leave(() => done(draft.id || 'newRule'));
    card.onsubmit = async event => {
      event.preventDefault();
      if (save.disabled || writePending) return;
      const status = card.querySelector('#ruleStatus');
      const title = titleInput.value.trim(), content = contentInput.value.trim();
      if (!content) { status.textContent = '请填写规则内容。'; contentInput.focus(); return; }
      const item = stamp({ id: draft.id || crypto.randomUUID(), title, content, category: categoryInput.value, enabled: draft.enabled !== false });
      const rules = read();
      // Preserve the precedence order when editing an existing rule.
      const next = draft.id ? rules.map(rule => rule.id === item.id ? item : rule) : [...rules, item];
      save.disabled = titleInput.readOnly = contentInput.readOnly = categoryInput.disabled = true;
      try { await commit(next); if (host.isConnected) done(item.id); notice('规则已保存'); }
      catch (error) { status.textContent = error.message; }
      finally { save.disabled = titleInput.readOnly = contentInput.readOnly = categoryInput.disabled = false; }
    };
    $('.settings-content').scrollTop = 0;
    icons(); titleInput.focus();
  }

  function list(body, focusId = '', focusControl = 'button') {
    const rules = read();
    body.innerHTML = '<div class="skills-home"></div>';
    const home = body.firstElementChild;
    const showList = id => list(body, id);
    const create = settingsUI.action('新建规则', () => editor(body, null, showList), { icon: 'plus', variant: 'primary', title: '新建规则' });
    create.id = 'newRule';
    create.disabled = rules.length >= 200;
    settingsLibrary.heading(home, 'list-checks', '自定义 AI 规则', '已启用的规则应用于所有会话组；越靠下的规则优先级越高。', [create]);
    const section = settingsUI.section(home, { title: '我的规则', icon: 'list-checks', card: false, note: rules.length ? '' : '还没有规则。可以从下面的模板开始，或新建一条。' });
    const listHost = document.createElement('div');
    listHost.className = 'rule-list';
    section.append(listHost);
    const refresh = (id, control) => { if (listHost.isConnected) list(body, id, control); };

    for (const rule of rules) {
      const category = categoryOf(rule.category);
      const card = settingsLibrary.row({ glyph: category.icon, name: rule.title || rule.content.slice(0, 40) || '未命名规则', detail: rule.content });
      card.dataset.ruleId = rule.id;
      card.classList.add('rule-card');
      card.classList.toggle('off', !rule.enabled);
      const actions = card.lastElementChild;
      actions.append(
        settingsUI.switchInput({ checked: rule.enabled, label: rule.enabled ? '暂停这条规则' : '启用这条规则', onChange: async value => {
          try { await commit(read().map(item => item.id === rule.id ? stamp({ ...item, enabled: value }) : item)); refresh(rule.id, 'input'); }
          catch (error) { notice(error.message, true); refresh(rule.id, 'input'); }
        } }),
        (() => { const b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn'; b.title = '编辑规则'; b.setAttribute('aria-label', '编辑规则'); b.innerHTML = settingsUI.glyph('pencil'); b.onclick = () => editor(body, rule, showList); return b; })(),
        (() => { const b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn'; b.title = '删除规则'; b.setAttribute('aria-label', '删除规则'); b.innerHTML = settingsUI.glyph('trash-2'); b.onclick = async () => { if (!await appConfirm({ title: '删除规则？', message: `将删除“${rule.title || '未命名规则'}”。`, accept: '删除规则', icon: 'trash-2' })) return; try { await commit(read().filter(item => item.id !== rule.id)); refresh('newRule'); } catch (error) { notice(error.message, true); } }; return b; })(),
      );
      listHost.append(card);
    }
    const templates = settingsUI.section(home, { title: '模板', icon: 'sparkles', card: false, note: '点击即可加入，之后再按需要修改。' });
    const grid = document.createElement('div');
    grid.className = 'rule-list';
    for (const template of RULE_TEMPLATES) {
      const category = categoryOf(template.category);
      const card = document.createElement('article');
      card.className = 'rule-card setting-row';
      card.innerHTML = `<div class="rule-copy"><strong>${settingsUI.html(template.title)}</strong><p class="rule-text">${settingsUI.html(template.content)}</p><div class="rule-meta"><span class="settings-tag">${settingsUI.glyph(category.icon)}${settingsUI.html(category.seed)}</span></div></div><div class="rule-actions"></div>`;
      const actions = card.querySelector('.rule-actions');
      actions.append(settingsUI.action('添加', async () => {
        try {
          const existing = read();
          if (existing.some(item => item.title === template.title && item.content === template.content)) { notice('这条模板已经在列表里了'); return; }
          await commit([...existing, stamp({ id: crypto.randomUUID?.() || `rule-${Date.now()}`, title: template.title, content: template.content, category: template.category, enabled: true })]);
          refresh(); notice('已添加');
        } catch (error) { notice(error.message, true); }
      }, { icon: 'plus' }));
      grid.append(card);
    }
    templates.append(grid);
    icons();
    if (focusId) ([...listHost.children].find(row => row.dataset.ruleId === focusId)?.querySelector(focusControl) || create).focus({ preventScroll: true });
  }

  window.rulesPage = { render: (body, editId = '') => editId ? editor(body, read().find(item => item.id === editId), focusId => list(body, focusId)) : list(body) };
})();
