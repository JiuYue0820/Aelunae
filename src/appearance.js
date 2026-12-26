'use strict';
((root, create) => {
  if (typeof module === 'object' && module.exports) module.exports = create(require('./locales'));
  else root.aelunaeAppearance = create(root.aelunaeLocales);
})(globalThis, registry => {
  const accents = Object.freeze({ '#f1f1f1': '#1b1b1b', '#d4d4d4': '#474747', '#ffffff': '#000000' });
  const canvas = Object.freeze({ dark: '#141314', light: '#fafafa' });
  function normalize(input = {}) {
    const { theme: savedTheme, accent: savedAccent, language } = input || {};
    const theme = savedTheme === 'light' ? 'light' : 'dark';
    const accent = typeof savedAccent === 'string' ? savedAccent.toLowerCase() : '';
    return { theme, bg: theme === 'light' ? 'paper' : 'ink', accent: Object.hasOwn(accents, accent) ? accent : '#f1f1f1',
      language: registry.resolve(typeof language === 'string' ? language : undefined) };
  }
  function apply(document, input) {
    const { theme, bg, accent, language } = normalize(input);
    const root = document.documentElement;
    root.lang = language;
    root.dataset.themeMode = theme;
    const app = document.getElementById('app');
    if (app) {
      app.classList.toggle('light', theme === 'light');
      app.dataset.themeMode = theme;
      app.dataset.background = bg;
      app.dataset.uiAccent = accent;
      app.style.setProperty('--home-pane-alpha', `${100 - (Number.isInteger(input?.homeTransparency) ? Math.min(100, Math.max(0, input.homeTransparency)) : 100)}%`);
      app.style.setProperty('--composer-glass-alpha', `${100 - (Number.isInteger(input?.composerTransparency) ? Math.min(100, Math.max(0, input.composerTransparency)) : 100)}%`);
    }
  }
  return Object.freeze({ normalize, apply, accents, canvas });
});
