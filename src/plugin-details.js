'use strict';
(() => {
  function githubLink(value) {
    if (typeof value !== 'string' || !/^https:\/\/github\.com\/[a-z0-9-]+(?:\/[\w.-]+)?\/?$/i.test(value)) return '';
    return `<a href="${escape(value)}" translate="no">GitHub ${icon('arrow-up-right')}</a>`;
  }

  function header(item, owned, author, source, desktop) {
    const date = Date.parse(item.publishedAt || item.createdAt || '');
    const published = Number.isFinite(date) ? new Date(date).toISOString().slice(0, 10) : '';
    const score = Number.isFinite(item.rating) && item.rating > 0 && item.rating <= 5 ? item.rating.toFixed(1) : '';
    const count = item.commentCount ?? item.reviewCount;
    const handle = item.authorHandle ? '@' + String(item.authorHandle).replace(/^@/, '') : '';
    const meta = [
      `<span>${source}</span>`,
      author && `<span translate="no">${escape(author)}</span>`,
      handle && `<span translate="no">${escape(handle)}</span>`,
      published && `<time datetime="${published}">${published}</time>`,
    ].filter(Boolean).join('');
    return `<header class="plugin-overview">
      ${window.extensionArt.forItem(item, 'plugins')}
      <div class="plugin-identity">
        <h1 translate="${window.extensionSettingsUI.hasLocalizedName(item) ? 'yes' : 'no'}" tabindex="-1">${escape(window.marketplace.titleOf(item))}</h1>
        <div class="plugin-byline">${meta}</div>
        <div class="plugin-stats">
          <span>${icon('star')}<span>${score || '暂无评分'}</span></span>
          <span>${icon('message-square')}${Number.isSafeInteger(count) && count >= 0 ? `${count} <span>条评论</span>` : '<span>暂无评论</span>'}</span>
          ${item.version ? `<span translate="no">v${escape(String(item.version).replace(/^v/i, ''))}</span>` : ''}
          ${owned && !desktop ? `<span class="plugin-state" data-enabled="${!!item.enabled}">${item.enabled ? '已启用' : '已停用'}</span>` : ''}
        </div>
      </div>
      <div class="plugin-actions"></div>
    </header>`;
  }

  function about(item, bundled, author, source, owned, guide) {
    const verified = !owned && item.source === 'official' && item.securityVerified === true;
    const security = bundled ? '随应用提供' : verified ? '已验证安全' : '未验证';
    const note = bundled ? guide?.safety || '由 Aelunae 随应用更新。' : item.kind === 'plugins' ? '导入文档不会自动连接工具。'
      : item.hasScript ? '包含可在主窗口运行的脚本。请仅启用信任的插件。' : '可更改主窗口的界面样式。';
    return `<footer class="plugin-about">
      <section><h2>${icon('user-round')}<span>${bundled ? '发布方' : '关于作者'}</span></h2>
        <div class="plugin-publisher"><strong translate="no">${escape(author || '—')}</strong>${githubLink(bundled ? 'https://github.com/JiuYue0820/Aelunae' : item.github)}</div>
        <p>${escape(item.authorBio || (bundled ? item.id : source))}</p>
      </section>
      <section><h2>${icon('shield')}<span>安全信息</span></h2>
        <span class="ui-plugin-verdict" data-security-status="${bundled ? 'bundled' : verified ? 'verified' : 'unverified'}">${security}</span>
        <p>${note}</p>
      </section>
    </footer>`;
  }

  async function loadDocument(target, item, expand) {
    try {
      const doc = await window.aelunae.extensionDetail(item.documentId || item.id);
      if (!target.isConnected) return;
      if (!item.description && !item.longDescription && !item.bundledPlugin && !item.builtin) {
        const paragraph = doc.content.split(/\r?\n\s*\r?\n/).find(part => part.trim() && !part.startsWith('#'));
        if (paragraph) target.closest('.plugin-description').querySelector('p').textContent = paragraph.slice(0, 600);
      }
      const files = doc.files || [];
      target.innerHTML = `<details class="plugin-readme" ${expand === 'readme' ? 'open' : ''}><summary>查看文档</summary>
          <pre class="extension-document extension-settings-document" translate="no">${escape(doc.content)}</pre></details>
        <details class="extension-files extension-settings-files" ${expand === 'files' ? 'open' : ''}><summary><span>资源文件</span> · ${files.length}</summary>
          <pre translate="no">${escape(files.join('\n'))}</pre></details>`;
      if (expand) target.querySelector('details[open]').scrollIntoView({ block: 'nearest' });
    } catch (error) {
      target.textContent = error.message;
    }
  }

  function open({ item: initial, owned: installed, list, scroll, header: toolbar, trigger, expand, download, reload, onClose }) {
    const id = initial.id;
    const top = scroll.scrollTop;
    const page = document.createElement('article');
    page.className = 'plugin-details';
    page.dataset.plugin = id;
    const inMarket = list.classList.contains('market-inner');
    const settings = toolbar?.closest('#settings');
    const control = initial.type === 'desktop' || /^plugins\/aelunae\/aelunae-computer-use(?:-linux|-macos)?$/.test(id);
    const marketLabel = inMarket ? scroll.getAttribute('aria-labelledby') : null;
    if (inMarket) scroll.setAttribute('aria-labelledby', 'market-plugin-title');
    let cleanup;
    let busy = false;
    let managing = expand === 'manage' && installed;
    if (managing) expand = null;
    let current;
    let isOwned;
    const draft = {};
    function switchView(manage) {
      managing = manage;
      scroll.scrollTop = 0;
      render(current, isOwned);
    }
    const find = selector => page.querySelector(selector);
    const navigate = () => close(false);
    function close(restore = true) {
      cleanup?.();
      settings?.removeEventListener('settingsnavigate', navigate);
      page.remove();
      if (inMarket) scroll.setAttribute('aria-labelledby', marketLabel);
      list.hidden = false;
      if (toolbar) toolbar.hidden = false;
      onClose();
      if (!restore) return;
      scroll.scrollTop = top;
      const key = CSS.escape(id);
      const back = trigger.isConnected ? trigger :
        list.querySelector(`:is([data-plugin-id="${key}"],[data-market-owned="${key}"],[data-market-item="${key}"]) .extension-card-info`)
        || list.querySelector('input, button');
      back?.focus({ preventScroll: true });
    }
    list.hidden = true;
    if (toolbar) toolbar.hidden = true;
    list.after(page);
    scroll.scrollTop = 0;
    settings?.addEventListener('settingsnavigate', navigate, { once: true });
    page.onkeydown = event => {
      if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        if (managing) switchView(false); else close();
      }
    };

    async function change(write) {
      if (busy) return;
      busy = true;
      const actions = find('.plugin-actions');
      const errorLine = find('[role="alert"]');
      errorLine.hidden = true;
      actions.setAttribute('aria-busy', 'true');
      for (const button of actions.children) button.disabled = true;
      try {
        if (await write() === false) return;
        if (list.isConnected && (!inMarket || window.marketplace.visible())) await reload();
      } catch (error) {
        errorLine.hidden = false;
        errorLine.textContent = error.message;
      } finally {
        busy = false;
        actions.removeAttribute('aria-busy');
        for (const button of actions.children) button.disabled = false;
        if (page.isConnected && document.activeElement === document.body) find('.plugin-actions button')?.focus({ preventScroll: true });
      }
    }

    function render(item, owned) {
      cleanup?.();
      current = item;
      isOwned = owned;
      if (!owned) managing = false;
      const api = window.aelunae;
      const documentPlugin = item.kind === 'plugins';
      const bundled = documentPlugin ? item.bundledPlugin : item.builtin;
      const source = bundled ? '官方内置' : item.source === 'official' ? '官方目录' : documentPlugin ? '用户导入' : '本地插件';
      const author = item.author || (bundled ? 'Aelunae Project' : '');
      const key = item.type === 'desktop' ? 'aelunae-computer-use' + ({ linux: '-linux', darwin: '-macos' }[api.platform] || '') : id.split('/').pop();
      const profile = bundled && Object.hasOwn(window.pluginProfiles, key) ? window.pluginProfiles[key] : null;
      const guide = i18n.language.startsWith('zh') ? profile : null;
      const text = guide?.intro || item.longDescription || item.description || '暂无描述';
      const changes = Array.isArray(item.changelog) ? item.changelog.filter(entry => entry?.notes) : [];
      page.innerHTML = `<button type="button" class="plugin-back" ${inMarket ? '' : 'id="extensionBack"'}>${icon('arrow-left')}<span>${managing ? '插件详情' : inMarket ? '插件市场' : '返回列表'}</span></button>
        ${header(item, owned, author, source, control)}
        <p class="market-feedback is-error" role="alert" hidden></p>
        <section class="plugin-description">
          <h2>${escape(guide?.title || '插件介绍')}</h2>
          <p>${escape(text)}</p>
          <div class="plugin-preview"></div>
          ${changes.length ? `<section class="plugin-releases"><h2>更新日志</h2>${changes.map(change => `<p><strong translate="no">${escape(change.version)}</strong> ${escape(change.notes)}</p>`).join('')}</section>` : ''}
          <div class="plugin-documents"></div>
        </section>
        ${about(item, bundled, author, source, owned, guide)}`;
      find('.plugin-back').onclick = () => managing ? switchView(false) : close();
      if (managing) {
        const mount = find('.plugin-description');
        mount.className = 'plugin-manager';
        find('.plugin-about').remove();
        mount.replaceChildren();
        window.pluginManager.render(mount, { key, profile, item, reload, draft, showDetail: () => { expand = 'readme'; switchView(false); } });
        cleanup = null;
      } else {
        const github = find('a');
        if (github) github.onclick = event => {
          event.preventDefault();
          api.openExternalLink(github.href).catch(error => notice(error.message, true));
        };
        const preview = find('.plugin-preview');
        cleanup = window.uiPluginMarket.appendGallery(preview, item.screenshots);
        if (!cleanup && profile) preview.innerHTML = window.pluginArtwork.pair(key, profile);
        const docs = find('.plugin-documents');
        if (documentPlugin || item.documentId) void loadDocument(docs, item, expand);
        expand = null;
      }
      function action(label, primary, run) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = primary ? 'plugin-primary' : 'plugin-secondary';
        button.textContent = label;
        button.onclick = run;
        find('.plugin-actions').append(button);
        return button;
      }
      const toggleLabel = item.enabled ? '停用' : '启用';
      const toggle = () => change(async () => {
        if (documentPlugin) await api.skills.setEnabled(id, !item.enabled);
        else {
          await api.uiPlugins.setEnabled(id, !item.enabled);
          await window.uiPluginMarket.apply();
        }
      });
      if (!owned) action('下载', true, () => change(download));
      else {
        const removable = !documentPlugin && !item.builtin;
        if (removable) action('卸载', false, () => change(async () => {
          if (!await window.appConfirm({ title: '卸载插件？', message: `“${item.name}”的本地副本及修改会被移除。`, accept: '卸载', icon: 'trash-2' })) return false;
          await api.uiPlugins.remove(id);
          await window.uiPluginMarket.apply();
        }));
        if (!control && (!removable || managing)) action(toggleLabel, managing && !item.enabled, toggle);
        if (!managing) action('管理', true, () => switchView(true));
      }
      icons();
      if (inMarket) find('h1').id = 'market-plugin-title';
      find('h1').focus({ preventScroll: true });
    }
    render(initial, installed);
    return { id, render, close };
  }

  window.pluginDetails = { open };
})();
