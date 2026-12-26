'use strict';
(() => {
  const titleOf = item => {
    const title = String(window.extensionSettingsUI.pluginName(item) || item.id);
    if (!title.startsWith('aelunae-')) return title;
    return title.slice(8).split('-').map(word => /^(json|mcp)$/.test(word) ? word.toUpperCase()
      : word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };
  // Keep user-authored listings intact. Bundled manifests use English
  // developer instructions, so give their Chinese storefront a short summary.
  const summaries = {
    'plugins/aelunae/selenodesigner': '从界面原型到演示文稿，设计并制作图形、动效和 3D 内容。',
    'plugins/aelunae/aelunae-appearance': '调整主题、背景和界面外观。',
    'plugins/aelunae/aelunae-computer-use': '查看窗口并操作 Windows 桌面。',
    'plugins/aelunae/aelunae-computer-use-linux': '查看窗口并操作 Linux X11 桌面。',
    'plugins/aelunae/aelunae-computer-use-macos': '通过辅助功能操作 macOS 桌面。',
    'plugins/aelunae/aelunae-context7': '查找软件库，阅读对应版本的技术文档。',
    'plugins/aelunae/aelunae-git-tools': '查看 Git 状态、提交历史和代码差异。',
    'plugins/aelunae/aelunae-json-tools': '校验、格式化 JSON，按路径查找数据。',
    'plugins/aelunae/aelunae-package-tools': '搜索 npm 软件包，查看已发布的版本。',
    'plugins/aelunae/aelunae-project-tools': '浏览项目目录，搜索并阅读文件。',
    'plugins/aelunae/aelunae-runtime-checks': '检查本地模型、音频输入和接口连接。',
    'plugins/aelunae/aelunae-web-search': '搜索网页，提取便于阅读的正文。',
    'skills/aelunae/aelunae-architecture': '梳理应用架构，记录各模块的职责和边界。',
    'skills/aelunae/aelunae-browser-automation': '操作网页、填写表单并记录结果。',
    'skills/aelunae/aelunae-code-review': '审查代码变更，检查回归和测试遗漏。',
    'skills/aelunae/aelunae-codebase-inspection': '从入口文件开始，了解项目结构和运行逻辑。',
    'skills/aelunae/aelunae-coding': '在现有项目中编写、调试和验证代码。',
    'skills/aelunae/aelunae-data-analysis': '分析表格数据，绘制统计图表，从不同维度比较结果并核对计算公式。',
    'skills/aelunae/aelunae-debugging': '排查运行卡顿、偶发故障和打包差异。',
    'skills/aelunae/aelunae-documents': '排版和导出 PDF、Word 报告及论文。',
    'skills/aelunae/aelunae-implementation': '按项目惯例实现需求，逐项核对验收条件。',
    'skills/aelunae/aelunae-mcp-development': '开发、集成及测试 MCP 服务与插件。',
    'skills/aelunae/aelunae-office': '生成并检查 Word 文档和 Excel 工作簿。',
    'skills/aelunae/aelunae-product-planning': '梳理产品想法，确定首版范围和验收标准。',
    'skills/aelunae/aelunae-security': '检查应用的权限、凭据和数据处理方式。',
    'skills/aelunae/aelunae-verification': '核对测试、扩展配置和界面运行结果。',
    'skills/aelunae/aelunae-web-extraction': '提取网页正文，整理为 Markdown 文件。',
    'skills/aelunae/aelunae-web-research': '对照多个网页来源，整理带出处的研究结果。',
    'skills/aelunae/aelunae-webapp-testing': '在浏览器中验证网页布局和交互。',
    'skills/aelunae/aelunae-windows-automation': '通过 MonthShare 操作 Windows 应用。'
  };
  const summary = item => i18n.language.startsWith('zh') && Object.hasOwn(summaries, item.id)
    ? summaries[item.id] : item.description;
  const installing = new Map();
  let panel, origin, detail;
  let tab = 'plugins', query = '', revision = 0;
  let items = [], library = [], loading = false, problem = false;
  const get = selector => panel.querySelector(selector);
  const visible = () => Boolean(panel && !panel.hidden);
  const rowFor = id => get(`[data-market-item="${CSS.escape(id)}"]`);
  const manage = () => showSettings(tab === 'plugins' ? PLUGINS_SETTINGS_PAGE : SKILLS_SETTINGS_PAGE);

  function initialize() {
    panel = $('#marketplace');
    panel.innerHTML = `<div class="market-inner">
      <header class="market-header">
        <button type="button" class="icon-btn market-back" aria-label="返回会话" title="返回会话">${icon('arrow-left')}</button>
        <h1 id="marketplace-title" tabindex="-1">扩展市场</h1>
        <label class="market-search">${icon('search')}<input type="search" aria-label="搜索市场" placeholder="搜索市场" autocomplete="off" spellcheck="false"></label>
        <button type="button" class="market-button" id="market-manage" aria-label="管理已安装">${icon('settings-2')}<span>管理已安装</span></button>
      </header>
      <div class="market-tabs" role="tablist" aria-label="扩展类型">
        <button type="button" id="market-tab-plugins" role="tab" data-market-tab="plugins" aria-controls="market-results">${window.extensionArt.tile('plugin')}<span>插件</span></button>
        <button type="button" id="market-tab-skills" role="tab" data-market-tab="skills" aria-controls="market-results" translate="no">${window.extensionArt.tile('skill')}<span>Skills</span></button>
      </div>
      <p class="market-feedback" role="status" hidden></p>
      <section id="market-results" role="tabpanel" tabindex="0"></section>
    </div>`;
    get('.market-back').onclick = () => close();
    window.extensionSettingsUI.bindSearch(get('.market-search input'), value => {
      query = value;
      paint();
    });
    get('#market-manage').onclick = manage;
    get('.market-tabs').onclick = event => {
      const id = event.target.closest('[data-market-tab]')?.dataset.marketTab;
      if (id) selectTab(id);
    };
    get('.market-tabs').onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 'plugins' : event.key === 'End' ? 'skills' : tab === 'plugins' ? 'skills' : 'plugins';
      selectTab(next);
      get(`#market-tab-${next}`).focus();
    };
  }

  function resetTab(id) {
    panel.scrollTop = 0;
    tab = id;
    query = '';
    get('.market-search input').value = '';
    feedback();
  }

  function open(section) {
    if (!panel) initialize();
    if (visible() && !section) return close();
    detail?.close(false);
    if (section === 'plugins' || section === 'skills') resetTab(section);
    if (!visible()) origin = document.activeElement;
    panel.hidden = false;
    panel.scrollTop = 0;
    feedback();
    $('#workspaceShell').dataset.marketOpen = 'true';
    $('#sidebarMarketplace').setAttribute('aria-current', 'page');
    for (const item of document.querySelectorAll('#drawer .session-open[aria-current]')) item.removeAttribute('aria-current');
    get('#marketplace-title').focus({ preventScroll: true });
    void load();
  }

  function close({ returnFocus = true } = {}) {
    if (!visible()) return false;
    revision++;
    detail?.close(false);
    get('[data-extension-settings-menu]:popover-open')?.hidePopover();
    get('.market-detail[open]')?.close();
    panel.hidden = true;
    delete $('#workspaceShell').dataset.marketOpen;
    $('#sidebarMarketplace').removeAttribute('aria-current');
    if (loaded) renderSessions();
    if (returnFocus) (origin?.isConnected ? origin : $('#sidebarMarketplace'))?.focus({ preventScroll: true });
    return true;
  }

  function selectTab(id) {
    if (tab === id) return;
    detail?.close(false);
    get('[data-extension-settings-menu]:popover-open')?.hidePopover();
    resetTab(id);
    void load();
  }

  function feedback(text = '', error = false) {
    const line = get('.market-feedback');
    line.textContent = text;
    line.hidden = !text;
    line.classList.toggle('is-error', error);
    line.setAttribute('role', error ? 'alert' : 'status');
  }

  async function catalog(source) {
    const plugins = source === 'plugins';
    const [extensions, local, directory] = await Promise.all([
      api.listExtensions(), plugins ? api.uiPlugins.list() : [],
      plugins ? api.uiPlugins.catalog() : api.skills.market()
    ]);
    const installed = new Map();
    for (const entry of [...local, ...extensions.filter(item => item.kind === source)]) {
      if (!installed.has(entry.id)) installed.set(entry.id, entry);
    }
    const available = new Map();
    for (const item of directory) {
      if (!item || typeof item.id !== 'string' || item.installed || item.builtin || installed.has(item.id)) continue;
      if (!available.has(item.id)) available.set(item.id, item);
    }
    return { items: [...available.values()], library: [...installed.values()] };
  }

  async function load() {
    const current = ++revision;
    const source = tab;
    const activeLoad = () => visible() && revision === current;
    items = []; library = [];
    problem = false;
    loading = true;
    paint();
    try {
      const writes = [...installing.values()];
      if (writes.length) await Promise.allSettled(writes);
      if (!activeLoad()) return;
      const result = await catalog(source);
      if (activeLoad()) ({ items, library } = result);
    } catch (error) {
      if (!activeLoad()) return;
      problem = true;
      feedback(error.message, true);
    } finally {
      if (activeLoad()) {
        loading = false;
        paint();
        if (detail && !problem) {
          const owned = library.find(item => item.id === detail.id);
          const item = owned || items.find(item => item.id === detail.id);
          if (item) detail.render(item, Boolean(owned));
          else detail.close();
        }
      }
    }
  }

  function paint() {
    if (!visible()) return;
    const target = get('#market-results');
    target.setAttribute('aria-labelledby', `market-tab-${tab}`);
    target.setAttribute('aria-busy', String(loading));
    for (const item of panel.querySelectorAll('[data-market-tab]')) {
      const selected = item.dataset.marketTab === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    }
    const search = query.trim().toLocaleLowerCase();
    const matches = item => [titleOf(item), item.name, summary(item), item.description, i18n.translate(item.description), item.id, item.author, item.source]
      .some(value => String(value || '').toLocaleLowerCase().includes(search));
    const available = items.filter(matches), installed = library.filter(matches);
    target.replaceChildren();
    if (loading || problem || (!available.length && !installed.length)) {
      const empty = document.createElement('div');
      empty.className = 'market-empty';
      const label = loading ? '正在读取市场…' : problem ? '暂时无法读取市场。' : search ? '没有匹配的扩展。'
        : tab === 'plugins' ? '暂无可安装的插件。' : '暂无可安装的 Skills。';
      empty.innerHTML = window.extensionArt.tile(search ? 'research' : 'market') + '<p>' + label + '</p>';
      if (problem) empty.append(button('refresh-cw', '重试', () => { feedback(); void load(); }));
      target.append(empty);
    } else {
      if (!search) target.append(showcase(available, installed));
      if (available.length) target.append(groupList(available, false));
      if (installed.length) target.append(groupList(installed, true));
    }
    icons();
  }

  function inspect(item, owned, trigger) {
    if (tab === 'skills') {
      if (!owned) return showDetails(item, tab, titleOf(item), trigger);
      return showSettings(SKILLS_SETTINGS_PAGE, undefined, { skillsLibrary: { focus: item.id, query: item.name } });
    }
    detail = window.pluginDetails.open({
      item, owned, trigger, list: get('.market-inner'), scroll: panel,
      download: () => install(item, 'plugins'), reload: load,
      onClose: () => { detail = null; },
    });
  }

  function showcase(available, installed) {
    const group = document.createElement('div');
    group.className = 'market-showcase';
    const picks = tab === 'plugins' ? ['selenodesigner', 'aelunae-appointments', 'aelunae-web-search']
      : ['aelunae-data-analysis', 'aelunae-coding', 'aelunae-documents'];
    const preferred = picks.map(key => installed.find(item => item.id === key || item.id === tab + '/aelunae/' + key)).filter(Boolean);
    const featured = [...new Set([...available, ...preferred, ...installed])].slice(0, 3);
    const unused = new Set(['build', 'design', 'research', 'workflow']);
    for (const item of featured) {
      const owned = installed.includes(item);
      const name = titleOf(item);
      const category = /design|appearance|palette|monthshare-draw/.test(item.id) ? 'design'
        : /research|web-|analysis|search/.test(item.id) ? 'research'
        : /appointment|flow|document|plan|memory|long-term/.test(item.id) ? 'workflow' : 'build';
      const art = tab === 'plugins' || unused.has(category) ? category : unused.values().next().value;
      unused.delete(art);
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'market-feature';
      tile.dataset.artwork = art;
      tile.innerHTML = `${window.extensionArt.categoryArtwork(art, item, tab)}
        <span class="market-feature-copy">
          <small>${owned ? '已安装' : '可安装'}</small>
          <strong translate="${window.extensionSettingsUI.hasLocalizedName(item) ? 'yes' : 'no'}">${escape(name)}</strong>
          <span class="market-summary">${escape(summary(item) || item.author || item.source || '')}</span>
          <span class="market-feature-link">${owned && tab === 'skills' ? '管理' : '查看详情'} ${icon('arrow-right')}</span>
        </span>`;
      tile.onclick = () => inspect(item, owned, tile);
      group.append(tile);
    }
    return group;
  }

  function groupList(entries, installed) {
    const group = document.createElement('section');
    group.className = 'market-group';
    const heading = document.createElement('h2');
    heading.innerHTML = `<span>${installed ? '已安装' : '可安装'}</span><small>${entries.length}</small>`;
    const list = document.createElement('div');
    list.className = 'market-grid extension-card-grid';
    for (const item of entries) list.append(card(item, tab, installed));
    group.append(heading, list);
    return group;
  }

  function card(item, source, installed) {
    const row = document.createElement('article');
    row.className = 'extension-card ' + (installed ? 'market-owned' : 'market-item');
    if (installed) row.dataset.marketOwned = item.id;
    else row.dataset.marketItem = item.id;
    const name = titleOf(item);
    const info = document.createElement('button');
    info.type = 'button';
    info.className = 'market-item-info extension-card-info';
    info.innerHTML = window.extensionSettingsUI.identity({ ...item, description: summary(item) }, source, name);
    info.onclick = () => inspect(item, installed, info);
    if (installed) {
      i18n.bindAttribute(info, 'title', () => i18n.translate(source === 'plugins' ? '查看详情' : '管理') + ' ' + titleOf(item));
      info.insertAdjacentHTML('beforeend', icon('chevron-right'));
      row.append(info);
      return row;
    }
    const actions = document.createElement('div');
    actions.className = 'extension-card-actions';
    if (source === 'skills') actions.append(window.extensionSettingsUI.ratingButton(panel, item));
    actions.append(installButton(item, source, name));
    row.append(info, actions);
    return row;
  }

  async function install(item, source) {
    const key = source + ':' + item.id;
    if (installing.has(key)) return installing.get(key);
    const write = source === 'skills' ? api.skills.install(item.id) : api.uiPlugins.install(item.id);
    installing.set(key, write);
    try { return await write; }
    finally { installing.delete(key); }
  }

  function installButton(item, source, name, dialog) {
    const key = source + ':' + item.id;
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'market-button market-item-action';
    control.innerHTML = `${icon('plus')}<span>安装</span>`;
    i18n.bindAttribute(control, 'aria-label', () => i18n.translate('安装') + ' ' + titleOf(item));
    control.disabled = installing.has(key);
    control.onclick = async () => {
      if (installing.has(key)) return;
      let installedSuccessfully = false;
      control.disabled = true;
      control.setAttribute('aria-busy', 'true');
      feedback();
      const message = dialog?.querySelector('.market-detail-error');
      if (message) message.hidden = true;
      try {
        await install(item, source);
        installedSuccessfully = true;
        if (!visible() || source !== tab) return;
        items = items.filter(entry => entry.id !== item.id);
        if (dialog?.open) dialog.close();
        feedback(i18n.translate(source === 'skills' ? '已安装 Skill。' : '已安装插件，可在设置中启用。'));
        paint();
        if (document.activeElement === document.body) get('.market-search input').focus({ preventScroll: true });
      } catch (error) {
        if (!visible() || source !== tab) return;
        if (dialog?.open) {
          message.textContent = error.message;
          message.hidden = false;
        } else feedback(error.message, true);
      } finally {
        control.disabled = false;
        control.removeAttribute('aria-busy');
        const replacement = source === tab && rowFor(item.id)?.querySelector('.market-item-action');
        if (replacement) replacement.disabled = false;
        if (installedSuccessfully) refresh();
      }
    };
    return control;
  }

  function showDetails(item, source, name, trigger) {
    const dialog = document.createElement('dialog');
    dialog.className = 'app-confirm market-detail';
    i18n.bindAttribute(dialog, 'aria-label', () => titleOf(item));
    dialog.innerHTML = `<header>${window.extensionArt.forItem(item, source)}<h2 translate="${window.extensionSettingsUI.hasLocalizedName(item) ? 'yes' : 'no'}">${escape(name)}</h2></header>
      <p>${escape(item.longDescription || item.description || '暂无描述')}</p>
      <p class="market-detail-error market-feedback is-error" role="alert" hidden></p>
      <div class="market-detail-actions"><span translate="no">${escape([item.author || item.source, item.version].filter(Boolean).join(' · '))}</span><div class="extension-card-actions"><button class="market-button" type="button">关闭</button></div></div>`;
    const actions = dialog.querySelector('.extension-card-actions');
    actions.querySelector('button').onclick = () => dialog.close();
    actions.append(installButton(item, source, name, dialog));
    panel.append(dialog);
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (visible() && document.activeElement === document.body) (trigger.isConnected ? trigger : get('.market-search input')).focus({ preventScroll: true });
    }, { once: true });
    icons();
    dialog.showModal();
  }

  function refresh() { if (visible()) void load(); }
  window.marketplace = { open, close, visible, refresh, titleOf };
})();
