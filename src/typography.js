'use strict';
(function (root) {
  const fonts = {
    ui: 'var(--font-ui)',
    inter: 'Inter, sans-serif',
    noto: 'Noto Sans SC, sans-serif',
    mono: 'var(--font-code)',
    serif: 'Georgia, SimSun, serif',
  };
  function normalize(raw) {
    const value = raw || {};
    return {
      font: Object.hasOwn(fonts, value.font) ? value.font : 'ui',
      fontSize: Math.max(13, Math.min(19, Math.round(Number(value.fontSize) || 14))),
      cursor: ['block', 'underline'].includes(value.cursor) ? value.cursor : 'bar',
      caption: typeof value.caption === 'string' ? value.caption.slice(0, 60) : '',
    };
  }
  function apply(raw) {
    const value = normalize(raw),
      style = document.documentElement.style;
    style.setProperty('--composer-font', fonts[value.font]);
    style.setProperty('--composer-size', value.fontSize + 'px');
    style.setProperty('--composer-caret', value.cursor);
    style.setProperty('--composer-caption', JSON.stringify(value.caption));
    const caption = document.getElementById('composerCaption');
    if (caption) {
      caption.textContent = value.caption;
      caption.hidden = !value.caption;
    }
  }
  if (typeof module === 'object') module.exports = { normalize };
  else root.typography = { normalize, apply };
})(globalThis);
