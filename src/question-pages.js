'use strict';
(() => {
  const maxPages = 6;
  const hasAnswer = answer => Boolean(answer?.selected?.length || answer?.text?.trim());
  function pages(request) {
    return request.questions || [request];
  }
  function visibleOption(page, option, chosen) {
    const rule = page.choiceRules?.find(item => item.option === option);
    if (rule?.requires && !chosen.includes(rule.requires)) return false;
    return !chosen.some(other => other !== option && (rule?.conflictsWith?.includes(other) || page.choiceRules?.some(item => item.option === other && item.conflictsWith?.includes(option))));
  }
  function validatePages(list) {
    if (!Array.isArray(list) || !list.length || list.length > maxPages) throw new Error('问题数量无效');
    for (const page of list) {
      const options = page.options || [], rules = page.choiceRules || [];
      if (!page.question?.trim() || options.some(item => !item.trim())) throw new Error('问题或选项不能为空');
      if (!page.multiple && rules.length) throw new Error('关联选项仅用于多选问题');
      const byOption = new Map(rules.map(rule => [rule.option, rule]));
      if (byOption.size !== rules.length) throw new Error('选项规则重复');
      for (const rule of rules) {
        const refs = [rule.requires, ...(rule.conflictsWith || [])].filter(Boolean);
        if (!options.includes(rule.option) || refs.some(ref => !options.includes(ref) || ref === rule.option)) throw new Error('选项规则引用无效');
        const chain = new Set([rule.option]);
        for (let parent = rule.requires; parent; parent = byOption.get(parent)?.requires) {
          if (chain.has(parent)) throw new Error('选项依赖不能形成循环');
          chain.add(parent);
        }
      }
    }
  }
  function answerFor(page, input) {
    const options = page.options || [], selected = [...new Set(input?.selected || [])];
    if (selected.some(value => !options.includes(value) || !visibleOption(page, value, selected)) || (!page.multiple && selected.length > 1)) throw new Error('选项组合无效');
    const text = typeof input?.text === 'string' ? input.text.trim().slice(0, 8000) : '';
    if (!hasAnswer({ text, selected })) throw new Error('请先选择或填写回答');
    return { selected, text };
  }
  function readAnswers(list, inputs) {
    if (!Array.isArray(inputs) || inputs.length !== list.length) throw new Error('请回答所有问题');
    return list.map((page, i) => answerFor(page, inputs[i]));
  }
  const api = { pages, maxPages, hasAnswer, visibleOption, validatePages, readAnswers };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.questionPages = api;
})();
