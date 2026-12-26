window.createReasoningEditor = (select, provider = {}) => {
  let config = reasoningConfig.normalize(provider);
  const field = select.closest('.field');
  if (field.firstChild?.nodeType === Node.TEXT_NODE) field.firstChild.nodeValue = '当前档位';
  const host = document.createElement('div');
  host.className = 'reasoning-editor';
  host.innerHTML = '<label class="field">推理强度配置<select id="reasoningMode"><option value="auto">自动读取</option><option value="custom">手动配置</option><option value="off">不支持</option></select></label><div id="reasoningCustom" hidden><div class="reasoning-columns"><span>显示名称</span><span>API 值</span><button type="button" class="icon-btn" id="addReasoningOption" title="添加推理选项" aria-label="添加推理选项"><i data-lucide="plus"></i></button></div><div id="reasoningRows"></div></div><p class="subtle" id="reasoningDetection" role="status"></p>';
  field.before(host); host.querySelector('.field').after(field);
  const mode = host.querySelector('#reasoningMode'), rows = host.querySelector('#reasoningRows');
  mode.value = config.reasoningMode;
  const readRows = () => [...rows.children].map(row => ({ label: row.querySelector('[data-label]').value, value: row.querySelector('[data-value]').value }));
  const update = () => {
    config.reasoningMode = mode.value;
    config.reasoningOptions = reasoningConfig.options(readRows());
    const supported = reasoningConfig.uiOptions(config), selected = select.value || config.reasoningLevel;
    select.replaceChildren(new Option('服务默认', ''));
    for (const item of supported) {
      const option = new Option(item.label, item.value); option.setAttribute('translate', 'no'); select.append(option);
    }
    select.value = supported.some(o => o.value === selected) ? selected : '';
    config.reasoningLevel = select.value;
    field.hidden = !supported.length;
    host.querySelector('#reasoningCustom').hidden = mode.value !== 'custom';
    const status = host.querySelector('#reasoningDetection');
    status.hidden = mode.value !== 'auto';
    status.textContent = config.reasoningDetected ? (config.reasoningLevels.length ? '已读取模型推理选项' : '模型未提供推理强度') : '尚未读取模型能力，显示常见选项';
    host.querySelector('#addReasoningOption').disabled = rows.children.length >= 32;
    window.selectControls?.refresh();
  };
  const addRow = (item = { label: '', value: '' }) => {
    const row = document.createElement('div'); row.className = 'reasoning-option-row';
    row.innerHTML = '<input data-label aria-label="显示名称" maxlength="80"><input data-value aria-label="API 值" maxlength="80"><button type="button" class="icon-btn" title="删除推理选项" aria-label="删除推理选项"><i data-lucide="minus"></i></button>';
    row.querySelector('[data-label]').value = item.label;
    row.querySelector('[data-value]').value = item.value;
    row.oninput = update;
    row.querySelector('button').onclick = () => { row.remove(); update(); };
    rows.append(row);
    window.lucide?.createIcons();
  };
  config.reasoningOptions.forEach(addRow);
  mode.onchange = () => {
    if (mode.value === 'custom' && !rows.children.length) (config.reasoningLevels.length ? config.reasoningLevels : reasoningConfig.options(['low', 'medium', 'high'])).forEach(addRow);
    update();
  };
  host.querySelector('#addReasoningOption').onclick = () => { addRow(); update(); rows.lastElementChild.querySelector('input').focus(); };
  select.addEventListener('change', () => { config.reasoningLevel = select.value; });
  update();
  return {
    load(provider) { config = reasoningConfig.normalize(provider); mode.value = config.reasoningMode; rows.replaceChildren(); config.reasoningOptions.forEach(addRow); select.value = ''; update(); },
    detect(levels, known = Array.isArray(levels)) { config.reasoningLevels = reasoningConfig.options(levels); config.reasoningDetected = known; update(); },
    resetModel() { config.reasoningLevels = []; config.reasoningDetected = false; config.reasoningLevel = ''; select.value = ''; update(); },
    value() {
      if (mode.value === 'custom') {
        const raw = readRows();
        if (!raw.length || raw.some(o => !o.label.trim() || !o.value.trim()) || reasoningConfig.options(raw).length !== raw.length) throw new Error('推理选项需填写名称和唯一的 API 值');
      }
      return reasoningConfig.normalize({ ...config, reasoningLevel: select.value });
    },
  };
};
