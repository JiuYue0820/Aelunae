(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.modelModes = api;
})(globalThis, () => {
  const ALPHA = 'thinking-alpha';
  const efforts = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra'];
  const rank = value => {
    const name = String(value || '').trim().toLowerCase();
    return efforts.indexOf({ 'extra-high': 'xhigh', 'x-high': 'xhigh', 'ultra-xhigh': 'ultra' }[name] || name);
  };
  function normalize(value) {
    return {
      ultracode: value?.ultracode === true,
    };
  }
  function normalizeUltra(value) {
    const effort = typeof value?.effort === 'string' ? value.effort.trim() : '';
    return { enabled: value?.enabled === true, effort: effort.length <= 80 && effort !== ALPHA && !/[\x00-\x1f\x7f]/.test(effort) ? effort : '' };
  }
  function ultraAvailability(_settings, subagents) {
    // Ultra is chosen per conversation; its availability only follows the
    // shared subagent safety switch, not a second global dispatch setting.
    return { visible: true, ready: subagents?.enabled !== false };
  }
  function supportsAlpha(provider) {
    if (!provider || ['demo', 'ollama', 'local-file'].includes(provider.kind) ||
        (provider.apiFormat || 'openai-chat-completions') !== 'openai-chat-completions' || !/^deepseek-/i.test(provider.modelId || '')) return false;
    try {
      const url = new URL(provider.baseUrl);
      return url.origin === 'https://api.deepseek.com' && !url.username && !url.password && !url.search && !url.hash && ['/','/v1'].includes(url.pathname.replace(/\/+$/, '') || '/');
    } catch { return false; }
  }
  function alphaEnabled(provider) {
    return provider?.thinkingAlphaEnabled === true && supportsAlpha(provider);
  }
  function alphaSelected(session, provider) {
    return alphaEnabled(provider) && session?.thinkingAlphaProviderId === provider.id;
  }
  function childEffort(levels, preferred = '', requested = '') {
    if (!levels.length) return '';
    // A request may lower the preferred effort for an easy task. Unknown
    // names only match an advertised custom value; never send a made-up tier.
    const ceiling = rank(preferred), wanted = rank(requested);
    const supportedCustom = ceiling < 0 && levels.some(level => level.value === requested);
    const belowCeiling = wanted >= 0 && (ceiling < 0 || wanted <= ceiling);
    const target = requested && (belowCeiling || supportedCustom) ? requested : preferred;
    if (!target) return '';
    const exact = levels.find(level => level.value.toLowerCase() === target.toLowerCase());
    if (exact) return exact.value;
    const targetRank = rank(target);
    if (targetRank < 0) return '';
    const known = levels.filter(level => rank(level.value) >= 0).sort((a, b) => rank(a.value) - rank(b.value));
    return (known.findLast(level => rank(level.value) <= targetRank) || known[0])?.value || '';
  }
  const effortOrder = value => !value ? -2 : rank(value) < 0 ? efforts.length : rank(value);
  return { ALPHA, effortOrder, normalize, normalizeUltra, ultraAvailability, supportsAlpha, alphaEnabled, alphaSelected, childEffort };
});
