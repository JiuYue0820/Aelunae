window.bindFileDrop = (element, receive) => {
  let depth = 0;
  const files = event => [...(event.dataTransfer?.types || [])].includes('Files');
  document.addEventListener('dragover', event => { if (files(event)) event.preventDefault(); });
  document.addEventListener('drop', event => { if (files(event)) event.preventDefault(); depth = 0; element.classList.remove('drop-active'); });
  element.addEventListener('dragenter', event => { if (!files(event)) return; event.preventDefault(); depth++; element.classList.add('drop-active'); });
  element.addEventListener('dragover', event => { if (files(event)) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } });
  element.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; element.classList.remove('drop-active'); } });
  element.addEventListener('drop', event => { if (!event.dataTransfer?.files.length) return; event.preventDefault(); receive([...event.dataTransfer.files]); });
};
