'use strict';
// 插件运行环境、设置中的插件管理和市场详情。
//
// 安全边界说明：插件是用户自己安装的本地代码，与 VS Code 扩展同等信任级别。
// 样式以 <style> 注入；脚本以 file: <script> 标签执行（窗口 CSP 允许 file:，
// 不允许 inline/blob），因此插件拥有与页面脚本相同的 DOM 能力，这正是"什么都能改"
// 的来源，也意味着只应安装自己信任或自己写的插件——市场页对此有明确提示。
(() => {
  const escapeHtml = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = name => window.customIconSvg?.(name) || `<i data-lucide="${name}"></i>`;

  // ---- Apply active plugins ------------------------------------------------
  let applyVersion = 0;
  async function apply() {
    const version = ++applyVersion;
    let plugins;
    try { plugins = await window.aelunae.uiPlugins.active(); } catch { return; }
    if (version !== applyVersion) return;
    const host = document.getElementById('uiPluginHost') || (() => {
      const element = document.createElement('div');
      element.id = 'uiPluginHost'; element.hidden = true;
      document.body.append(element);
      return element;
    })();
    host.replaceChildren();
    document.querySelectorAll('style[data-ui-plugin]').forEach(node => node.remove());
    document.querySelectorAll('script[data-ui-plugin]').forEach(node => {
      node.dispatchEvent(new Event('ui-plugin-dispose'));
      node.remove();
    });
    for (const plugin of plugins) {
      if (plugin.css) {
        const style = document.createElement('style');
        style.dataset.uiPlugin = plugin.id;
        style.textContent = `/* ${plugin.name} */\n${plugin.css}`;
        document.head.append(style);
      }
      if (plugin.scriptUrl) {
        const script = document.createElement('script');
        script.dataset.uiPlugin = plugin.id;
        script.src = plugin.scriptUrl;
        script.onerror = () => console.warn('插件脚本加载失败：' + plugin.id);
        document.body.append(script);
      }
    }
    window.dispatchEvent(new CustomEvent('ui-plugins-applied', { detail: plugins.map(p => p.id) }));
  }

  const mediaPath = value => typeof value === 'string' && /^src\/assets\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(value) ? value : '';

  function renderLibrary(pane, { focus, query = '' } = {}) {
    const api = window.aelunae.uiPlugins;
    const host = document.createElement('section');
    host.className = 'extension-library plugin-library';
    pane.replaceChildren(host);
    host.innerHTML = `<div class="extension-library-heading">
      <button type="button" class="extension-settings-action extension-market-link" id="openPluginMarket">${window.extensionArt.tile('market')}<span>插件市场</span>${icon('arrow-up-right')}</button>
    </div><p class="extension-library-feedback" role="status" hidden></p><div class="extension-library-groups" id="pluginLibraryResults"></div>`;
    host.querySelector('#openPluginMarket').onclick = () => openMarketplace('plugins');
    const status = host.querySelector('.extension-library-feedback');
    const groups = host.querySelector('.extension-library-groups');
    const pending = new Set();
    const { toolbar, bindSearch, identity, menu, pluginName } = window.extensionSettingsUI;
    const { input } = toolbar(pane, { label: '搜索插件', placeholder: '搜索插件', actions: [{
      id: 'importExtension', label: '添加插件', icon: 'plus', choices: [
        { label: '导入插件文档目录', icon: 'folder', run: () => afterWrite(() => window.aelunae.importExtension('plugins')) },
        { label: '新建界面插件', icon: 'plus', run: () => afterWrite(async () => {
          const name = await promptText('新插件的名字', '例如：暖色侧栏');
          return name && api.create({ name });
        }) },
        { label: '导入界面插件目录', icon: 'folder-input', run: () => afterWrite(() => api.importFolder()) },
        { label: '导入压缩包', icon: 'file-archive', run: () => afterWrite(() => importZip(api)) },
        { label: '打开插件目录', icon: 'folder-open', run: () => api.openFolder() },
      ],
    }] });
    input.value = query;
    let items = [];
    let ready = false;
    let detail;
    function inspect(item, trigger, expand) {
      detail = window.pluginDetails.open({
        item, owned: true, trigger, expand, list: host,
        scroll: pane.closest('.settings-content'), header: window.extensionSettingsUI.headerFor(pane),
        reload: load, onClose: () => { detail = null; },
      });
    }
    let returnTo = focus === '#openComputerUse' ? document.activeElement : null;
    const desktop = {
      id: 'month-share', name: monthSharePluginName(), description: '观察应用窗口与执行桌面任务',
      source: '内置', builtin: true, type: 'desktop',
    };
    const feedback = (text = '', error = false) => {
      if (!host.isConnected) return;
      status.textContent = text;
      status.hidden = !text;
      status.classList.toggle('extension-settings-error', error);
      status.setAttribute('role', error ? 'alert' : 'status');
    };

    async function load() {
      groups.setAttribute('aria-busy', 'true');
      if (!ready) groups.innerHTML = '<p class="extension-settings-empty" role="status">正在读取插件…</p>';
      try {
        const [runtime, library] = await Promise.all([api.list(), window.aelunae.listExtensions()]);
        if (!host.isConnected) return;
        const ids = new Set(runtime.map(item => item.id));
        // Use this platform's README on the same card as the native settings shortcut.
        const suffix = { win32: '', linux: '-linux', darwin: '-macos' }[window.aelunae.platform];
        const control = library.find(item => item.id === 'plugins/aelunae/aelunae-computer-use' + suffix);
        if (control) {
          ids.add(control.id);
          desktop.documentId = control.id;
          desktop.version = control.version;
        }
        items = [desktop, ...runtime.map(item => ({ ...item, type: 'runtime' })),
          ...library.filter(item => item.kind === 'plugins' && !ids.has(item.id)).map(item => ({ ...item, type: 'document' }))];
        ready = true;
        paint();
        if (detail) {
          const item = items.find(entry => entry.id === detail.id);
          if (item) detail.render(item, true);
          else detail.close();
        }
        if (returnTo && document.activeElement === returnTo) host.querySelector(focus)?.focus({ preventScroll: true });
        returnTo = null;
      } catch (error) {
        if (!ready && host.isConnected) groups.replaceChildren(button('refresh-cw', '重试', () => { feedback(); void load(); }));
        feedback(error.message, true);
      } finally { groups.setAttribute('aria-busy', 'false'); }
    }

    async function afterWrite(run) {
      feedback();
      if (!await run()) return;
      await apply();
      await load();
      window.marketplace?.refresh();
    }

    function paint() {
      if (!host.isConnected || !ready) return;
      host.querySelector('[data-extension-settings-menu]:popover-open')?.hidePopover();
      const query = input.value.trim().toLocaleLowerCase();
      const matches = items.filter(item =>
        [item.name, pluginName(item), item.source, item.description, i18n.translate(item.description), item.id, item.author]
          .some(text => String(text || '').toLocaleLowerCase().includes(query)));
      const keepControlFocus = document.activeElement?.id === 'openComputerUse';
      groups.replaceChildren();
      if (!matches.length) groups.innerHTML = '<p class="extension-settings-empty" role="status">没有匹配的扩展</p>';
      else {
        for (const item of matches) {
          const section = pluginGroup(item);
          section.querySelector('.extension-settings-list').append(card(item));
        }
        updateCounts();
      }
      if (keepControlFocus) host.querySelector('#openComputerUse')?.focus({ preventScroll: true });
      icons();
    }

    // Desktop control is built in. Documents are on by default, runtime plugins opt in.
    function pluginGroup(item) {
      const enabled = item.type === 'desktop' || (item.type === 'document' ? item.enabled !== false : Boolean(item.enabled));
      const key = enabled ? 'enabled' : 'disabled';
      let section = groups.querySelector('[data-plugin-group="' + key + '"]');
      if (!section) {
        section = document.createElement('section');
        section.dataset.pluginGroup = key;
        const id = 'plugin-group-' + key;
        section.setAttribute('aria-labelledby', id);
        section.innerHTML = '<h4 class="plugin-group-heading" id="' + id + '"><span>' +
          (enabled ? '已启用' : '已停用') + '</span><span class="plugin-group-count" translate="no"></span></h4>' +
          '<div class="extension-settings-list extension-card-grid"></div>';
        if (enabled) groups.prepend(section);
        else groups.append(section);
      }
      return section;
    }

    function updateCounts() {
      for (const section of groups.querySelectorAll('[data-plugin-group]')) {
        const count = section.querySelector('.extension-settings-list').childElementCount;
        if (!count) section.remove();
        else section.querySelector('.plugin-group-count').textContent = String(count);
      }
    }

    // Move only this row, keeping search, menu state and other pending actions intact.
    function regroup(row, item) {
      if (!row || !host.isConnected) return;
      const list = pluginGroup(item).querySelector('.extension-settings-list');
      if (row.parentElement === list) return;
      const later = new Set(items.slice(items.indexOf(item) + 1).map(entry => entry.id));
      list.insertBefore(row, [...list.children].find(entry => later.has(entry.dataset.pluginId)) || null);
      updateCounts();
    }

    function syncDocumentToggle(row, item) {
      const toggle = row?.querySelector('[data-extension-toggle]');
      if (!toggle) return null;
      const enabled = item.enabled !== false;
      const label = enabled ? '停用' : '启用';
      row.querySelector('[data-extension-state]').textContent = enabled ? '已启用' : '已停用';
      toggle.dataset.enabled = String(enabled);
      toggle.textContent = label;
      toggle.title = label;
      i18n.bindAttribute(toggle, 'aria-label', () => i18n.translate(label) + ' ' + item.name);
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.disabled = pending.has(item.id);
      if (toggle.disabled) toggle.setAttribute('aria-busy', 'true');
      else toggle.removeAttribute('aria-busy');
      return toggle;
    }

    function card(item) {
      const row = document.createElement('article');
      row.className = 'extension-settings-row extension-card';
      row.dataset.pluginId = item.id;
      const info = document.createElement('button');
      info.type = 'button';
      info.className = 'extension-card-info';
      info.innerHTML = identity(item, 'plugins');
      const actions = document.createElement('div');
      actions.className = 'extension-card-actions';
      row.append(info, actions);
      info.onclick = () => inspect(item, info);
      if (item.type === 'desktop') {
        actions.innerHTML = `<span id="computerPluginListBadge" class="extension-settings-status" role="status">${escapeHtml(item.badge || '内置')}</span><button type="button" id="openComputerUse" class="extension-settings-more" aria-label="管理 MonthShare">${icon('chevron-right')}</button>`;
        actions.querySelector('button').onclick = () => showSettings(MONTH_SHARE_PAGE);
        return row;
      }
      if (item.type === 'document') {
        info.classList.add('extension-row');
        info.dataset.extensionId = item.id;
        const state = document.createElement('span');
        state.className = 'extension-settings-status';
        state.dataset.extensionState = '';
        state.hidden = true; // The group heading already shows this status.
        actions.append(state);
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'extension-plugin-toggle';
        toggle.dataset.extensionToggle = '';
        toggle.onclick = async () => {
          if (pending.has(item.id)) return;
          pending.add(item.id);
          syncDocumentToggle(row, item);
          feedback();
          try {
            item.enabled = await window.aelunae.skills.setEnabled(item.id, item.enabled === false);
            const latest = items.find(entry => entry.id === item.id);
            if (latest) latest.enabled = item.enabled;
            feedback(item.name + ' · ' + i18n.translate(item.enabled ? '已启用' : '已停用'));
          } catch (error) { feedback(error.message, true); }
          finally {
            pending.delete(item.id);
            // Search or filtering may have replaced this card while saving.
            const current = host.querySelector(`[data-plugin-id="${CSS.escape(item.id)}"]`);
            const latest = items.find(entry => entry.id === item.id) || item;
            regroup(current, latest);
            const control = syncDocumentToggle(current, latest);
            if (control && document.activeElement === document.body) control.focus({ preventScroll: true });
          }
        };
        actions.append(toggle, more(item, [
          { label: '管理', icon: 'settings-2', run: () => inspect(item, info, 'manage') },
          { label: '查看文档', icon: 'file-text', run: () => inspect(item, info, 'readme') },
          { label: '资源文件', icon: 'folder', run: () => inspect(item, info, 'files') },
        ]));
        syncDocumentToggle(row, item);
        return row;
      }
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'extension-plugin-toggle';
      toggle.dataset.pluginToggle = '';
      toggle.dataset.enabled = String(item.enabled);
      toggle.textContent = item.enabled ? '停用' : '启用';
      i18n.bindAttribute(toggle, 'aria-label', () => i18n.translate(item.enabled ? '停用' : '启用') + ' ' + pluginName(item));
      toggle.setAttribute('aria-pressed', String(Boolean(item.enabled)));
      toggle.disabled = pending.has(item.id);
      toggle.onclick = async () => {
        if (pending.has(item.id)) return;
        pending.add(item.id);
        toggle.disabled = true;
        toggle.setAttribute('aria-busy', 'true');
        feedback();
        try {
          const enabled = !item.enabled;
          await api.setEnabled(item.id, enabled);
          item.enabled = enabled;
          const latest = items.find(entry => entry.id === item.id);
          if (latest) latest.enabled = enabled;
          await apply();
          feedback(`${pluginName(item)} · ${i18n.translate(enabled ? '已启用' : '已停用')}`);
        } catch (error) { feedback(error.message, true); }
        finally {
          pending.delete(item.id);
          const current = host.querySelector(`[data-plugin-id="${CSS.escape(item.id)}"] [data-plugin-toggle]`);
          if (current) {
            regroup(current.closest('[data-plugin-id]'), items.find(entry => entry.id === item.id) || item);
            current.textContent = item.enabled ? '停用' : '启用';
            i18n.bindAttribute(current, 'aria-label', () => i18n.translate(item.enabled ? '停用' : '启用') + ' ' + pluginName(item));
            current.dataset.enabled = String(item.enabled);
            current.setAttribute('aria-pressed', String(Boolean(item.enabled)));
            current.disabled = false;
            current.removeAttribute('aria-busy');
            if (document.activeElement === document.body) current.focus({ preventScroll: true });
          }
        }
      };
      actions.append(toggle, more(item, item.builtin ? [
        { label: '管理', icon: 'settings-2', run: () => inspect(item, info, 'manage') },
        { label: '插件详情', icon: 'info', run: () => inspect(item, info) },
      ] : [
        { label: '编辑插件', icon: 'pencil', run: () => editPlugin(item, load) },
        { label: '卸载', icon: 'trash-2', danger: true, run: async () => {
          if (await window.appConfirm({ title: '卸载插件？', message: `“${item.name}”的本地副本及修改会被移除。`, accept: '卸载', icon: 'trash-2' })) {
            await afterWrite(() => api.remove(item.id));
            if (host.isConnected && document.activeElement === document.body) input.focus({ preventScroll: true });
          }
        } },
      ]));
      return row;
    }

    function more(item, choices) {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'extension-settings-more';
      trigger.title = i18n.translate('更多操作');
      i18n.bindAttribute(trigger, 'aria-label', () => item.type === 'document'
        ? i18n.translate('{0} 的更多操作', item.name)
        : i18n.translate('管理插件：{0}', pluginName(item)));
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.innerHTML = icon('ellipsis');
      trigger.onclick = () => menu(host, trigger, choices);
      return trigger;
    }

    bindSearch(input, paint);
    void load();
    if (window.aelunae.platform !== 'win32') void readComputerPlatformStatus().then(status => {
      if (!host.isConnected) return;
      const { badge, detail } = describeComputerPlatform(status);
      desktop.name = status.name || desktop.name;
      desktop.description = detail;
      desktop.badge = badge;
      paint();
    }).catch(() => {});
  }

  function importZip(api) {
    return new Promise((resolve, reject) => {
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.accept = '.zip,application/zip';
      picker.addEventListener('cancel', () => resolve(null), { once: true });
      picker.onchange = async () => {
        const file = picker.files?.[0];
        if (!file) { resolve(null); return; }
        try { resolve(await api.importZip(Array.from(new Uint8Array(await file.arrayBuffer())))); }
        catch (error) { reject(error); }
      };
      picker.click();
    });
  }

  function appendGallery(parent, screenshots) {
    const images = Array.isArray(screenshots) ? screenshots.filter(image => mediaPath(image?.src)) : [];
    if (!images.length) return;
    const gallery = document.createElement('div');
    gallery.className = 'ui-plugin-gallery';
    gallery.dataset.multiple = String(images.length > 1);
    gallery.innerHTML = `<div class="ui-plugin-gallery-track" role="region" aria-label="插件截图" tabindex="0">${images.map(image => `<figure><img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt || '插件截图')}" draggable="false"></figure>`).join('')}</div>
      <div class="ui-plugin-gallery-edge is-previous" hidden><button type="button" aria-label="上一张截图">${icon('chevron-left')}</button></div>
      <div class="ui-plugin-gallery-edge is-next" hidden><button type="button" aria-label="下一张截图">${icon('chevron-right')}</button></div>`;
    parent.append(gallery);
    const track = gallery.firstElementChild;
    const slides = [...track.children];
    const previous = gallery.querySelector('.is-previous');
    const next = gallery.querySelector('.is-next');
    let pending;
    const update = () => {
      previous.hidden = track.scrollLeft <= 1;
      next.hidden = track.scrollWidth - track.clientWidth - track.scrollLeft <= 1;
      if (document.activeElement?.closest('.ui-plugin-gallery-edge[hidden]')) track.focus({ preventScroll: true });
    };
    function step(delta) {
      const offsets = slides.map(slide => slide.offsetLeft - slides[0].offsetLeft);
      const current = pending ?? offsets.reduce((nearest, offset, i) => Math.abs(track.scrollLeft - offset) < Math.abs(track.scrollLeft - offsets[nearest]) ? i : nearest, 0);
      const target = Math.min(offsets.length - 1, Math.max(0, current + delta));
      if (target === current) return;
      pending = target;
      track.scrollTo({ left: offsets[target] });
    }
    previous.firstElementChild.onclick = () => step(-1);
    next.firstElementChild.onclick = () => step(1);
    track.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    };
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('scrollend', () => { pending = undefined; update(); });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    update(); icons();
    return () => observer.disconnect();
  }

  // A small inline prompt; appConfirm only answers yes/no.
  function promptText(title, placeholder = '') {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.className = 'app-confirm';
      dialog.innerHTML = `<h3>${escapeHtml(title)}</h3><input class="ui-plugin-name-input" maxlength="60" placeholder="${escapeHtml(placeholder)}"><div class="form-actions"><button class="command ui-plugin-cancel">取消</button><button class="command primary ui-plugin-accept">创建</button></div>`;
      const finish = value => { dialog.close(); dialog.remove(); resolve(value); };
      dialog.querySelector('.ui-plugin-cancel').onclick = () => finish('');
      dialog.querySelector('.ui-plugin-accept').onclick = () => finish(dialog.querySelector('input').value.trim());
      dialog.querySelector('input').onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); finish(dialog.querySelector('input').value.trim()); } };
      dialog.oncancel = event => { event.preventDefault(); finish(''); };
      document.querySelector('#app').append(dialog);
      dialog.showModal();
      dialog.querySelector('input').focus();
    });
  }

  // Editor: two code panes (CSS / JS) plus manifest fields, saved to disk.
  async function editPlugin(item, onSaved) {
    const detail = await window.aelunae.uiPlugins.detail(item.id).catch(error => { window.notice?.(error.message, true); return null; });
    if (!detail) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'ui-plugin-editor';
    dialog.innerHTML = `
      <header><strong>${escapeHtml(detail.name)}</strong><span>类名随便改，保存后立即生效</span><button class="icon-btn ui-plugin-editor-close" aria-label="关闭">${icon('x')}</button></header>
      <div class="ui-plugin-editor-fields">
        <label>名称<input class="ui-plugin-field" data-field="name" value="${escapeHtml(detail.name)}"></label>
        <label>描述<input class="ui-plugin-field" data-field="description" value="${escapeHtml(detail.description)}"></label>
      </div>
      <div class="ui-plugin-editor-panes">
        <label><span>style.css</span><textarea data-file="style.css" spellcheck="false"></textarea></label>
        <label><span>script.js</span><textarea data-file="script.js" spellcheck="false"></textarea></label>
      </div>
      <footer><button class="command ui-plugin-editor-cancel">取消</button><button class="command primary ui-plugin-editor-save">${icon('check')}保存</button><span class="ui-plugin-editor-status" role="status"></span></footer>`;
    dialog.querySelector('[data-file="style.css"]').value = detail.css;
    dialog.querySelector('[data-file="script.js"]').value = detail.js;
    const close = () => { dialog.close(); dialog.remove(); };
    dialog.querySelector('.ui-plugin-editor-close').onclick = close;
    dialog.querySelector('.ui-plugin-editor-cancel').onclick = close;
    dialog.querySelector('.ui-plugin-editor-save').onclick = async () => {
      const status = dialog.querySelector('.ui-plugin-editor-status');
      const manifest = {
        ...Object.fromEntries(['github', 'authorHandle', 'authorBio', 'publishedAt', 'createdAt', 'longDescription']
          .filter(key => typeof detail[key] === 'string').map(key => [key, detail[key]])),
        id: detail.id,
        name: dialog.querySelector('[data-field="name"]').value.trim() || detail.name,
        description: dialog.querySelector('[data-field="description"]').value.trim(),
        version: detail.version, author: detail.author,
      };
      try {
        await window.aelunae.uiPlugins.save(detail.id, {
          'plugin.json': JSON.stringify(manifest, null, 2),
          'style.css': dialog.querySelector('[data-file="style.css"]').value,
          'script.js': dialog.querySelector('[data-file="script.js"]').value,
        });
        await apply();
        await onSaved();
        status.textContent = '已保存';
        setTimeout(close, 350);
      } catch (error) { status.textContent = error.message; }
    };
    document.querySelector('#app').append(dialog);
    icons();
    dialog.showModal();
  }

  window.uiPluginMarket = { apply, renderLibrary, appendGallery, editPlugin };
})();
