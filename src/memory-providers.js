((root, create) => {
  const api = create();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.memoryProviders = api;
})(globalThis, () => {
  const assignments = Object.freeze({ global: 'longMemoryProviderId', recent: 'shortMemoryProviderId', session: 'sessionMemoryProviderId' });
  const keys = Object.values(assignments);
  function availableProvider(settings, id) {
    return id && !settings.hiddenModelIds?.includes(id)
      ? settings.providers?.find(item => item.id === id && item.kind !== 'demo')
      : undefined;
  }
  return {
    assignments,
    availableProvider,
    isMemoryAssignment: key => keys.includes(key),
    canSummarize: settings => keys.every(key => availableProvider(settings, settings[key] || settings.defaultProviderId)),
  };
});
