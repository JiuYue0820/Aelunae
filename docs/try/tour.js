'use strict';

// The web preview uses only local sample replies. It never requests device access.
const cn = document.documentElement.lang === 'zh-CN';
const pick = (zh, en) => cn ? zh : en;
const text = id => document.getElementById(id);
const question = text('question');
const choices = text('choices');
const replies = text('replies');
const original = question.textContent;
const initialHint = text('hint').textContent;
const tasks = Array.from(choices.children, item => item.textContent);
const examples = [
  {
    name: 'Ultracode',
    steps: pick(
      ['数学、物理、化学各分配一位智能体', '每位只写自己负责的源稿和 PDF', '全部结束后，再由另一位只读复核'],
      ['Assign math, physics and chemistry to separate agents', 'Limit each writer to its own draft and PDF', 'Run a read-only review after all writers finish']),
    prompt: pick('这次重点检查什么？', 'What should the reviewer check?'),
    options: [
      [pick('核对交付文件', 'Check files'), pick('检查六个文件', 'Check all six files'),
        pick(['数学 · math.md 和 math.pdf', '物理 · physics.md 和 physics.pdf', '化学 · chem.md 和 chem.pdf'],
          ['Math · math.md and math.pdf', 'Physics · physics.md and physics.pdf', 'Chemistry · chem.md and chem.pdf'])],
      [pick('找出内容漏项', 'Check content'), pick('物理讲义还缺一步', 'One gap in the physics guide'),
        pick(['数学 · 例题附有分步解析', '物理 · 第二题缺少单位换算过程', '化学 · 方程式附有配平步骤'],
          ['Math · Worked solutions included', 'Physics · Problem 2 skips a unit conversion', 'Chemistry · Equation balancing shown'])]
    ]
  },
  {
    name: pick('代码与测试', 'Code and tests'),
    steps: pick(['用空表格复现导出错误', '沿调用栈找到读取首行的代码', '检查现有测试覆盖了哪些输入'],
      ['Reproduce the crash with an empty table', 'Trace the failure to a first-row lookup', 'Check which inputs the tests cover']),
    prompt: pick('查到原因后，下一步呢？', 'What should happen after diagnosis?'),
    options: [
      [pick('只看诊断', 'Diagnosis only'), pick('空表格没有第一行', 'An empty table has no first row'),
        pick(['出错位置 · export.js 的表头生成逻辑', '触发条件 · 数据行数为零', '未修改项目文件'],
          ['Location · Header creation in export.js', 'Trigger · Zero data rows', 'Project files left untouched'])],
      [pick('修复并测试', 'Patch and test'), pick('空表格也能导出表头', 'Keep the headers for empty exports'),
        pick(['export.js · 从列定义生成表头', 'export.test.js · 新增空表格用例', '复测 · 空表格和常规导出均通过'],
          ['export.js · Read headers from column definitions', 'export.test.js · Add an empty-table case', 'Retest · Empty and populated tables pass'])]
    ]
  },
  {
    name: pick('数据分析', 'Data analysis'),
    steps: pick(['读取订单和退货记录，按订单号去重', '分产品计算本周与上周退货率', '核对样本量，标记缺少原因的记录'],
      ['Match orders and returns, removing duplicates', 'Compare return rates by product and week', 'Check sample sizes and flag missing reasons']),
    prompt: pick('这份周报给谁看？', 'Who will use the report?'),
    options: [
      [pick('给团队看明细', 'Team workbook'), pick('退货明细.xlsx', 'Returns.xlsx'),
        pick(['上周 · 500 单中退货 10 单，退货率 2%', '本周 · 500 单中退货 20 单，退货率 4%', '待核实 · 3 单缺少退货原因'],
          ['Last week · 10 of 500 orders returned (2%)', 'This week · 20 of 500 orders returned (4%)', 'Flagged · 3 returns with no reason given'])],
      [pick('会上讲重点', 'Meeting slides'), pick('周会简报.pptx', 'Weekly review.pptx'),
        pick(['趋势图 · 退货率从 2% 升至 4%', '产品对比 · 新增 10 单中有 8 单来自 A 款', '下一步 · 抽查 A 款记录，核实原因'],
          ['Trend · Returns rose from 2% to 4%', 'Breakdown · Product A accounts for 8 of 10 extra returns', 'Next step · Check the reasons for product A'])]
    ]
  },
  {
    name: 'Selenodesigner',
    steps: pick(['阅读需求，梳理读书应用的关键操作', '画出从书架到阅读页的路径', '生成可在浏览器预览的 HTML 原型'],
      ['Read the brief for a reading app', 'Map the path from bookshelf to reader', 'Build an HTML prototype for the browser']),
    prompt: pick('先试哪种使用场景？', 'Which flow should we prototype?'),
    options: [
      [pick('随时接着读', 'Resume reading'), pick('从书架回到上次那一页', 'Pick up where you left off'),
        pick(['书架 · 显示阅读进度', '点击封面 · 打开上次读到的章节', '返回书架 · 更新进度条'],
          ['Shelf · Show reading progress', 'Select a cover · Resume the last chapter', 'Back to shelf · Update the progress bar'])],
      [pick('整理读书笔记', 'Collect notes'), pick('从一段摘录回到原文', 'Jump from a note to the passage'),
        pick(['阅读页 · 选中一段文字', '笔记栏 · 添加批注并按章节整理', '点击摘录 · 定位原文'],
          ['Reader · Select a passage', 'Notes · Annotate and group by chapter', 'Select a quote · Return to the passage'])]
    ]
  },
  {
    name: pick('MonthShare · 模拟语音多选', 'MonthShare · Voice preview'),
    steps: pick(['项目名称', '联系人', '项目简介'], ['Project name', 'Contact person', 'Project summary']),
    prompt: pick('授权窗口后，要填写哪些项？', 'Which fields should I fill in the authorized window?'),
    hint: pick('点击模拟语音回答，提交前停下。', 'Choose a voice reply. Stop before submitting.'),
    options: [
      [pick('“第一项和第三项”', '“First and third”'), pick('两项已填，等你检查', 'Two fields ready for review'),
        pick(['项目名称 · 城市星图', '联系人 · 保持空白', '项目简介 · 记录各区夜空亮度'],
          ['Project · City Star Map', 'Contact · Left blank', 'Summary · Map night sky brightness by district'])],
      [pick('“只填项目名称”', '“Just the name”'), pick('只填了项目名称', 'Only the name is filled in'),
        pick(['项目名称 · 城市星图', '联系人 · 保持空白', '项目简介 · 保持空白'],
          ['Project · City Star Map', 'Contact · Left blank', 'Summary · Left blank'])]
    ],
    note: pick('未提交。真实操作中的权限请求需手动确认。', 'Not submitted. Real permission requests need manual approval.')
  }
];

function render(status, number, prompt, rows, hint, actions, focus = true, onSelect) {
  text('status').textContent = status;
  text('count').textContent = number;
  question.textContent = prompt;
  choices.replaceChildren(...rows.map((label, index) => {
    const li = document.createElement('li');
    if (onSelect) {
      const button = document.createElement('button');
      button.textContent = label;
      button.addEventListener('click', () => onSelect(index));
      li.append(button);
    } else {
      li.textContent = label;
    }
    return li;
  }));
  text('hint').textContent = hint;
  replies.replaceChildren(...actions.map(([label, action]) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  }));
  if (focus) {
    question.focus({preventScroll: true});
    const card = document.querySelector('.card');
    if (card.getBoundingClientRect().top < 0 || replies.getBoundingClientRect().bottom > innerHeight) {
      card.scrollIntoView({block: 'start'});
    }
  }
}

const firstStep = text('status').textContent;
function start(focus = true) {
  render(firstStep, '1 / 3', original, tasks, initialHint, [], focus, choose);
}

function choose(index) {
  const example = examples[index];
  const actions = example.options.map(([label, title, rows]) => [label, () => {
    render(pick('示例结果', 'Sample result'), '3 / 3', title, rows,
      example.note || pick('以上为预设示例，未实际运行。', 'Illustration only. No task was run.'), [
        [pick('换个选择', 'Change selection'), () => choose(index)],
        [pick('试试其他任务', 'Try another task'), () => start()]
      ]);
  }]);
  actions.push([pick('返回', 'Back'), () => start()]);
  render(example.name, '2 / 3', example.prompt, example.steps,
    example.hint || pick('以上是执行步骤，选择下方选项查看示例。', 'Choose an option below to see a sample result.'), actions);
}

start(false);
