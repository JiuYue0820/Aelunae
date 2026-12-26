((root) => {
  const languages = Object.freeze([
    { id: 'zh-CN', name: '简体中文', english: 'Chinese (Simplified)', country: 'CN' },
    { id: 'en-US', name: 'English', english: 'English', country: 'US' },
    { id: 'ja-JP', name: '日本語', english: 'Japanese', country: 'JP' },
    { id: 'de-DE', name: 'Deutsch', english: 'German', country: 'DE' },
    { id: 'ru-RU', name: 'Русский', english: 'Russian', country: 'RU' },
    { id: 'fr-FR', name: 'Français', english: 'French', country: 'FR' },
    { id: 'es-ES', name: 'Español', english: 'Spanish', country: 'ES' },
    { id: 'it-IT', name: 'Italiano', english: 'Italian', country: 'IT' },
    { id: 'pt-BR', name: 'Português (Brasil)', english: 'Portuguese (Brazil)', country: 'BR' },
    { id: 'ko-KR', name: '한국어', english: 'Korean', country: 'KR' }
  ]);
  const resolve = value => languages.find(item => item.id.toLowerCase() === String(value || '').replace('_', '-').toLowerCase())?.id
    || languages.find(item => item.id.split('-')[0] === String(value || '').split(/[-_]/)[0].toLowerCase())?.id || 'zh-CN';
  const registry = Object.freeze({ languages, resolve });
  if (typeof module === 'object' && module.exports) module.exports = registry;
  else root.aelunaeLocales = registry;
})(typeof window === 'object' ? window : globalThis);
