const { test } = require('node:test');
const assert = require('node:assert/strict');
const { prepareProviderGroup, clearModelReferences } = require('../src/services/provider-groups');
const connection = { name: 'Service', baseUrl: 'https://example.com/v1', kind: 'openai' };

test('models share a service identity while retaining separate capabilities', () => {
  const result = prepareProviderGroup({ ...connection, models: [{ modelId: 'text', contextWindow: 8192 }, { modelId: 'vision', vision: true, contextWindow: 65536 }] }, []);
  assert.equal(new Set(result.models.map(p => p.groupId)).size, 1);
  assert.equal(new Set(result.models.map(p => p.id)).size, 2);
  assert.equal(result.models[1].vision, true);
  assert.equal(result.models[0].contextWindow, 8192);
  assert.equal(result.models[1].displayName, 'vision');
  assert.equal(result.models[0].apiKey, undefined);
  assert.equal(result.models[0].apiFormat, 'openai-chat-completions');
});

test('legacy models retain IDs and updates preserve unrelated providers', () => {
  const legacy = { ...connection, id: 'legacy', modelId: 'text' }, other = { ...legacy, id: 'other' };
  const result = prepareProviderGroup({ ...connection, id: 'legacy', models: [legacy, { modelId: 'extra' }] }, [legacy, other]);
  assert.equal(result.groupId, 'legacy');
  assert.equal(result.models[0].id, 'legacy');
  assert.equal(result.providers[0], other);
  const next = prepareProviderGroup({ ...connection, id: 'legacy', models: [result.models[1]] }, result.providers);
  assert.deepEqual(next.removed.map(p => p.id), ['legacy']);
  assert.equal(next.models[0].groupId, 'legacy');
});

test('configured context and input budgets persist independently of output and catalog defaults', () => {
  const result = prepareProviderGroup({ ...connection, baseUrl: 'https://api.openai.com/v1', models: [
    { modelId: 'gpt-5', contextWindow: 65536, maxInputTokens: 32768, maxOutputTokens: 8192, limitsMode: 'custom' },
    { modelId: 'other', contextWindow: 272000, maxInputTokens: '', limitsMode: 'custom' },
    { modelId: 'gpt-5.1', contextWindow: 65536, limitsMode: 'custom' },
  ] }, []);
  const [manual, auto, contextOnly] = result.models;
  assert.deepEqual([manual.contextWindow, manual.maxInputTokens, manual.maxOutputTokens, manual.limitsMode], [65536, 32768, 8192, 'custom']);
  assert.equal(auto.contextWindow, 272000);
  assert.equal(auto.maxInputTokens, undefined);
  assert.equal(contextOnly.contextWindow, 65536);
  assert.equal(contextOnly.maxInputTokens, undefined);
  assert.equal(contextOnly.maxOutputTokens, 128000, 'custom context and automatic input retain the known model output default');
  assert.equal(auto.maxOutputTokens, undefined, 'unknown models must not inherit a catalog output default');
});

test('rejects malformed or larger-than-context input budgets at the persistence boundary', () => {
  for (const maxInputTokens of [-1, 0, 1.5, Infinity, 'not a number', true]) {
    assert.throws(() => prepareProviderGroup({ ...connection, models: [{ modelId: 'model', contextWindow: 32768, maxInputTokens }] }, []), /最大输入 Token 必须为正整数/);
  }
  assert.throws(() => prepareProviderGroup({ ...connection, models: [{ modelId: 'model', contextWindow: 32768, maxInputTokens: 65536 }] }, []), /最大输入 Token 不能超过上下文上限/);
});

test('invalid batches cannot overwrite another service or partially mutate inputs', () => {
  const existing = [{ ...connection, id: 'existing', modelId: 'text' }];
  for (const models of [[], [{ modelId: '' }], [{ modelId: 'x' }, { modelId: ' x ' }], [{ id: 'existing', modelId: 'x' }]]) {
    assert.throws(() => prepareProviderGroup({ ...connection, models }, existing));
  }
  assert.equal(existing[0].modelId, 'text');
  assert.throws(() => prepareProviderGroup({ ...connection, kind: 'local-file', models: [{ modelId: 'a' }, { modelId: 'b' }] }, []));
  assert.throws(() => prepareProviderGroup({ ...connection, apiFormat: 'unsupported', models: [{ modelId: 'a' }] }, []));
});

test('removing a model clears only its selections and assignments', () => {
  const settings = { defaultProviderId: 'a', auxProviderId: 'b', subagents: { providerId: 'a' }, hiddenModelIds: ['a', 'b'] };
  clearModelReferences(settings, ['a']);
  assert.deepEqual(settings, { defaultProviderId: '', auxProviderId: 'b', subagents: { providerId: '' }, hiddenModelIds: ['b'] });
});

test('removing a model preserves explicit memory assignments for recovery', () => {
  const settings = { defaultProviderId: 'main', longMemoryProviderId: 'removed', shortMemoryProviderId: 'main', sessionMemoryProviderId: 'removed' };
  clearModelReferences(settings, ['removed']);
  assert.equal(settings.longMemoryProviderId, 'removed');
  assert.equal(settings.sessionMemoryProviderId, 'removed');
  assert.equal(settings.shortMemoryProviderId, 'main');
});
