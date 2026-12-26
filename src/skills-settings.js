'use strict';
// Installed Skills, editing, and creation outside of chat.
(() => {
  const editorExits = new WeakMap();
  function withEditorExit(next) {
    const exit = editorExits.get(document.getElementById('skillEditor'));
    return exit ? exit(next) : next();
  }
  const search = (id, placeholder) => `<label class="skills-search">${icon('search')}<input id="${id}" type="search" data-field-shell placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off"></label>`;
  const button = (glyph, label, { primary = false, attributes = '', type = 'button' } = {}) => `<button type="${type}" class="skills-button${primary ? ' is-primary' : ''}" ${attributes}>${icon(glyph)}<span>${label}</span></button>`;
  const matches = (item, query) => `${item.name} ${item.description || ''} ${i18n.translate(item.description) || ''} ${item.source || ''}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  const report = error => i18n.translate(error?.message || '操作失败，请重试。');
  const identity = item => window.extensionSettingsUI.identity(item, 'skills');
  const message = (text, error = false) => `<p class="skills-message${error ? ' is-error' : ''}" role="${error ? 'alert' : 'status'}">${escape(text)}</p>`;

  function render(pane, options = {}) {
    const priorActions = window.extensionSettingsUI.headerFor(pane)?.querySelector('.extension-settings-header-actions');
    priorActions?.remove();
    pane.replaceChildren();
    const home = document.createElement('section');
    home.id = 'skillHome'; home.className = 'skills-home';
    pane.append(home);
    home.innerHTML = `
      <header class="skills-upload">
        <div class="skills-upload-copy"><span class="skills-upload-icon" aria-hidden="true">${icon('upload')}</span><div><h5>上传你的Skills</h5><p>导入 SKILL.md 或包含配套资源的文件夹。</p></div></div>
        <div class="skills-actions">
          ${button('upload', '上传', { attributes: 'id="importExtension" aria-haspopup="menu" aria-expanded="false"' })}
          ${button('plus', '新建', { primary: true, attributes: 'id="newSkill" aria-label="新建 Skill"' })}
        </div>
      </header>
      <button type="button" id="openSkillsMarket" class="skills-market-entry" aria-label="Skills 市场" aria-describedby="skillsMarketEntryNote">
        <span class="skills-symbol" aria-hidden="true">${window.extensionArt.tile('market')}</span><span class="skills-copy"><strong>Skills 市场</strong><small id="skillsMarketEntryNote">浏览可安装的 Skills。</small></span>
        <span class="skills-market-chevron" aria-hidden="true">${icon('chevron-right')}</span>
      </button>
      <section class="skills-library" aria-labelledby="skillsLibraryTitle">
        <header class="skills-library-header"><h5 id="skillsLibraryTitle">已安装 <span id="skillsCount" class="skills-count"></span></h5>${search('skillsSearch', '搜索已安装的 Skills')}</header>
        <p id="skillsStatus" class="skills-message" role="status" hidden></p>
        <div id="skillsInstalled" class="extension-card-grid">${message('正在读取 Skills…')}</div>
      </section>`;
    const get = selector => home.querySelector(selector);
    const upload = get('#importExtension'), add = get('#newSkill');
    const installed = get('#skillsInstalled'), filter = get('#skillsSearch'), status = get('#skillsStatus');
    const marketEntry = get('#openSkillsMarket');
    const initialFocus = document.activeElement;
    let items = null, recall = options.focus;
    filter.value = options.query || '';
    const focusControl = recall && get(`#${CSS.escape(recall)}`);
    if (focusControl) { focusControl.focus(); recall = null; }
    function feedback(text = '', error = false) {
      status.hidden = !text;
      status.classList.toggle('is-error', error);
      status.setAttribute('role', error ? 'alert' : 'status');
      status.textContent = text;
    }
    function returnOptions(focus = add.id) { return { ...options, focus, query: filter.value, message: '' }; }
    function paintInstalled() {
      if (!items) return;
      const found = items.filter(item => matches(item, filter.value));
      get('#skillsCount').textContent = filter.value.trim() ? `${found.length} / ${items.length}` : `${items.length}`;
      installed.innerHTML = found.map(item => `<article class="skills-row extension-card" data-skill-id="${escape(item.id)}" data-enabled="${item.enabled !== false}">
        <div class="extension-card-info">${identity(item)}</div><div class="skills-row-actions extension-card-actions">
          <button type="button" data-skill-enabled data-enabled="${item.enabled !== false}" aria-pressed="${item.enabled !== false}" class="skills-toggle" aria-label="${item.enabled === false ? '启用' : '停用'} Skill：${escape(item.name)}" title="${item.enabled === false ? '启用' : '停用'}">${item.enabled === false ? '启用' : '停用'}</button>
          <button type="button" data-skill-edit class="skills-icon-button" aria-label="编辑 Skills：${escape(item.name)}" title="编辑 Skills">${icon('pencil')}</button>
          <button type="button" data-skill-delete class="skills-icon-button is-danger" aria-label="删除 Skills：${escape(item.name)}" title="删除 Skills">${icon('trash-2')}</button>
        </div></article>`).join('') || message(filter.value.trim() ? '没有匹配的 Skills' : '还没有 Skills。可以上传、创建，或从市场安装。');
      const itemsById = new Map(found.map(item => [item.id, item]));
      for (const row of installed.querySelectorAll('[data-skill-id]')) {
        const item = itemsById.get(row.dataset.skillId);
        if (Object.hasOwn(item, 'rating')) {
          row.querySelector('.skills-row-actions').prepend(window.extensionSettingsUI.ratingButton(home, item));
        }
      }
      icons();
    }
    async function loadInstalled() {
      try {
        const [result, catalog] = await Promise.all([api.listExtensions(), api.skills.market().catch(() => [])]);
        if (!home.isConnected) return;
        const ratings = new Map(catalog.map(item => [item.id, item.rating]));
        items = result.filter(item => item.kind === 'skills').map(item => ratings.has(item.id) ? { ...item, rating: ratings.get(item.id) } : item);
        // Latest local additions are easier to find; retain the bundled catalog order.
        const isLocal = item => item.source === '本地创建' || item.source === '用户导入';
        items = [...items.filter(isLocal).reverse(), ...items.filter(item => !isLocal(item))];
        paintInstalled();
        if (recall) {
          const focus = recall; recall = null;
          if ([initialFocus, document.body, upload].includes(document.activeElement)) {
            const row = installed.querySelector(`[data-skill-id="${CSS.escape(focus)}"]`);
            if (row) { row.scrollIntoView({ block: 'nearest' }); row.querySelector('[data-skill-edit]').focus({ preventScroll: true }); }
            else get(`#${CSS.escape(focus)}`)?.focus({ preventScroll: true });
          }
        }
      } catch (error) {
        if (!home.isConnected) return;
        items = null;
        get('#skillsCount').textContent = '';
        installed.innerHTML = message(report(error), true) + button('refresh-cw', '重试', { attributes: 'data-skill-retry' });
        icons();
      }
    }
    async function importChoice(kind) {
      upload.disabled = true;
      try {
        const item = await api.skills.import(kind);
        if (!home.isConnected) return;
        if (item) {
          filter.value = '';
          recall = item.id;
          feedback('已上传 Skill。');
          await loadInstalled();
          window.marketplace?.refresh();
        }
      } catch (error) { if (home.isConnected) feedback(report(error), true); }
      finally {
        upload.disabled = false;
        if (home.isConnected && !home.contains(document.activeElement)) upload.focus({ preventScroll: true });
      }
    }
    upload.onclick = () => window.extensionSettingsUI.menu(home, upload, [
      { label: '选择 SKILL.md', icon: 'file-text', run: () => importChoice('file') },
      { label: '选择 Skills 文件夹', icon: 'folder-open', run: () => importChoice('directory') },
    ]);
    add.onclick = () => create(returnOptions());
    filter.oninput = paintInstalled;
    marketEntry.onclick = () => openMarketplace('skills');
    installed.onclick = async event => {
      const control = event.target.closest('button');
      if (!control || control.disabled) return;
      if ('skillRetry' in control.dataset) { await loadInstalled(); return; }
      const item = items?.find(item => item.id === control.closest('[data-skill-id]')?.dataset.skillId);
      if (!item) return;
      if ('skillEnabled' in control.dataset) {
        const enabled = item.enabled === false;
        control.disabled = true;
        control.setAttribute('aria-busy', 'true');
        try {
          await api.skills.setEnabled(item.id, enabled);
          item.enabled = enabled;
          paintInstalled();
          feedback(`${item.name} · ${enabled ? '已启用' : '已停用'}`);
          installed.querySelector(`[data-skill-id="${CSS.escape(item.id)}"] [data-skill-enabled]`)?.focus({ preventScroll: true });
        } catch (error) { if (home.isConnected) feedback(report(error), true); }
        finally { control.disabled = false; control.removeAttribute('aria-busy'); }
        return;
      }
      if ('skillEdit' in control.dataset) { await edit(pane, item, returnOptions(item.id)); return; }
      if (!('skillDelete' in control.dataset)) return;
      control.disabled = true;
      try {
        const bundled = item.id.startsWith('skills/aelunae/');
        if (!await appConfirm({ title: '删除 Skills？', message: bundled ? '此操作会移除 Skill 和本地修改。可从市场重新安装官方原版。' : '此操作会从本机删除该 Skill，无法撤销。', accept: '删除', icon: 'trash-2' })) return;
        await api.skills.remove(item.id);
        window.marketplace?.refresh();
        if (!home.isConnected) return;
        feedback('已删除 Skill。');
        recall = filter.id;
        await loadInstalled();
      } catch (error) { if (home.isConnected) feedback(report(error), true); }
      finally { control.disabled = false; }
    };
    if (options.message) feedback(options.message);
    icons();
    void loadInstalled();
  }

  function edit(pane, item, options) {
    const editor = document.createElement('section'); editor.id = 'skillEditor'; editor.className = 'skills-editor';
    pane.replaceChildren(editor);
    editor.innerHTML = `
      <header class="skills-editor-header">
        ${button('arrow-left', '返回 Skills', { attributes: 'id="skillEditorBack"' })}
        <div class="skills-editor-title">${identity(item)}<span class="skills-editor-mode">编辑 Skills</span></div>
      </header>
      <form class="skills-editor-form">
        <label for="skillDocument"><strong translate="no">SKILL.md</strong><small>可修改 YAML 头部的 name、description，以及 Markdown 正文。</small></label>
        <textarea id="skillDocument" spellcheck="false" required disabled></textarea>
        <p class="skills-message" role="status">正在读取 SKILL.md…</p>
        <details class="skills-editor-resources" hidden><summary>配套资源</summary><ul translate="no"></ul></details>
        <footer><button type="button" class="skills-button" id="skillEditCancel">取消</button>${button('check', '保存', { primary: true, type: 'submit', attributes: 'disabled' })}</footer>
      </form>`;
    const back = editor.querySelector('#skillEditorBack'), cancel = editor.querySelector('#skillEditCancel');
    const form = editor.querySelector('form'), save = form.querySelector('[type=submit]');
    const input = form.querySelector('textarea'), status = form.querySelector('[role=status]');
    let original = '', confirming = false;
    function feedback(text, error = false) {
      status.textContent = text; status.hidden = !text;
      status.classList.toggle('is-error', error);
      status.setAttribute('role', error ? 'alert' : 'status');
    }
    editorExits.set(editor, next => {
      if (input.readOnly || confirming) return;
      if (input.disabled || input.value === original) return next();
      confirming = true;
      return appConfirm({ title: '放弃未保存的修改？', message: '离开后，本次对 SKILL.md 的修改不会保存。', accept: '放弃修改' }).then(discard => {
        if (!editor.isConnected) return;
        if (!discard) { input.focus({ preventScroll: true }); return; }
        original = input.value;
        return next();
      }).finally(() => { confirming = false; });
    });
    const leave = () => withEditorExit(() => render(pane, options));
    back.onclick = cancel.onclick = leave;
    form.onsubmit = async event => {
      event.preventDefault();
      if (save.disabled) return;
      const text = input.value;
      input.readOnly = true; save.disabled = back.disabled = cancel.disabled = true;
      feedback('正在保存 Skill…');
      try {
        await api.skills.save(item.id, text);
        if (editor.isConnected) render(pane, { ...options, query: '', message: '已保存 Skill。' });
      } catch (error) { if (editor.isConnected) feedback(report(error), true); }
      finally { input.readOnly = false; save.disabled = back.disabled = cancel.disabled = false; }
    };
    editor.onkeydown = event => {
      if (event.key === 'Escape' && !event.defaultPrevented && !back.disabled) { event.preventDefault(); event.stopPropagation(); void leave(); }
      if (event.key.toLowerCase() === 's' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.stopPropagation(); if (!save.disabled) form.requestSubmit(save); }
    };
    icons();
    const scroll = pane.closest('.settings-content');
    if (scroll) scroll.scrollTop += editor.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 18;
    back.focus({ preventScroll: true });
    api.extensionDetail(item.id).then(detail => {
      if (!editor.isConnected) return;
      input.value = detail.content;
      original = input.value;
      input.disabled = save.disabled = false;
      feedback('');
      const resources = (detail.files || []).filter(file => file !== 'SKILL.md');
      const files = editor.querySelector('.skills-editor-resources');
      if (resources.length) { files.hidden = false; files.querySelector('ul').innerHTML = resources.map(path => `<li>${escape(path)}</li>`).join(''); }
      if (document.activeElement === back) input.focus({ preventScroll: true });
    }).catch(error => { if (editor.isConnected) feedback(report(error), true); });
  }

  function create(options) {
    if (document.getElementById('skillCreation') || window.characterCreation?.active) return;
    const root = document.createElement('section'); root.id = 'skillCreation'; root.className = 'skill-creation';
    root.setAttribute('role', 'region'); root.setAttribute('aria-labelledby', 'skillCreationTitle');
    root.innerHTML = `
      <header class="skill-creation-bar"><span class="skill-creation-mode" translate="no">${icon('sparkles')}<span>Task</span></span>${button('arrow-left', '返回 Skills', { attributes: 'id="skillCreateBack"' })}</header>
      <div class="skill-creation-heading"><h1 id="skillCreationTitle" tabindex="-1">输入你想创建的Skills</h1></div>
      <form class="skill-creation-composer">
        <div class="skill-creation-field">
          <textarea id="skillCreatePrompt" aria-label="Skills 创建要求" placeholder="描述这个 Skill 适合什么任务，以及希望它怎么做…" required rows="3" maxlength="6000"></textarea>
          <div class="skill-creation-actions"><span class="skill-creation-model">${icon('sparkles')}<span>主模型</span></span>${button('arrow-up', '创建', { primary: true, type: 'submit' })}</div>
        </div>
        <p class="skills-message" role="status" hidden></p>
      </form>`;
    closeSettings();
    const previousFocus = document.activeElement;
    const shell = document.getElementById('workspaceShell');
    const blocked = [shell, document.querySelector('.titlebar')].filter(Boolean).map(node => [node, node.inert]);
    for (const [node] of blocked) node.inert = true;
    document.getElementById('app').append(root);
    const back = root.querySelector('#skillCreateBack'), form = root.querySelector('form'), input = form.querySelector('textarea');
    const send = form.querySelector('[type=submit]'), status = form.querySelector('[role=status]');
    let pending = null, closing = false;
    function feedback(text, error = false) {
      status.textContent = text; status.hidden = !text; status.classList.toggle('is-error', error);
      status.setAttribute('role', error ? 'alert' : 'status');
    }
    function finish(item) {
      if (!root.isConnected) return;
      root.remove();
      for (const [node, inert] of blocked) node.inert = inert;
      previousFocus?.focus({ preventScroll: true });
      options.onReturnFromCreation(item ? { query: '', focus: item.id, message: '已创建 Skill。' } : { query: options.query, focus: options.focus });
    }
    back.onclick = async () => {
      if (closing) return;
      if (!pending) { finish(); return; }
      const request = pending;
      closing = true; back.disabled = true;
      try {
        if (await api.skills.cancel(request)) finish();
        else if (root.isConnected && pending === request) feedback('正在保存 Skill…');
      } catch (error) { if (root.isConnected && pending === request) feedback(report(error), true); }
      finally {
        back.disabled = false; closing = false;
        if (root.isConnected && document.activeElement === document.body) input.focus({ preventScroll: true });
      }
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (pending || closing) return;
      const prompt = input.value.trim();
      if (!prompt) { input.focus(); return; }
      pending = crypto.randomUUID(); send.disabled = input.readOnly = true;
      input.focus({ preventScroll: true });
      feedback('主模型正在创建 Skill…');
      try { finish(await api.skills.create(pending, prompt)); }
      catch (error) { if (root.isConnected) { feedback(report(error), true); input.focus({ preventScroll: true }); } }
      finally { pending = null; send.disabled = input.readOnly = false; }
    };
    root.onkeydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); back.click(); }
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && event.target === input) { event.preventDefault(); if (!pending) form.requestSubmit(send); }
      if (event.code === 'Space' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.stopPropagation(); }
    };
    icons(); input.focus();
  }

  window.skillsSettings = { render, withEditorExit };
})();
