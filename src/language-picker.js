/* Accessible modal language selector using the bundled national flag assets. */
window.showLanguagePicker = ({ value, onChange }) => {
  if (document.querySelector('#languageDialog[open]')) return;
  const previous = document.activeElement, dialog = document.createElement('dialog');
  dialog.id = 'languageDialog'; dialog.className = 'language-dialog';
  dialog.setAttribute('aria-labelledby', 'languageDialogTitle');
  dialog.setAttribute('aria-describedby', 'languageDialogDescription');
  dialog.innerHTML = `<header><div><h2 id="languageDialogTitle">选择语言</h2><p id="languageDialogDescription">选择你熟悉的语言，立即应用到所有窗口。</p></div><button class="icon-btn" type="button" aria-label="关闭">×</button></header><div class="language-grid" role="group" aria-labelledby="languageDialogTitle"></div>`;
  const close = () => { dialog.close(); dialog.remove(); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  for (const language of aelunaeLocales.languages) {
    const option = document.createElement('button'); option.type = 'button';
    option.className = 'language-option'; option.dataset.language = language.id;
    option.setAttribute('aria-pressed', String(value === language.id));
    option.innerHTML = `<img class="language-flag" src="src/assets/flags/${language.country.toLowerCase()}.svg" alt="" aria-hidden="true"><span class="language-copy" translate="no" lang="${language.id}"><strong>${language.name}</strong><small>${language.english}</small></span><span class="language-check" aria-hidden="true">${value === language.id ? '✓' : ''}</span>`;
    option.onclick = () => { onChange(language.id); close(); }; dialog.querySelector('.language-grid').append(option);
  }
  dialog.querySelector('header button').onclick = close;
  dialog.oncancel = event => { event.preventDefault(); close(); };
  (document.querySelector('#app') || document.body).append(dialog);
  i18n.apply(dialog); dialog.showModal(); (dialog.querySelector('[aria-pressed="true"]') || dialog.querySelector('header button')).focus();
};
