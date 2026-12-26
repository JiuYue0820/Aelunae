const { randomUUID } = require('node:crypto');
const { normalizeProvider } = require('./providers');
const { isMemoryAssignment } = require('../memory-providers');

function prepareProviderGroup(input, providers) {
  const existing = input.id ? providers.find(p => p.id === input.id) : undefined;
  if (input.id && !existing) throw new Error('服务商配置已删除，请重新打开模型管理');
  const groupId = existing?.groupId || existing?.id || randomUUID();
  const members = existing ? providers.filter(p => (p.groupId || p.id) === groupId) : [];
  if (!Array.isArray(input.models) || !input.models.length || input.models.length > 100) throw new Error('每个服务商需配置 1 到 100 个模型');
  if (input.kind === 'local-file' && input.models.length > 1) throw new Error('本地模型文件需单独配置');
  const ids = new Set(), modelIds = new Set();
  const models = input.models.map(model => {
    if (model.id && !members.some(p => p.id === model.id)) throw new Error('模型不属于当前服务商');
    const p = normalizeProvider({ ...model, id: model.id || randomUUID(), groupId,
      name: input.name, kind: input.kind, baseUrl: input.baseUrl, apiFormat: input.apiFormat,
      localModelPath: input.localModelPath, localExecutable: input.localExecutable,
      displayName: model.displayName || model.modelId });
    if (!p.name || !p.modelId || !p.displayName) throw new Error('服务名称、模型 ID 和显示名称不能为空');
    if (modelIds.has(p.modelId) || ids.has(p.id)) throw new Error('同一服务商下的模型 ID 不能重复');
    modelIds.add(p.modelId); ids.add(p.id); return p;
  });
  return { groupId, existing, models, removed: members.filter(p => !ids.has(p.id)),
    providers: [...providers.filter(p => !members.includes(p)), ...models] };
}

function clearModelReferences(settings, removedIds) {
  const removed = new Set(removedIds);
  // Keep explicit memory bindings so deleting a service cannot silently reroute chat history.
  for (const key of Object.keys(settings)) if (key.endsWith('ProviderId') && !isMemoryAssignment(key) && removed.has(settings[key])) settings[key] = '';
  settings.hiddenModelIds = (settings.hiddenModelIds || []).filter(id => !removed.has(id));
  if (removed.has(settings.subagents?.providerId)) settings.subagents.providerId = '';
}
module.exports = { prepareProviderGroup, clearModelReferences };
