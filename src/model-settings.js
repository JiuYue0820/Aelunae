'use strict';
function sourceButtons(host, selected, change) {
  host.innerHTML = '<div class="source-switch" role="group" aria-label="调用方式"><button type="button" data-source="api">API</button><button type="button" data-source="local">本地</button></div>';
  host.querySelectorAll('[data-source]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.source === selected));
    button.onclick = () => { host.querySelectorAll('[data-source]').forEach(b => b.setAttribute('aria-pressed', String(b === button))); change(button.dataset.source); };
  });
}
function showModelManager(tab) {
  const body = $('#settingsBody');
  renderModelAssignments(body);
  const pane = document.createElement('section'); pane.id = 'modelPane'; pane.className = 'settings-module';
  pane.innerHTML = '<div id="managerList"></div><p id="modelStatus" class="form-status" role="status"></p>';
  body.append(pane);
  const items = state.settings.providers;
  const overview = document.createElement('div'); overview.className = 'settings-model-overview';
  const overviewCopy = document.createElement('div');
  const title = document.createElement('strong'); title.textContent = '服务商与模型';
  const description = document.createElement('small'); description.textContent = '连接云端服务或本地模型，统一管理可用能力。';
  overviewCopy.append(title, description); overview.append(overviewCopy, settingsUI.badge(String(items.length) + ' 个模型'));
  pane.prepend(overview);
  // Ignore DOM refreshes from writes that finish after leaving Model Management.
  const isManagerVisible = () => pane.isConnected && $('#settings').classList.contains('open');
  const handle = action => async () => { try { await action(); } catch (error) { if (isManagerVisible()) pane.querySelector('#modelStatus').textContent = error.message; } };

  if (!items.length) {
    const section = settingsUI.section($('#managerList'), { card: false });
    settingsUI.empty(section, { icon: 'layers-3', title: '暂无模型', note: '添加一个云端服务或本地模型后即可开始对话。' });
  }

  if (items.length) {
    const groups = new Map();
    for (const item of items) { const id = item.groupId || item.id; if (!groups.has(id)) groups.set(id, []); groups.get(id).push(item); }
    for (const [groupId, members] of groups) {
      const item = members[0], enabled = members.some(p => !state.settings.hiddenModelIds?.includes(p.id));
      const row = document.createElement('div'); row.className = 'provider-group provider-service'; row.dataset.providerGroup = groupId; row.classList.toggle('enabled', enabled);
      const label = document.createElement('button'); label.type = 'button'; label.className = 'provider-service-label'; label.title = item.name;
      const asset = PROVIDER_ICONS[item.name];
      label.innerHTML = (asset ? `<span class="provider-brand-icon" style="--provider-icon:url('./assets/providers/${asset}.svg')" aria-hidden="true"></span>` : icon(['ollama', 'local-file'].includes(item.kind) ? 'hard-drive' : 'server')) + `<strong translate="no">${escape(item.name)}</strong>`;
      label.onclick = () => renderProviders(item); row.append(label);
      const toggle = button('power', enabled ? '停用服务商' : '启用服务商', handle(async () => {
        const previous = state.settings.hiddenModelIds || [], previousDefault = state.settings.defaultProviderId, ids = members.map(p => p.id);
        state.settings.hiddenModelIds = enabled ? [...new Set([...previous, ...ids])] : previous.filter(id => !ids.includes(id));
        if (enabled && ids.includes(state.settings.defaultProviderId)) state.settings.defaultProviderId = items.find(p => !state.settings.hiddenModelIds.includes(p.id))?.id || '';
        if (!enabled && !state.settings.defaultProviderId) state.settings.defaultProviderId = item.id;
        try { await persist(); } catch (error) { state.settings.hiddenModelIds = previous; state.settings.defaultProviderId = previousDefault; throw error; }
        renderModelChoice(); if (isManagerVisible()) showModelManager();
      }));
      toggle.classList.add('provider-service-enable'); toggle.setAttribute('aria-pressed', String(enabled));
      const edit = button('pencil', '编辑服务商', () => renderProviders(item));
      const remove = button('trash-2', '删除服务商', handle(async () => {
        if (!await appConfirm({ title: '删除服务商？', message: `将删除“${item.name}”及其 ${members.length} 个模型，之后可重新添加。`, accept: '删除服务商', icon: 'trash-2' })) return;
        const result = await api.deleteProviderGroup(groupId);
        state.settings.providers = result.providers;
        for (const key of Object.keys(state.settings)) if (key.endsWith('ProviderId') && result.removedIds.includes(state.settings[key])) state.settings[key] = '';
        state.settings.hiddenModelIds = (state.settings.hiddenModelIds || []).filter(id => !result.removedIds.includes(id));
        if (result.removedIds.includes(state.settings.subagents?.providerId)) state.settings.subagents.providerId = '';
        renderModelChoice(); await persist(); if (isManagerVisible()) showModelManager();
      }));
      remove.classList.add('provider-service-delete'); row.append(toggle, edit, remove); $('#managerList').append(row);
    }
  }

  const add = settingsUI.action('添加服务商', () => renderProviders(), { icon: 'plus', variant: 'primary' });
  add.id = 'addModel'; overview.append(add);
  icons();
  body.closest('.settings-content').scrollTop = 0;
}

function confirmModelTier(tier) {
  if (tier === 'alpha') return appConfirm({
    title: '切换到 Thinking-Alpha？', accept: '使用 Alpha',
    message: 'Alpha 使用 DeepSeek Max。每次发送先在空上下文探测 We need，最多 3 次，每次最多 48 个输出 Token。通过后在当前任务前加入简短示例，并检查每轮思考的开头，包括工具调用后的续答。开头不匹配时继续重试，直到匹配、手动停止、达到任务时限或请求失败。已完成的工具操作会保留。Max 思考、探测和重试都会增加 Token 用量和等待时间。',
  });
  return appConfirm({
    title: '开启 Ultra 协作？', accept: '使用 Ultra',
    message: 'Ultra 让主模型在当前会话把独立任务交给子代理并行处理，再汇总结果。主模型的推理档位保持不变。每个子代理都有自己的输入、输出和思考 Token，汇总也会消耗主模型的 Token，因此总费用可能增加。文件与命令仍遵循当前会话的审批。',
  });
}

function renderModelAssignments(body) {
  body.innerHTML = '';
  const section = settingsUI.section(body, { title: '默认模型' });
  const items = state.settings.providers.filter(item => item.kind !== 'demo' && !state.settings.hiddenModelIds?.includes(item.id));
  for (const [id, key, label, note] of [
    ['assignLlm', 'defaultProviderId', '主模型', '新会话默认使用这个模型。也可以在某个会话中单独选择其他模型，不影响这里的默认值。'],
    ['assignAux', 'auxProviderId', '附属模型', '用于生成会话标题等轻量任务。可留空；没有单独指定时，相关任务会使用主模型。'],
  ]) {
    const select = document.createElement('select'); select.id = id;
    select.dataset.searchable = 'true'; select.dataset.labelLimit = '24';
    const available = items.some(item => item.id === state.settings[key]);
    select.innerHTML = `<option value="">${state.settings[key] && !available ? '当前模型不可用' : '未指定'}</option>` + items.map(item => `<option translate="no" value="${escape(item.id)}">${escape(item.displayName || item.name)}</option>`).join('');
    select.value = available ? state.settings[key] : '';
    select.onchange = async () => {
      const previous = state.settings[key], next = select.value;
      state.settings[key] = next;
      try { await persist(); renderModelChoice(); status.textContent = '已保存'; }
      catch (error) { if (state.settings[key] === next) state.settings[key] = previous; select.value = previous || ''; window.selectControls?.refresh(); status.textContent = error.message; }
    };
    settingsUI.row(section, { label, note, control: select, id: id + 'Row' });
  }
  const status = document.createElement('p'); status.id = 'assignmentStatus'; status.className = 'form-status'; status.setAttribute('role', 'status');
  section.append(status);
}

function renderProviderEditor(editing = null, preset = null) {
  const body = $('#settingsBody');
  const initial = editing || preset || {};
  const defaultContext = 32768;
  const defaultFormat = 'openai-chat-completions';
  const newModel = (model = {}) => ({ contextWindow: defaultContext, ...model });
  const groupId = editing && (editing.groupId || editing.id);
  const savedModels = editing ? state.settings.providers.filter(p => (p.groupId || p.id) === groupId) : [];
  const originals = new Map(savedModels.map(model => [model.id, model]));
  const modelDrafts = savedModels.length ? savedModels.map(model => ({ ...model })) : [newModel(initial)];
  let modelIndex = Math.max(0, modelDrafts.findIndex(p => p.id === editing?.id));
  const counts = [[8192, '8K'], [16384, '16K'], [32768, '32K'], [65536, '64K'], [131072, '128K'],
    [200000, '200K'], [262144, '256K'], [272000, '272K'], [400000, '400K'], [1048576, '1M']];
  const exactCount = value => Number(value).toLocaleString('en-US');
  const limitField = (id, label, auto = false) => `<div class="field"><label id="${id}Label" for="${id}">${label}</label><select id="${id}" aria-labelledby="${id}Label">
    ${auto ? '<option value="">自动</option>' : ''}${counts.map(([count, name]) => `<option value="${count}" translate="no">${name} · ${exactCount(count)}</option>`).join('')}
    <option value="custom">自定义</option></select><input id="${id}Custom" type="text" inputmode="numeric" autocomplete="off" aria-labelledby="${id}Label" placeholder="自定义" hidden></div>`;
  const heading = editing ? '编辑服务商' : preset?.name || '自定义配置';
  body.innerHTML = `
    <div class="subpage-header"><button class="icon-btn" type="button" id="modelsBack" title="${editing ? '返回模型列表' : '返回服务商列表'}">${icon('arrow-left')}</button><strong${!editing && preset?.name ? ' translate="no"' : ''}>${escape(heading)}</strong></div>
    <form id="providerForm" class="model-editor provider-editor">
      <div class="provider-editor-pair">
        <div class="field"><span>调用方式</span><div id="llmSource"></div></div>
        <label class="field">模型组名称<input id="providerName" required value="${escape(initial.name)}"></label>
      </div>
      <label class="field">API Key<input id="providerKey" type="password" autocomplete="off" placeholder="${editing?.keyUnreadable ? '当前密钥不可用，请重新填写' : editing?.keyUnavailable ? '加密服务暂不可用，请稍后重试' : editing?.hasKey ? '已加密保存，留空保持' : '本地服务可留空'}"></label>${editing?.keyUnreadable || editing?.keyUnavailable ? `<p class="provider-key-warning" role="alert">${editing.keyUnavailable ? '系统加密服务暂不可用，原凭据保留，请稍后重试。' : '已保存的密钥无法解密，原凭据仍保留。请确认当前 Windows 账户；如需恢复使用，请在此重新输入 API Key 后保存。若更改服务地址并保存，旧 Key 会被清除。'}</p>` : editing?.hasKey ? '<p class="provider-key-hint">更改服务地址并保存会清除已保存的 Key。</p>' : ''}
      <label class="field">Base URL<input id="providerUrl" type="url" required></label>
      <div class="provider-editor-pair provider-model-id-row">
        <div class="field"><label for="providerModel">模型 ID</label><div class="provider-model-id-control">
          <input id="providerModel" required autocomplete="off" spellcheck="false"><button type="button" class="settings-action" id="detectModels">获取</button>
        </div></div>
        <button type="button" class="settings-action" id="addProviderModel" title="添加模型" aria-label="添加模型">${icon('plus')}</button>
      </div>
      <div class="provider-editor-models">
        <div class="provider-discovery" hidden><select id="detectedModels" aria-label="检测到的模型" data-searchable="true" disabled></select></div>
        <div id="providerModelTabs" class="provider-model-tabs" role="tablist" aria-label="模型配置"></div>
      </div>
      <div class="provider-editor-pair">
        ${limitField('providerContext', '上下文上限')}
        ${limitField('providerMaxInput', '最大输入 Token', true)}
      </div>
      <p class="provider-limit-hint" id="providerLimitHint">可按服务商的模型规格选择；实际输入还会为输出预留空间。</p>
      <p class="provider-limit-error" id="providerLimitError" role="alert" hidden></p>
      <section class="provider-strength" aria-labelledby="providerStrengthLabel">
        <h3 id="providerStrengthLabel">推理强度</h3>
        <label class="field">当前档位<select id="providerReasoning"><option value="">服务默认</option></select></label>
      </section>
      <div id="providerAlpha" hidden></div>
      <div class="provider-editor-pair provider-model-options">
        <label class="field">显示名称<input id="providerDisplay" placeholder="默认使用模型 ID"></label>
        <label class="check-row"><input type="checkbox" id="providerVision">支持图片输入</label>
      </div>
      <details id="providerConnectionOptions" class="provider-connection-options">
        <summary>${icon('chevron-right')}<span>连接选项</span></summary>
        <label class="field">接口格式<select id="providerFormat">${providerFormats.map(format => `<option value="${format.id}" translate="no">${format.name}</option>`).join('')}</select></label>
        <label class="field">本地引擎<select id="providerKind"><option value="openai" hidden>API</option><option value="ollama">本地 · Ollama</option><option value="local-file">本地 · 模型文件</option></select></label>
        <div id="localFileFields" hidden>
          <label class="field">模型文件路径<input id="localModelPath" placeholder="例如 D:\\Models\\model.gguf" value="${escape(initial.localModelPath)}"></label>
          <label class="field">本地启动命令<input id="localExecutable" value="${escape(initial.localExecutable || 'llama-server')}" placeholder="llama-server"></label>
        </div>
        ${editing?.hasKey ? '<label class="check-row"><input id="clearKey" type="checkbox">清除已保存的 Key</label>' : ''}
      </details>
      <footer class="provider-editor-footer">
        <p class="form-status" id="providerStatus" role="status"></p>
        <div class="form-actions">
          ${editing ? '<button type="button" class="settings-action" id="cancelEdit">取消编辑</button>' : ''}
          <button type="button" class="settings-action" id="testProvider">检测连通</button>
          <button type="submit" class="settings-action primary">保存</button>
        </div>
      </footer>
    </form>`;
  const form = body.querySelector('#providerForm');
  const byId = id => form.querySelector('#' + id);
  const alphaHost = byId('providerAlpha');
  const alphaSection = settingsUI.section(alphaHost, { title: 'Thinking-Alpha', card: false });
  const alphaRow = settingsUI.switchRow(alphaSection, {
    id: 'thinkingAlphaEnabled', label: '启用 Thinking-Alpha', note: '在此模型的强度选择器中显示 Alpha。切换前会说明 Max、前缀检查与额外 Token 用量。',
    onChange: value => { modelDrafts[modelIndex].thinkingAlphaEnabled = value; },
  });
  const alphaToggle = alphaRow.querySelector('input');
  function syncAlpha() {
    const supported = modelModes.supportsAlpha({ ...connection(), modelId: modelId.value.trim() });
    alphaHost.hidden = alphaToggle.disabled = !supported;
    alphaToggle.checked = supported && modelDrafts[modelIndex].thinkingAlphaEnabled === true;
  }
  const kind = byId('providerKind'), format = byId('providerFormat'), url = byId('providerUrl'), key = byId('providerKey');
  const localFields = byId('localFileFields'), localPath = byId('localModelPath'), executable = byId('localExecutable');
  const connectionOptions = byId('providerConnectionOptions'), clearKey = byId('clearKey');
  const modelId = byId('providerModel'), display = byId('providerDisplay'), vision = byId('providerVision');
  const tabs = byId('providerModelTabs'), list = byId('detectedModels'), discovery = list.parentElement;
  const detectButton = byId('detectModels'), testButton = byId('testProvider'), addButton = byId('addProviderModel');
  const status = byId('providerStatus'), limitError = byId('providerLimitError');
  const footer = status.parentElement, modelRows = discovery.parentElement;
  const submit = form.querySelector('[type=submit]');
  const back = () => editing ? renderModelManager() : renderProviderPicker(preset?.name || 'custom');
  body.querySelector('#modelsBack').onclick = back;
  byId('cancelEdit')?.addEventListener('click', back);

  const normalizeUrl = value => String(value || '').trim().replace(/\/+$/, '');
  const connection = () => ({ id: editing?.id, kind: kind.value, apiFormat: format.value, baseUrl: normalizeUrl(url.value),
    localModelPath: localPath.value, localExecutable: executable.value });
  const credentials = () => kind.value === 'openai' ? { apiKey: key.value, clearKey: Boolean(clearKey?.checked) } : {};
  const uiActive = () => form.isConnected && $('#settings').classList.contains('open');
  const showStatus = (message = '', error = false, inline = false) => {
    const host = inline ? modelRows : footer;
    if (status.parentElement !== host) host.prepend(status);
    status.textContent = message;
    status.classList.toggle('error', error);
  };
  let detectedMetadata = new Map(), activeProbe = null;
  const syncProbeButtons = () => { detectButton.disabled = testButton.disabled = Boolean(activeProbe) || submit.disabled; };
  function invalidateProbe() {
    activeProbe = null;
    detectedMetadata.clear();
    discovery.hidden = list.disabled = true;
    list.replaceChildren();
    syncProbeButtons(); showStatus(); window.selectControls?.refresh();
  }
  const urls = { openai: '', ollama: 'http://127.0.0.1:11434/v1', 'local-file': 'http://127.0.0.1:8080/v1' };
  kind.value = initial.kind || 'openai';
  let previousKind = kind.value, localKind = kind.value === 'local-file' ? 'local-file' : 'ollama';
  let apiFormat = initial.apiFormat || defaultFormat;
  if (initial.baseUrl != null) urls[previousKind] = initial.baseUrl;
  url.value = urls[previousKind];
  connectionOptions.open = previousKind === 'local-file';
  const paintSource = () => {
    const isApi = kind.value === 'openai', isFile = kind.value === 'local-file';
    format.value = isApi ? apiFormat : defaultFormat;
    format.disabled = format.closest('.field').hidden = !isApi;
    kind.closest('.field').hidden = isApi;
    key.closest('.field').hidden = !isApi;
    if (clearKey) clearKey.closest('.check-row').hidden = !isApi;
    localFields.hidden = !isFile;
    localPath.required = executable.required = isFile;
    url.placeholder = isApi ? providerFormats.find(item => item.id === format.value).baseUrl : urls[kind.value];
    addButton.disabled = isFile || modelDrafts.length >= 100;
    syncAlpha(); window.selectControls?.refresh();
  };
  function updateSource() {
    if (previousKind === kind.value) return;
    urls[previousKind] = url.value;
    url.value = urls[kind.value];
    if (kind.value !== 'openai') localKind = kind.value;
    previousKind = kind.value;
    invalidateProbe(); paintSource();
  }
  sourceButtons(byId('llmSource'), previousKind === 'openai' ? 'api' : 'local', mode => {
    kind.value = mode === 'api' ? 'openai' : localKind;
    if (previousKind === 'openai' && mode === 'local') connectionOptions.open = true;
    updateSource();
  });
  kind.onchange = updateSource;
  format.onchange = () => {
    const selected = providerFormats.find(item => item.id === format.value);
    if (!selected || kind.value !== 'openai') return;
    apiFormat = selected.id;
    const defaultUrl = selected.baseUrl;
    if (!url.value || providerFormats.some(item => item.baseUrl === normalizeUrl(url.value))) url.value = defaultUrl;
    url.placeholder = defaultUrl;
    syncAlpha(); invalidateProbe();
  };
  for (const input of [url, key, localPath, executable]) input.addEventListener('input', invalidateProbe);
  clearKey?.addEventListener('change', invalidateProbe);
  url.addEventListener('input', syncAlpha);
  form.addEventListener('invalid', event => { if (connectionOptions.contains(event.target)) connectionOptions.open = true; }, true);

  function clearLimitError() {
    limitError.hidden = true;
    limitError.textContent = '';
    for (const target of form.querySelectorAll('[aria-describedby="providerLimitError"]')) {
      target.removeAttribute('aria-describedby'); target.removeAttribute('aria-invalid');
    }
  }
  function limitControl(id) {
    const select = byId(id), input = byId(id + 'Custom');
    const changed = () => { modelDrafts[modelIndex].limitsMode = 'custom'; clearLimitError(); };
    select.onchange = () => { input.hidden = select.value !== 'custom'; changed(); };
    input.oninput = changed;
    return {
      value() { return input.hidden ? (select.value || undefined) : input.value; },
      isCustom() { return !input.hidden; },
      load(value, custom = false) {
        select.querySelector('[data-exact-count]')?.remove();
        if (!custom && value && ![...select.options].some(option => option.value === String(value))) {
          const option = new Option(exactCount(value), value);
          option.dataset.exactCount = ''; option.setAttribute('translate', 'no');
          const next = [...select.options].find(option => option.value === 'custom' || Number(option.value) > Number(value));
          select.add(option, next);
        }
        select.value = custom ? 'custom' : value ?? '';
        input.hidden = !custom; input.value = custom ? value ?? '' : '';
      },
      focusInvalid(message) {
        const target = input.hidden ? select.closest('.select-control')?.querySelector('.select-trigger') || select : input;
        target.setAttribute('aria-invalid', 'true'); target.setAttribute('aria-describedby', limitError.id);
        limitError.textContent = message; limitError.hidden = false; target.focus();
      },
    };
  }
  const context = limitControl('providerContext'), maxInput = limitControl('providerMaxInput');
  const reasonSelect = byId('providerReasoning'), reasoning = createReasoningEditor(reasonSelect, initial);

  const currentModelId = () => modelId.value.trim();
  function storeModel() {
    const model = modelDrafts[modelIndex];
    Object.assign(model, { modelId: currentModelId(), displayName: display.value.trim(), vision: vision.checked,
      contextWindow: context.value(), contextCustom: context.isCustom(), maxInputTokens: maxInput.value(), maxInputCustom: maxInput.isCustom(),
      ...reasoning.value() });
  }
  function syncDiscoveredSelection() { list.selectedIndex = [...list.options].findIndex(option => option.value === currentModelId()); }
  function applyDiscoveredModel() {
    const metadata = detectedMetadata.get(currentModelId());
    if (!metadata) return;
    const model = modelDrafts[modelIndex];
    if (model.limitsMode !== 'custom') {
      if (metadata.contextWindow) context.load(metadata.contextWindow);
      if (metadata.maxInputTokens) maxInput.load(metadata.maxInputTokens);
      clearLimitError();
    }
    if (!model.visionEdited && typeof metadata.vision === 'boolean') vision.checked = metadata.vision;
    if (metadata.reasoningDetected || Array.isArray(metadata.reasoningLevels)) reasoning.detect(metadata.reasoningLevels, metadata.reasoningDetected === true);
  }
  let lastModelId = '';
  function paintTabs() {
    tabs.replaceChildren();
    tabs.hidden = modelDrafts.length === 1 && !currentModelId();
    modelDrafts.forEach((model, index) => {
      const row = document.createElement('div'); row.className = 'provider-model-tab';
      const choose = document.createElement('button'); choose.type = 'button'; choose.dataset.providerModel = index;
      choose.setAttribute('role', 'tab'); choose.setAttribute('aria-selected', String(index === modelIndex));
      choose.innerHTML = icon('box') + '<span></span>';
      const label = index === modelIndex ? currentModelId() : model.modelId;
      choose.lastElementChild.textContent = label || '未命名模型'; choose.lastElementChild.translate = !label;
      choose.onclick = () => { if (switchModel(index)) tabs.querySelector(`[data-provider-model="${index}"]`).focus(); };
      const remove = button('x', '移除模型', () => {
        try {
          if (index !== modelIndex) storeModel();
          modelDrafts.splice(index, 1); if (!modelDrafts.length) modelDrafts.push(newModel());
          loadModel(index < modelIndex ? modelIndex - 1 : Math.min(modelIndex, modelDrafts.length - 1));
          modelId.focus();
        } catch (error) { showStatus(error.message, true); }
      });
      remove.type = 'button'; row.append(choose, remove); tabs.append(row);
    });
    addButton.disabled = kind.value === 'local-file' || modelDrafts.length >= 100;
    icons();
  }
  function loadModel(index) {
    modelIndex = index;
    const model = modelDrafts[index];
    modelId.value = model.modelId || ''; lastModelId = currentModelId();
    display.value = model.displayName || ''; vision.checked = Boolean(model.vision);
    context.load(model.contextWindow ?? defaultContext, model.contextCustom);
    maxInput.load(model.maxInputTokens, model.maxInputCustom);
    clearLimitError(); syncDiscoveredSelection();
    reasoning.load({ ...model, baseUrl: normalizeUrl(url.value) }); syncAlpha(); paintTabs();
  }
  function switchModel(index) {
    if (index === modelIndex) return true;
    try { storeModel(); showStatus(); loadModel(index); return true; }
    catch (error) { showStatus(error.message, true); return false; }
  }
  function addModelDraft() {
    if (addButton.disabled || !currentModelId()) { modelId.focus(); return false; }
    try { storeModel(); showStatus(); modelDrafts.push(newModel()); loadModel(modelDrafts.length - 1); return true; }
    catch (error) { showStatus(error.message, true); return false; }
  }
  addButton.onclick = () => { if (addModelDraft()) modelId.focus(); };
  vision.onchange = () => { modelDrafts[modelIndex].visionEdited = true; };
  modelId.oninput = () => {
    const value = currentModelId();
    syncDiscoveredSelection();
    if (value !== lastModelId) {
      if (modelDrafts[modelIndex].limitsMode !== 'custom' && detectedMetadata.has(lastModelId)) {
        context.load(defaultContext); maxInput.load(); clearLimitError();
      }
      lastModelId = value; reasoning.resetModel(); applyDiscoveredModel();
    }
    const label = tabs.querySelector(`[data-provider-model="${modelIndex}"] span`);
    label.textContent = value || '未命名模型'; label.translate = !value;
    tabs.hidden = modelDrafts.length === 1 && !value;
    syncAlpha(); window.selectControls?.refresh();
  };
  list.onchange = () => {
    const selected = list.value;
    if (!selected) return;
    const found = modelDrafts.findIndex((model, index) => (index === modelIndex ? currentModelId() : model.modelId) === selected);
    if (found >= 0) { if (switchModel(found)) applyDiscoveredModel(); syncDiscoveredSelection(); return; }
    if (currentModelId() && kind.value !== 'local-file' && !addModelDraft()) { syncDiscoveredSelection(); return; }
    modelId.value = selected;
    modelId.dispatchEvent(new Event('input', { bubbles: true }));
  };

  async function probe(wantModels) {
    if (activeProbe || submit.disabled) return;
    const request = { ...connection(), ...credentials() };
    if (kind.value !== 'openai') request.clearKey = true; // Never send a stored API key from the local editor.
    const pending = activeProbe = {};
    syncProbeButtons(); showStatus('正在检测…', false, wantModels);
    try {
      const result = await api.testProvider(request);
      if (activeProbe !== pending || submit.disabled || !uiActive()) return;
      if (!result.ok) { showStatus(result.message, true, wantModels); return; }
      if (!wantModels) { showStatus(result.message || '连接成功'); return; }
      const models = [...new Set(result.models || [])].filter(id => typeof id === 'string' && id);
      detectedMetadata = new Map(Object.entries(result.metadata || {}));
      list.replaceChildren(...models.map(id => { const option = new Option(id, id); option.translate = false; return option; }));
      discovery.hidden = list.disabled = !models.length;
      list.dataset.placeholder = `选择模型 · ${models.length} 个`;
      list.dataset.summary = `全部模型 · ${models.length} 个`;
      syncDiscoveredSelection(); applyDiscoveredModel(); icons();
      showStatus(`连接成功 · ${models.length} 个模型`, false, !models.length);
    } catch (error) { if (activeProbe === pending && !submit.disabled && uiActive()) showStatus(error.message, true, wantModels); }
    finally { if (activeProbe === pending) { activeProbe = null; syncProbeButtons(); } }
  }
  detectButton.onclick = () => probe(true);
  testButton.onclick = () => probe(false);

  const positiveCount = value => /^\d+$/.test(String(value).trim()) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    clearLimitError(); showStatus();
    try {
      storeModel();
      const payload = { ...connection(), ...credentials(), name: byId('providerName').value.trim(), models: [] };
      for (const [index, model] of modelDrafts.entries()) {
        const contextWindow = Number(model.contextWindow);
        if (!positiveCount(model.contextWindow) || contextWindow < 1024 || contextWindow > 2000000) {
          loadModel(index); context.focusInvalid('上下文上限必须为 1,024 至 2,000,000 的整数'); return;
        }
        const input = model.maxInputTokens;
        if (input != null && (!positiveCount(input) || Number(input) > contextWindow)) {
          loadModel(index); maxInput.focusInvalid(positiveCount(input) ? '最大输入 Token 不能超过上下文上限' : '最大输入 Token 必须为正整数'); return;
        }
        const original = originals.get(model.id);
        const unchanged = original && original.modelId === model.modelId && normalizeUrl(original.baseUrl) === payload.baseUrl &&
          (original.apiFormat || defaultFormat) === payload.apiFormat && original.kind === payload.kind &&
          (payload.kind !== 'local-file' || original.localModelPath === payload.localModelPath.trim());
        payload.models.push({ id: model.id, modelId: model.modelId, displayName: model.displayName || model.modelId,
          vision: Boolean(model.vision), ...reasoningConfig.normalize({ ...model, baseUrl: payload.baseUrl }),
          thinkingAlphaEnabled: modelModes.alphaEnabled({ ...model, ...payload }),
          contextWindow, ...(input != null && { maxInputTokens: Number(input) }),
          ...(unchanged && original.maxOutputTokens != null && { maxOutputTokens: original.maxOutputTokens }),
          // The form saves the visible pair, including Auto input, not a catalog override.
          limitsMode: 'custom',
        });
      }
      activeProbe = null;
      submit.disabled = true; syncProbeButtons();
      const result = await api.saveProviderGroup(payload);
      state.settings.providers = result.providers; state.settings.defaultProviderId = result.defaultProviderId;
      const removed = new Set(result.removedIds);
      for (const field of Object.keys(state.settings)) if (field.endsWith('ProviderId') && removed.has(state.settings[field])) state.settings[field] = '';
      for (const session of state.sessions) {
        if (removed.has(session.providerId)) session.providerId = '';
        if (!modelModes.alphaEnabled(result.providers.find(provider => provider.id === session.thinkingAlphaProviderId))) delete session.thinkingAlphaProviderId;
      }
      state.settings.hiddenModelIds = result.hiddenModelIds;
      if (removed.has(state.settings.subagents?.providerId)) state.settings.subagents.providerId = '';
      await persist(); renderModelChoice();
      if (uiActive()) { renderModelManager(); notice('模型已保存'); }
    } catch (error) { if (form.isConnected) showStatus(error.message, true); }
    finally { submit.disabled = false; syncProbeButtons(); }
  };
  paintSource(); loadModel(modelIndex);
  body.scrollTop = 0; body.closest('.settings-content').scrollTop = 0;
}
