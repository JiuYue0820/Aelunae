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
const venues = Array.from(choices.children, item => item.textContent);
const files = pick(['活动海报', '报名表', '邀请函'], ['Poster', 'Signup form', 'Invitation']);

function render(status, number, prompt, rows, hint, actions, focus = true) {
  text('status').textContent = status;
  text('count').textContent = number;
  question.textContent = prompt;
  choices.replaceChildren(...rows.map(label => {
    const li = document.createElement('li');
    li.textContent = label;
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

function start(focus = true) {
  render(pick('语音回答', 'Voice reply'), '1 / 2', original, venues, initialHint, [
    [pick('“第二个”', '“Second one”'), () => selectFiles(venues[1])],
    [pick('“屋顶剧场”', '“Rooftop Theatre”'), () => selectFiles(venues[2])],
  ], focus);
}

function selectFiles(venue) {
  render(pick('语音回答 · 可多选', 'Voice reply · Pick several'), '2 / 2',
    pick('哪些地方要改成「' + venue + '」？', 'Which files should say ' + venue + '?'),
    files, initialHint, [
      [pick('“第一个和第三个”', '“First and third”'), () => review(venue, [0, 2])],
      [pick('“邀请函”', '“Invitation”'), () => review(venue, [2])],
      [pick('上一题', 'Back'), () => start()],
    ]);
}

function review(venue, chosen) {
  const rows = files.map((label, index) => label + '  ·  ' +
    (chosen.includes(index) ? venue : pick('保持原样', 'Unchanged')));
  render(pick('选择结果', 'Your selection'), '✓',
    pick('只改你选的文件', 'Only the files you picked'), rows,
    pick('演示结束。实际操作时，权限请求需另行确认。', 'End of demo. Permissions require separate approval.'), [
      [pick('换个选择', 'Change selection'), () => selectFiles(venue)],
      [pick('重新体验', 'Start over'), () => start()],
    ]);
}
start(false);
