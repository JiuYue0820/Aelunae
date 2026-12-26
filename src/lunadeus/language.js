'use strict';
const profiles = require('./languages.json');
const codes = Object.keys(profiles);
const choices = codes.map((code) => ({ code, name: profiles[code].name, test: profiles[code].probe[0] }));
const valid = (code) => typeof code === 'string' && Object.hasOwn(profiles, code);
function clean(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u0640\u064b-\u065f\u0670\u0307]/gu, '')
    .replace(/[٠-٩۰-۹०-९๐-๙]/gu, (x) => {
      const code = x.codePointAt(0);
      const zero = [0x0e50, 0x0966, 0x06f0, 0x0660].find((start) => code >= start);
      return String(code - zero);
    })
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '');
}
// Accent folding applies only to the fixed command vocabulary. Preserve user text and model features.
function key(text) {
  return clean(text).replace(/\p{Script=Latin}/gu, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''));
}
const set = (field) => new Set(Object.values(profiles).flatMap((p) => p[field].map(key)));
const stops = set('stop'),
  fillers = set('filler'),
  feedback = set('feedback'),
  positive = set('yes'),
  negative = set('no');
const ordinals = new Map();
function record(index, ...aliases) {
  for (const word of aliases) {
    const id = key(word);
    if (!id) continue;
    if (ordinals.has(id) && ordinals.get(id) !== index) throw Error('选项序号冲突 ' + word);
    ordinals.set(id, index);
  }
}
for (const profile of Object.values(profiles)) {
  profile.ordinal.forEach((ordinal, i) => {
    const forms = [ordinal, profile.numbers[i], String(i + 1), 'ABCD'[i]];
    for (const prefix of ['', ...profile.prefix]) for (const form of forms) record(i, prefix + form);
  });
}
const variants = [
  [
    'the first',
    'first one',
    '1st',
    'premier',
    'primero',
    'primo',
    'primeiro',
    'ersten',
    'первую',
    'первая',
    'الأولى',
    'الاول',
    'पहली',
    'pertama',
    'แรก',
    '하나',
    'ひとつめ',
    '一つ目',
    '첫째',
  ],
  [
    'the second',
    'second one',
    '2nd',
    'secondo',
    'segundo',
    'zweiten',
    'вторую',
    'вторая',
    'الثانية',
    'दूसरी',
    '둘',
    'ふたつめ',
    '二つ目',
    '둘째',
  ],
  [
    'the third',
    'third one',
    '3rd',
    'terzo',
    'tercero',
    'terceiro',
    'dritten',
    'третью',
    'третья',
    'الثالثة',
    'तीसरी',
    '셋',
    'みっつめ',
    '三つ目',
    '셋째',
  ],
  [
    'the fourth',
    'fourth one',
    '4th',
    'quarto',
    'cuarto',
    'vierten',
    'четвертую',
    'четвертая',
    'четвертый',
    'الرابعة',
    'चौथी',
    '넷',
    'よっつめ',
    '四つ目',
    '넷째',
  ],
];
variants.forEach((forms, i) => {
  for (const form of forms)
    record(i, form, 'option ' + form, 'el ' + form, 'le ' + form, 'o ' + form, 'il ' + form);
  const en = profiles.en.ordinal[i];
  for (const lead of [
    '',
    'the ',
    'choose the ',
    'I choose the ',
    'I want the ',
    'go with the ',
    'pick the ',
    'select the ',
  ])
    for (const tail of ['', ' one', ' option', ' choice']) record(i, lead + en + tail);
  for (const lead of [
    'choose option',
    'go with option',
    'I choose option',
    'select option',
    'pick option',
    'option number',
  ])
    record(i, lead + (i + 1), lead + profiles.en.numbers[i]);
  for (const n of [profiles.zh.numbers[i], i + 1]) {
    for (const lead of [
      '',
      '第',
      '就第',
      '我选第',
      '我選第',
      '选第',
      '選第',
      '就用第',
      '我选',
      '我選',
      '选',
      '選',
    ])
      for (const unit of ['', '个', '個', '项', '項', '号', '號', '种', '種', '条', '條'])
        record(i, lead + n + unit);
    record(
      i,
      n + '番',
      n + '番目',
      n + 'つ目',
      n + '番で',
      n + '番目で',
      n + '番にして',
      n + '번',
      n + '번째'
    );
  }
  record(
    i,
    profiles.ko.numbers[i] + '번',
    ['일', '이', '삼', '사'][i] + '번으로',
    profiles.ru.ordinal[i] + ' вариант',
    profiles.hi.ordinal[i] + ' विकल्प',
    profiles.tr.ordinal[i] + ' seçenek'
  );
});
const ordinal = (text) =>
  ordinals.get(
    key(text).replace(/(?:please|porfavor|silvousplait|お願いします|ください|주세요|谢谢|謝謝)$/u, '')
  );
const last = new Set(
  [
    '最后一个',
    '最後一個',
    'the last one',
    'last',
    'last option',
    '最後',
    '마지막',
    'последний',
    'la dernière',
    'la última',
    'die letzte',
    'الأخير',
    'आखिरी',
    'sonuncu',
    'yang terakhir',
    'cuối cùng',
    'ultimo',
    'última',
    'สุดท้าย',
  ].map(key)
);
const families = Object.values(profiles).flatMap((p) => p.begins.map((s) => s.toLowerCase()));
const deliveries = Object.values(profiles).flatMap((p) => p.mentions.map((s) => s.toLowerCase()));
function sideSpeech(text) {
  const raw = String(text).normalize('NFKC').toLowerCase().trim();
  if (
    /(?:lunadeus|npm|package\.json|packages?\.lock|install|dependency|import|update|upgrade|installieren|actualizar|installer|代码|文件|安装|編輯|編集|ファイル)/iu.test(
      raw
    )
  )
    return false;
  const start = raw.replace(/^(?:hey|hi|hello|oye|oi|ya|oh|喂|诶)[\s,，]+/u, '');
  const addressed = families.some(
    (s) =>
      start.startsWith(s) &&
      (/[\p{Script=Han}\p{Script=Thai}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(s) ||
        !/[\p{L}\p{M}]/u.test(start[s.length] || ''))
  );
  if (addressed) return true;
  if (
    /(?:帮我|请查|查一下|幫我|查詢|check|track|find|status|where is|où est|dónde está|wann|wo ist|dove|onde está|где|追跡|배송 조회|أين|कहाँ|nerede|tra cứu|lacak|ติดตาม)/iu.test(
      raw
    )
  )
    return false;
  return deliveries.some((word) => raw.includes(word));
}
function speechLanguage(value) {
  if (typeof value !== 'string') return '';
  const tag = value.trim().toLowerCase().split(/[-_]/)[0];
  if (valid(tag)) return tag;
  const names = {
    chinese: 'zh',
    english: 'en',
    japanese: 'ja',
    german: 'de',
    russian: 'ru',
    french: 'fr',
    spanish: 'es',
    italian: 'it',
    portuguese: 'pt',
    korean: 'ko',
    arabic: 'ar',
    hindi: 'hi',
    turkish: 'tr',
    vietnamese: 'vi',
    indonesian: 'id',
    thai: 'th',
  };
  return (
    (Object.hasOwn(names, tag) && names[tag]) ||
    codes.find((code) => profiles[code].name.toLowerCase() === tag) ||
    ''
  );
}
function vocabulary(text) {
  const t = key(text);
  return {
    stop: stops.has(t),
    side: sideSpeech(text),
    filler:
      fillers.has(t) ||
      /^(?:嗯+|啊+|呃+|唔+|哦+|额+|噢+|哎+|诶+|哈+|呐|うー+ん|えー+|으+음+|u+h+|u+m+|h*m{2,}|e+r+m+|ah+|euh+|ehm+|э+|อื+ม+)$/u.test(
        t
      ),
    feedback: feedback.has(t),
    answer: positive.has(t) || negative.has(t),
    option: ordinals.has(t) || last.has(t),
  };
}
const isQuestion = (text) =>
  /[?？؟¿]|(?:是否|吗|嗎|哪|怎么|要不要|确认|請確認|可以吗|对不对|什么|でしょうか|ますか|ですか|까요|나요|습니까|ไหม|หรือเปล่า)|\b(?:would you|do you|should i|shall i|can i|möchtest du|willst du|voulez-vous|quieres que|você quer|vuoi che|apakah)\b/iu.test(
    text
  );
function choose(options, text) {
  const raw = text.trim();
  // In automatic mode Portuguese “um” is also an English hesitation. Require “opção um”.
  if (vocabulary(raw).filler) return;
  if (options.includes(raw)) return raw;
  const n = clean(raw);
  if (!n) return;
  const exact = options.filter((x) => clean(x) === n);
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) return;
  if (['前者', '后者', '後者', 'former', 'latter', 'theformer', 'thelatter'].includes(n))
    return options.length === 2 ? options[Number(/后者|後者|latter/.test(n))] : undefined;
  return last.has(key(raw)) ? options.at(-1) : options[ordinal(raw)];
}
function languageFor(text, preference) {
  if (valid(preference)) return preference;
  for (const [code, pattern] of [
    ['ja', /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
    ['ko', /\p{Script=Hangul}/u],
    ['ar', /\p{Script=Arabic}/u],
    ['hi', /\p{Script=Devanagari}/u],
    ['th', /\p{Script=Thai}/u],
    ['ru', /\p{Script=Cyrillic}/u],
    ['zh', /\p{Script=Han}/u],
    ['vi', /[ăơưđạ-ỹ]/iu],
  ]) {
    if (pattern.test(text)) return code;
  }
  const terms = text.toLowerCase();
  for (const [code, pattern] of [
    ['tr', /[ğış]|(?:lütfen|yarın|tekrar)/u],
    ['es', /[¿ñ]|(?:puedes|quiero|mañana|abre|por favor|vuelve)/u],
    ['pt', /[ãõ]|(?:você|abra|próximo|amanhã|janela)/u],
    ['de', /[äöüß]|(?:bitte|kannst du|meine|öffne|zurück)/u],
    ['fr', /(?:s’il|s'il|ouvrir|ouvre|fichier|demain|peux-tu|fenêtre)/u],
    ['it', /(?:apri|domani|puoi|finestra|vorrei|per favore)/u],
    ['id', /(?:tolong|kamu|besok|buka|lihat|berkas|saya)/u],
  ])
    if (pattern.test(terms)) return code;
  return 'en';
}
function probeSpeech(raw, preferred) {
  const heard = clean(raw);
  for (const code of valid(preferred) ? [preferred] : codes) {
    if (profiles[code].probe.some((word) => clean(word) === heard)) return profiles[code].success;
  }
  throw Error('没有识别到测试词，请再试一次');
}
module.exports = {
  speechLanguage,
  choices,
  profiles,
  valid,
  clean,
  isQuestion,
  choose,
  vocabulary,
  languageFor,
  probeSpeech,
};
