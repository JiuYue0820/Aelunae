'use strict';
// Real text keeps the title editable and lets update progress clip to its ink.
(() => {
  const title = 'Aelunae';
  const markup = variant => `<span class="brand-art${variant === 'welcome' ? ' brand-welcome' : ''}"><span class="brand-word brand-wordmark" translate="no">${title}</span></span>`;
  function setText(word, text) {
    word.textContent = text;
    word.classList.toggle('brand-wordmark', text === title);
  }
  function refresh() {}
  function mount() {}
  window.brandArt = { markup, mount, refresh, setText };
})();
