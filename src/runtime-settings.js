(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.runtimeSettings = value;
})(globalThis, () => {
  const fields = {
    // unlimited: the stored value that means "no cap" (JSON cannot keep Infinity).
    maxRounds: { default: 0, min: 1, max: 1000, unlimited: 0, label: '最大轮次', labelEn: 'Maximum rounds', unit: '轮', unitEn: 'rounds' },
    retries: { default: 5, min: 0, max: 10, label: '请求重试', labelEn: 'Request retries', unit: '次', unitEn: 'attempts' },
    retryBaseMs: { default: 1000, min: 50, max: 10000, label: '退避起点', labelEn: 'Initial backoff', unit: 'ms' },
    retryMaxMs: { default: 60000, min: 1000, max: 300000, label: '最大退避', labelEn: 'Maximum backoff', unit: 'ms' },
    requestTimeoutMs: { default: 180000, min: 1000, max: 1800000, label: '单次请求时限', labelEn: 'Request deadline', unit: 'ms' },
    commandTimeoutMs: { default: 600000, min: 1000, max: 3600000, label: '默认命令时限', labelEn: 'Command deadline', unit: 'ms' },
    taskTimeoutMs: { default: 0, unlimited: 0, min: 1000, max: 14400000, label: '整项任务时限', labelEn: 'Task deadline', unit: 'ms' },
    autoDiagnostics: { default: true, label: '编辑后自动诊断', labelEn: 'Diagnostics after edits' },
    readCache: { default: true, label: '文件读取缓存', labelEn: 'Version-aware read cache' },
  };
  function normalize(value = {}) {
    // Never silently accept a spending limit or hook permission that is not enforced.
    if (Number(value?.maxTaskUsd) > 0 || value?.hooksEnabled === true) throw new Error('Task cost limits and user hooks are not implemented yet; these settings are not available');
    const result = {};
    for (const [key, field] of Object.entries(fields)) {
      if (value[key] == null) result[key] = field.default;
      else if (typeof field.default === 'boolean') {
        if (typeof value[key] !== 'boolean') throw new Error(`${key} must be boolean`);
        result[key] = value[key];
      } else {
        const n = Number(value[key]);
        if (n === field.unlimited) result[key] = n;
        else if (!Number.isFinite(n) || n < field.min || n > field.max || (!field.fraction && !Number.isInteger(n))) throw new Error(`${key}: ${field.min}–${field.max}`);
        else result[key] = n;
      }
    }
    return result;
  }
  function withTaskDeadline(signal, milliseconds) {
    return milliseconds > 0 ? AbortSignal.any([signal, AbortSignal.timeout(milliseconds)]) : signal;
  }
  // Older settings forms saved every default, even when the user edited just one field.
  function upgradeTaskDeadline(runtime, version) {
    if (version || runtime?.taskTimeoutMs !== 1800000 || !Object.keys(fields).every(key => Object.hasOwn(runtime, key))) return runtime;
    return { ...runtime, taskTimeoutMs: 0 };
  }
  return { fields, normalize, withTaskDeadline, upgradeTaskDeadline };
});
