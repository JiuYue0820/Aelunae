(function (root) {
  'use strict';
  const t = text => root.i18n?.translate(text) || text;
  const tag = 'message-artifact';
  const state = new WeakMap();
  const watchers = new WeakMap();

  function markup(path, label, escape) {
    const mime = root.artifactMedia.type(path), kind = mime?.split('/')[0];
    const image = kind === 'image';
    const attrs = `data-artifact-reference="${escape(path)}" data-artifact-label="${escape(label)}"`;
    const target = '<span class="message-artifact-preview"></span>';
    // Body images and automatic file-change previews share a bare thumbnail.
    if (image) return `<span class="${tag} message-artifact-inline-image" ${attrs}>${target}</span>`;
    const glyph = kind === 'audio' ? 'music-2' : 'film';
    const preview = kind === 'audio' ? '播放音频' : '播放视频';
    return `<span class="${tag}" ${attrs}><span class="message-artifact-heading"><i data-lucide="${glyph}" aria-hidden="true"></i><strong translate="no">${escape(label)}</strong></span><span class="message-artifact-actions"><button type="button" data-message-artifact-action="preview">${escape(t(preview))}</button><button type="button" data-message-artifact-action="open">${escape(t('在工作区打开'))}</button><button type="button" data-message-artifact-action="export">${escape(t('导出文件'))}</button></span>${target}</span>`;
  }

  function same(first, next) {
    // Keep the loaded player, current time and decoded image when more text
    // arrives. Media URLs only exist on these runtime nodes, never in Markdown.
    if (first.classList.contains('message-visual') && next.classList.contains('message-visual')) {
      return first.dataset.visual === next.dataset.visual &&
        first.querySelector('code')?.textContent === next.querySelector('code')?.textContent;
    }
    return first.classList.contains(tag) && next.classList.contains(tag) && first.dataset.artifactReference === next.dataset.artifactReference && first.dataset.artifactLabel === next.dataset.artifactLabel;
  }

  function bind(host, { active, api, openMessageFileReference, fileAction, notice }) {
    async function activate(card, button) {
      const session = active();
      if (!card || !session || !host.contains(card)) return;
      const path = card.dataset.artifactReference || '', action = button?.dataset.messageArtifactAction || 'preview';
      const owns = () => card.isConnected && host.contains(card) && active()?.id === session.id;
      const current = state.get(card) || { relative: null, loaded: false, busy: false };
      state.set(card, current);
      const inlineImage = card.classList.contains('message-artifact-inline-image');
      if (current.busy || (action === 'preview' && current.loaded)) return;
      current.busy = true;
      const target = card.querySelector('.message-artifact-preview');
      function failed(message) {
        current.loaded = false;
        if (!owns()) return;
        if (!inlineImage) {
          button.disabled = false;
          target.textContent = t(message);
          return;
        }
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.dataset.messageArtifactAction = 'preview';
        retry.textContent = t('预览图片');
        retry.title = t(message);
        target.replaceChildren(retry);
      }
      if (action === 'preview') {
        if (button) button.disabled = true;
        target.textContent = t('正在加载预览…');
      }
      try {
        if (action === 'open') { await openMessageFileReference(path, session); return; }
        current.relative ||= (await api.resolveFileReference(session.id, path)).relative;
        if (!owns()) return;
        if (action === 'export') { await fileAction(session, current.relative, 'export'); return; }
        if (action !== 'preview') return;
        const { mime, data } = await api.readMessageMedia(session.id, current.relative);
        if (!owns()) return;
        if (mime !== root.artifactMedia.type(current.relative) || !data?.startsWith('data:' + mime + ';base64,')) throw new Error('无法预览此文件');
        const kind = mime.split('/')[0], media = document.createElement(kind === 'image' ? 'img' : kind);
        if (kind === 'image') { media.alt = card.dataset.artifactLabel; media.decoding = 'async'; }
        else { media.controls = true; media.preload = 'metadata'; media.setAttribute('aria-label', card.dataset.artifactLabel); }
        media.addEventListener('error', () => failed('此格式无法在会话内预览，请在工作区打开'), { once: true });
        media.src = data;
        if (kind === 'image') {
          const fullscreen = document.createElement('button');
          fullscreen.type = 'button';
          fullscreen.className = 'message-artifact-image-open';
          fullscreen.title = t('预览图片');
          fullscreen.onclick = () => root.imageView?.open(media.src, media.alt, { localizeControls: true });
          fullscreen.append(media);
          target.replaceChildren(fullscreen);
        } else target.replaceChildren(media);
        current.loaded = true;
      } catch (error) {
        if (!owns()) return;
        if (action === 'preview') failed(error.message);
        else notice(error.message, true);
      } finally {
        if (!owns() && action === 'preview') target.textContent = '';
        current.busy = false;
        if (button && action === 'preview') button.disabled = current.loaded;
      }
    }
    host.addEventListener('click', event => {
      const button = event.target.closest?.('[data-message-artifact-action]');
      if (button) void activate(button.closest('.' + tag), button);
    });
    const inViewport = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        inViewport.unobserve(target);
        if (!host.contains(target) || target.closest('[data-response-pending]')) continue;
        void activate(target);
      }
    }, { rootMargin: '350px 0px' });
    watchers.set(host, inViewport);
  }
  function observe(host) {
    root.messageVisuals?.enhance(host);
    const watcher = watchers.get(host);
    if (!watcher) return;
    for (const image of host.querySelectorAll('.message-artifact-inline-image')) {
      if (!state.has(image) && !image.closest('[data-response-pending]')) watcher.observe(image);
    }
  }
  root.messageArtifacts = { markup, same, bind, observe };
})(window);
