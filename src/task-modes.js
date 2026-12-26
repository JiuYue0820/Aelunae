(function (root) {
  const lifetime = typeof module === 'object' && module.exports ? require('./lifetime-mode') : root.lifetimeMode;
  const definitions = [
    { id: 'work', label: 'Work', icon: 'briefcase-business', description: '文档、研究与桌面协作', placeholder: '说说你想完成的事…', prompt: 'Task mode: work. Handle everyday tasks, research, professional documents, software development and desktop assistance according to the request. For papers, reports, articles, PDF/Word documents, spreadsheets and presentations, identify the audience, sources and output format. Preserve source attribution, distinguish evidence from inference and never invent citations. Choose suitable tools or Skills, use code as needed and follow existing project conventions. Keep multi-step work coherent and verify the resulting files, code or desktop state before handing over the deliverable. This mode grants no additional permissions.' },
    { id: 'code', label: 'Code', icon: 'code-2', description: '开发、调试与代码审查', placeholder: '描述要开发的功能、修复的问题或审查的代码…', prompt: 'Task mode: code. Prioritize software development, debugging, code review and technical investigation. Read the repository and applicable project instructions before editing. Follow existing architecture, preserve unrelated user edits, make focused changes and verify with relevant tests or runtime checks. Diagnose root causes and report concrete file changes and verification limits. Use tools to implement requested changes; provide an explanation rather than edits when the user asks only for analysis.' },
  ];
  const limits = { count: 50, name: 32, description: 160, prompt: 8000 };
  const isGroupId = id => typeof id === 'string' && /^group-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);
  function fields(item) {
    if (typeof item?.name !== 'string' || typeof item?.prompt !== 'string' ||
        (item.description != null && typeof item.description !== 'string')) return null;
    const name = item.name.trim().replace(/\s+/g, ' '), description = (item.description || '').trim().replace(/\s+/g, ' '), prompt = item.prompt.trim();
    if (!name || !prompt || name.length > limits.name || description.length > limits.description || prompt.length > limits.prompt ||
        [name, description, prompt].some(value => value.includes('\0'))) return null;
    return { name, description, prompt };
  }
  function normalizeGroups(items, { migrateWork = true } = {}) {
    if (!Array.isArray(items)) return [];
    const ids = new Set(), names = new Set([...definitions, lifetime.definition].map(mode => mode.label.toLowerCase())), groups = [];
    const candidates = items.slice(0, limits.count);
    // Work used to be available as a custom name. Reserve existing suffixes
    // before renaming so a later group never loses its ID or instructions.
    const taken = new Set(candidates.map(item => fields(item)?.name.toLowerCase()));
    for (const item of candidates) {
      if (!isGroupId(item?.id) || ids.has(item.id)) continue;
      const valid = fields(item);
      if (!valid) continue;
      if (migrateWork && valid.name.toLowerCase() === 'work') {
        const base = valid.name;
        let n = 2;
        do { valid.name = base + ' (' + n++ + ')'; } while (taken.has(valid.name.toLowerCase()));
        taken.add(valid.name.toLowerCase());
      }
      if (names.has(valid.name.toLowerCase())) continue;
      ids.add(item.id); names.add(valid.name.toLowerCase()); groups.push({ id: item.id, ...valid });
    }
    return groups;
  }
  const group = (id, groups) => (Array.isArray(groups) && isGroupId(id)) ? groups.find(item => item.id === id) : undefined;
  const customDefinition = item => ({ ...item, label: item.name, description: item.description || '自定义会话组', placeholder: '说说你想完成的事…', icon: 'messages-square', custom: true });
  const list = (groups = [], includeLifetime = false) => [...definitions, ...(includeLifetime ? [lifetime.definition] : []), ...groups.map(customDefinition)];
  const normalize = (value, groups) => value === lifetime.id || definitions.some(mode => mode.id === value) || group(value, groups) ? value : 'work';

  function normalizeState({ settings, sessions, activeSessionId, builtinPlugins }) {
    const groups = settings.sessionGroups = normalizeGroups(settings.sessionGroups);
    const active = sessions.find(session => session.id === activeSessionId);
    const selected = settings.taskMode || active?.mode;
    for (const session of sessions) session.mode = normalize(session.mode, groups);
    settings.taskMode = selected === lifetime.id && builtinPlugins?.lifetime === false ? 'work' : normalize(selected, groups);

    // Collapse only the navigation pointers. Keep each session and its draft intact.
    const recent = settings.modeSessions ||= {};
    const legacy = ['all', 'painting', 'daily', 'deep', 'Daily', 'Deep'];
    const candidates = [recent.work, ...legacy.map(key => recent[key])];
    if (settings.taskMode === 'work') candidates.unshift(activeSessionId, recent[selected]);
    const work = candidates.find(id => id && sessions.some(s => s.id === id && !s.archivedAt && s.mode === 'work'));
    if (work) recent.work = work;
    else delete recent.work;
    for (const key of legacy) delete recent[key];
  }

  const get = (value, groups) => { if (value === lifetime.id) return lifetime.definition; const custom = group(value, groups); return custom ? customDefinition(custom) : definitions.find(mode => mode.id === normalize(value)); };
  const matches = (session, mode, groups) => normalize(session?.mode, groups) === normalize(mode, groups);
  const customPrompt = (value, groups) => group(value, groups)?.prompt || '';
  const api = { definitions, limits, fields, list, normalizeGroups, normalizeState, normalize, get, matches, customPrompt };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.taskModes = api;
})(typeof window === 'object' ? window : globalThis);
