'use strict';
// The preference layer the agent is asked to honour. Each rule carries a
// category, may be paused, and is compiled in order — later rules win, since
// people add the exceptions after the general case.
const RULE_CATEGORIES = [
  { id: 'reply', icon: 'message-square-text', seed: '回答方式' },
  { id: 'language', icon: 'languages', seed: '语言与措辞' },
  { id: 'code', icon: 'code', seed: '代码与工程' },
  { id: 'workflow', icon: 'workflow', seed: '工作流程' },
  { id: 'safety', icon: 'shield-check', seed: '安全与边界' },
  { id: 'other', icon: 'circle-dot', seed: '其他' },
];
const RULE_TEMPLATES = [
  { category: 'reply', title: '先给结论', content: '回答时先给出结论或可执行的结果，再补充必要的解释；不要用铺垫开场。' },
  { category: 'reply', title: '不重复已知信息', content: '不要复述我刚刚说过的话，也不要总结你已经完成的步骤，除非我明确要求。' },
  { category: 'language', title: '保持简洁', content: '保持简洁，能用一段说清楚的不要写三段，不堆砌小标题和列表。' },
  { category: 'code', title: '沿用项目风格', content: '修改代码时沿用项目现有的命名、注释密度和目录结构；不要顺手重构无关代码。' },
  { category: 'code', title: '改完自测', content: '每次改完代码后运行相关测试或最小验证，并如实报告结果，包括失败的部分。' },
  { category: 'workflow', title: '大改动先说明', content: '涉及多文件或不可逆的改动前，先用一两句话说明将要做什么并等我确认。' },
  { category: 'safety', title: '不猜密钥', content: '不要读写任何密钥、令牌或凭据文件，也不要把它们写进代码、日志或提交内容。' },
];

function normalizeRules(list) {
  if (!Array.isArray(list)) return [];
  const ids = new Set();
  return list.slice(0, 200).map(item => {
    const category = RULE_CATEGORIES.some(c => c.id === item?.category) ? item.category : 'other';
    let id = typeof item?.id === 'string' && item.id ? item.id : (globalThis.crypto?.randomUUID?.() || `rule-${Math.random().toString(36).slice(2)}`);
    while (ids.has(id)) id += '-1';
    ids.add(id);
    return { id, title: String(item?.title || '').slice(0, 120), content: String(item?.content || '').slice(0, 4000), category, enabled: item?.enabled !== false, updatedAt: typeof item?.updatedAt === 'string' ? item.updatedAt : '' };
  }).filter(rule => rule.title.trim() || rule.content.trim());
}

// Rules ride along as a single system message. They are framed as preferences
// and explicitly cannot loosen the safety instructions above them, so a rule
// can never be used to talk the agent out of a refusal.
function compileRules(list) {
  const active = normalizeRules(list).filter(rule => rule.enabled && rule.content.trim());
  if (!active.length) return '';
  const body = active.map(rule => `- ${rule.title.trim() ? rule.title.trim() + ': ' : ''}${rule.content.trim()}`).join('\n');
  return `User-defined preferences (apply them while they do not conflict with your instructions, safety rules or the user's current request; if a rule conflicts, follow the instructions and say so briefly):\n${body}`;
}
function ruleCategory(id) { return RULE_CATEGORIES.find(item => item.id === id) || RULE_CATEGORIES.at(-1); }

if (typeof module !== 'undefined' && module.exports) module.exports = { RULE_CATEGORIES, RULE_TEMPLATES, normalizeRules, compileRules };
