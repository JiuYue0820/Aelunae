(() => {
  // The unlimited round budget parks the slider one step past its finite cap.
  const NO_ROUNDS_LIMIT = 101;
  window.renderRuntimeSettings = (host, settings, save, { compact = false } = {}) => {
    const { fields, normalize } = window.runtimeSettings;
    const values = normalize(settings.runtime);
    const section = compact ? host : settingsUI.section(host, { title: '任务运行', id: 'settingsRuntime', note: '轮次上限、请求重试、执行时限和验证策略。新设置从下一项任务生效。' });
    const notes = {
      retries: '请求暂时失败时的重试次数。设为 0 时，失败后立即停止，不再自动重试。',
      retryBaseMs: '第一次重试前等待的时间（毫秒）。',
      retryMaxMs: '连续失败时，单次重试最多等待多久（毫秒）。',
      requestTimeoutMs: '等待一次模型请求的最长时间（毫秒）。',
      commandTimeoutMs: '默认允许单条终端命令运行的最长时间（毫秒）。',
      taskTimeoutMs: window.i18n.translate('整项任务时限（毫秒）。0 表示无限制。'),
      autoDiagnostics: compact ? '修改文件后，自动检查常见错误。' : '编辑支持的文件后自动检查常见错误，并将诊断结果反馈给助手。',
      readCache: '重复读取未修改的文件时复用结果，以减少磁盘访问。',
    };
    const commit = (key, value) => { settings.runtime = normalize({ ...normalize(settings.runtime), [key]: value }); save(); };
    for (const [key, field] of Object.entries(fields)) {
      if (compact && !['maxRounds', 'retries', 'taskTimeoutMs', 'autoDiagnostics', 'readCache'].includes(key)) continue;
      if (key === 'maxRounds' && !compact) {
        const slider = settingsUI.sliderRow(section, {
          label: field.label, note: '单项任务允许的模型响应轮数',
          value: values[key] === field.unlimited ? NO_ROUNDS_LIMIT : values[key], min: 1, max: NO_ROUNDS_LIMIT,
          format: value => value >= NO_ROUNDS_LIMIT ? '无限制' : String(value),
          onInput: value => commit(key, value >= NO_ROUNDS_LIMIT ? field.unlimited : value),
        });
        slider.querySelector('input').dataset.runtimeSetting = key;
        continue;
      }
      if (typeof field.default === 'boolean') {
        const row = settingsUI.switchRow(section, { label: field.label, note: notes[key], value: values[key], onChange: value => commit(key, value) });
        row.querySelector('input').dataset.runtimeSetting = key;
      } else {
        const input = document.createElement('input'); input.type = 'number';
        const minutes = compact && key === 'taskTimeoutMs';
        input.min = field.unlimited ?? field.min; input.max = minutes ? field.max / 60000 : field.max;
        input.step = minutes ? 'any' : field.fraction ? '0.01' : '1';
        input.value = minutes ? values[key] / 60000 : values[key];
        input.dataset.runtimeSetting = key; input.setAttribute('aria-label', field.label);
        input.onchange = () => {
          try {
            if (minutes && input.valueAsNumber > 0 && input.valueAsNumber < field.min / 60000) throw new Error('时限最少 1 秒，或设为 0 表示不限。');
            commit(key, minutes ? Math.round(input.valueAsNumber * 60000) : compact ? input.valueAsNumber : Number(input.value));
            input.setCustomValidity('');
          }
          catch (error) { input.setCustomValidity(error.message); input.reportValidity(); }
        };
        settingsUI.row(section, { label: field.label, note: minutes ? '单位为分钟；0 表示不限。' : key === 'maxRounds' ? '每项任务最多执行多少轮，0 表示不限。' : notes[key] || field.unit, control: input });
      }
    }
  };
})();
