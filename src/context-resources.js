(function (root) {
  'use strict';
  let selectedImage;
  function bind({ active, api, notice }) {
    api.onContextMenuError(message => notice(message, true));
    document.addEventListener('contextmenu', event => {
      if (event.defaultPrevented || !event.isTrusted || event.target.closest?.('input, textarea, [contenteditable], .cm-editor')) return;
      const node = event.target.closest?.('[data-artifact-reference], [data-quick-ask-file], a[data-file-reference], img');
      if (!node) return;
      const image = node.matches('img') && node.naturalWidth > 0 && node.currentSrc.startsWith('data:');
      const resource = node.closest('[data-artifact-reference], [data-quick-ask-file], a[data-file-reference]');
      const reference = resource?.dataset.artifactReference || resource?.dataset.quickAskFile || resource?.dataset.fileReference;
      if (!image && !reference) return;
      const sessionId = active()?.id;
      if (!sessionId) return;
      event.preventDefault();
      const imageToken = image ? crypto.randomUUID() : undefined;
      // Snapshot just the source string, not the whole DOM/image history.
      selectedImage = image ? { token: imageToken, source: node.currentSrc } : undefined;
      api.showQuickAskResourceMenu({ sessionId, reference, image, imageToken,
        ...(image ? { name: node.alt, imageId: node.dataset.quickAskImageId } : {}) });
    });
  }
  root.contextResources = { bind, readImage: token => selectedImage?.token === token ? selectedImage.source : null };
})(window);
