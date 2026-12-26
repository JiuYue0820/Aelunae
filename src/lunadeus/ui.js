'use strict';
const api = window.luna,
  $ = (id) => document.getElementById(id);
// The channel view replaces its empty state independently on each refresh.
const icon = (name) =>
  name === 'messages-square'
    ? '<svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#82b6d5" d="M14 13h15a4 4 0 0 1 4 4v15l-6-4H14a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Z"/><path fill="#4caa93" d="M7 4h15a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H9l-6 4V8a4 4 0 0 1 4-4Z"/><path fill="none" stroke="white" stroke-linecap="round" d="M9 10h11m-11 4h7"/></svg>'
    : '<i data-lucide="' + name + '"></i>';
const icons = () => {
  lucide.createIcons();
  document.querySelectorAll('svg[data-lucide]').forEach((e) => e.removeAttribute('data-lucide'));
};
const status = (message, error = false) => {
  $('status').textContent = message;
  $('status').classList.toggle('error', error);
};
const fail = (e) => {
  const msg = String(e?.message || e).replace(/^.*?Error: /, '');
  if (!/aborted/i.test(msg)) status(msg, true);
};
const voice = duplex(api, fail);
let config = {},
  dirty = false,
  sharing = false,
  notesEdited = false,
  identityDraft = { name: 'Lunadeus', avatar: '' };
function configStatus() {
  if (dirty) return '配置尚未保存';
  return config.main ? '已绑定 Aelunae' : '配置仅保存在本机';
}
function scrollToLatest() {
  const transcript = $('transcript');
  transcript.scrollTop = transcript.scrollHeight;
}
const bind = (name, handler) =>
  ($(name).onclick = async (event) => {
    event.preventDefault();
    try {
      await handler(event);
    } catch (e) {
      fail(e);
    }
  });
for (const id of ['hide', 'max', 'min', 'reveal', 'hangup']) bind(id, () => api[id]());
for (const id of ['background', 'quit']) {
  bind(id, () => {
    $('lunaActions').hidePopover();
    return id === 'background' ? api.hide() : api.quit();
  });
}
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const button = $('theme');
  button.title = dark ? '切换到浅色模式' : '切换到深色模式';
  button.setAttribute('aria-label', button.title);
}
const themeKey = 'lunadeus-theme';
try {
  setTheme(localStorage.getItem(themeKey) === 'dark');
} catch {
  setTheme(false);
}
bind('theme', () => {
  setTheme(document.documentElement.dataset.theme !== 'dark');
  try {
    localStorage.setItem(themeKey, document.documentElement.dataset.theme);
  } catch {
    status('已切换外观，本次无法保存偏好');
  }
});

// The waveform indicates listening mode.
const sound = document.querySelector('.sound');
[6, 12, 21, 14, 9, 17, 38, 54, 35, 15, 26, 45, 28, 11, 17, 24, 12, 6].forEach((height, i) => {
  const bar = document.createElement('span');
  bar.style.height = height + 'px';
  bar.style.animationDelay = -i * 0.13 + 's';
  sound.append(bar);
});

const symbols = {
  main: '<path fill="#76cbb3" d="M16 1 29 8.5 16 16 3 8.5z"/><path fill="#2b9d86" d="M3 8.5 16 16v15L3 23.5z"/><path fill="#14695e" d="M29 8.5 16 16v15l13-7.5z"/><path fill="#d2f3e6" d="m9.5 4.75 13 7.5v5.3l-2.7 1.55v-5.3l-13-7.5z"/>',
  asr: '<g stroke-linecap="round" stroke-width="4"><path stroke="#8ec9e9" d="M3 13v6m26-6v6"/><path stroke="#549bdd" d="M9.5 8v16m13-15v14"/><path stroke="#306bb7" d="M16 3v26"/></g>',
  reason:
    '<path fill="#bc6c24" d="m16 14 15 8.5L16 31 1 22.5z"/><path fill="#e4993c" d="m16 7.5 15 8.5-15 8.5L1 16z"/><path fill="#ffd180" d="m16 1 15 8.5L16 18 1 9.5z"/><path fill="#fff1c9" d="m16 5 8 4.5-8 4.5-8-4.5z"/>',
  gate: '<path fill="#f6ad91" d="M1 4h30l-6 7H7Z"/><path fill="#e77b60" d="m7 13 18 0-6 7h-6Z"/><path fill="#bf5347" d="M13 22h6v5l-6 3Z"/>',
  tts: '<path fill="#a99adf" d="M2 12q0-2 2-2h5v12H4q-2 0-2-2z"/><path fill="#7661b5" d="m9 10 8-6v24l-8-6z"/><path stroke="#9683d0" stroke-width="3" stroke-linecap="round" fill="none" d="M22 11q4.5 5 0 10m4-15q8 10 0 20"/>',
};
const symbol = (key) => '<svg aria-hidden="true" viewBox="0 0 32 32">' + symbols[key] + '</svg>';
const slots = [
  [
    'main',
    '主模型',
    '实时对话与任务分派',
    '建议选择响应快、能稳定输出 JSON 的小模型。复杂任务可交给附属模型。',
  ],
  ['asr', '语音识别', '语音转文字 · ASR', '将麦克风输入转成文字。多语言对话建议使用自动识别。'],
  ['reason', '附属模型', '复杂推理与记忆整理', '可以选择擅长分析的推理模型。留空时，这些任务由主模型处理。'],
  ['gate', '修正小模型', '语音打断判断', '结合上文和停顿时长，区分语气词、误识别和真正的打断。'],
  ['tts', '语音合成', '文字转语音 · TTS', '播报回复和选项。使用电话功能前，请配置支持通话语言的音色。'],
];
const requiredModels = ['main', 'asr'];
let activeModel = 'main';
function modelReady(key) {
  return Boolean($(key + 'base').value.trim() && $(key + 'id').value.trim());
}
function updateModelList() {
  for (const [key] of slots) {
    const meta = $(key + 'Tab').querySelector('small');
    if (key === 'gate') {
      meta.textContent = $('gate').checked ? '本机运行' : '已关闭';
      continue;
    }
    const id = $(key + 'id').value.trim();
    const hasInput = id || $(key + 'base').value.trim() || $(key + 'key').value;
    meta.textContent = modelReady(key)
      ? id
      : hasInput
        ? '待补全'
        : requiredModels.includes(key)
          ? '必填'
          : '可选';
    meta.title = meta.textContent;
  }
  $('nextModel').hidden = activeModel !== 'main' || !modelReady('main') || modelReady('asr');
}
function selectModel(key) {
  activeModel = key;
  for (const [name] of slots) {
    const tab = $(name + 'Tab');
    tab.setAttribute('aria-selected', String(name === key));
    tab.tabIndex = name === key ? 0 : -1;
    $(name + 'Group').hidden = name !== key;
  }
  updateModelList();
}
$('modelsList').onkeydown = (event) => {
  const index = slots.findIndex(([name]) => name === activeModel);
  const next = {
    ArrowLeft: (index + slots.length - 1) % slots.length,
    ArrowRight: (index + 1) % slots.length,
    Home: 0,
    End: slots.length - 1,
  }[event.key];
  if (typeof next !== 'number') return;
  event.preventDefault();
  selectModel(slots[next][0]);
  $(activeModel + 'Tab').focus();
};
bind('nextModel', () => {
  selectModel('asr');
  $($('asrbase').value.trim() ? 'asrid' : 'asrbase').focus();
});
let languages = [];
function languageMenu(select, value, automatic) {
  select.replaceChildren(new Option(automatic, ''));
  for (const { name, code } of languages) {
    const item = new Option(name, code);
    item.lang = code;
    select.add(item);
  }
  select.value = value || '';
}
function updateTestWord() {
  const primary = $('language').value || 'zh';
  const profile = languages.find((entry) => entry.code === primary) || languages[0];
  $('phoneLanguage').options[0].textContent = $('language').value
    ? '跟随语音设置 · ' + profile.name
    : '默认 · 中文';
  const test = languages.find((entry) => entry.code === $('phoneLanguage').value) || profile;
  $('testWord').textContent = '说“' + test.test + '”验证 ASR 和 TTS';
}
function setupModels(gateParameters) {
  $('modelsList').replaceChildren();
  $('modelPanels').replaceChildren();
  for (const [key, title, heading, desc] of slots) {
    const item = config[key] || {};
    const tab = document.createElement('button');
    tab.id = key + 'Tab';
    tab.className = 'modelHead';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', key + 'Group');
    tab.innerHTML = symbol(key) + '<span><strong>' + title + '</strong><small></small></span>';
    tab.onclick = () => selectModel(key);
    $('modelsList').append(tab);

    const d = document.createElement('div');
    d.id = key + 'Group';
    d.setAttribute('role', 'tabpanel');
    d.setAttribute('aria-labelledby', tab.id);
    d.innerHTML = '<h2>' + heading + '</h2><p>' + desc + '</p>';
    if (key === 'gate') {
      const option = document.createElement('div');
      option.className = 'option';
      option.innerHTML =
        '<label>在本机启用修正<input type="checkbox" role="switch" id="gate"></label>' +
        '<p>' + Number(gateParameters).toLocaleString('zh-CN') + ' 个参数 · INT8 · CPU 推理，无需配置接口。</p>' +
        '<p>关闭后仍会过滤明显噪声，主模型也可以选择不回复。</p>';
      option.querySelector('input').checked = config.gate !== false;
      d.append(option);
    } else {
      const form = document.createElement('div');
      form.className = 'fields';
      const fields = [
        ['base', '接口地址', 'https://api.example.com/v1'],
        ['id', '模型 ID', '填写服务商提供的模型 ID'],
        ['key', 'API 密钥', item.hasKey ? '已保存，留空不变' : '本地服务可留空'],
      ];
      if (key === 'tts') fields.push(['voice', '音色', 'alloy']);
      for (const [field, label, hint] of fields) {
        const el = document.createElement('label');
        el.textContent = label;
        const input = document.createElement('input');
        input.id = key + field;
        input.type = field === 'key' ? 'password' : 'text';
        input.placeholder = hint;
        input.autocomplete = 'off';
        input.value = field === 'voice' ? config.voice || 'alloy' : item[field] || '';
        el.append(input);
        if (field === 'base') {
          const note = document.createElement('small');
          note.textContent = '使用 OpenAI 兼容接口，地址需包含版本路径。更换地址后请重新填写密钥。';
          el.append(note);
        }
        form.append(el);
      }
      if (key === 'asr') {
        const label = document.createElement('label');
        label.textContent = '语音识别语言';
        label.className = 'wide';
        const select = document.createElement('select');
        select.id = 'language';
        languageMenu(select, config.language, '自动识别 · 可切换语言');
        select.onchange = updateTestWord;
        const hint = document.createElement('small');
        hint.textContent = '可用语言取决于语音识别服务、主模型和所选音色。';
        label.append(select, hint);
        form.append(label);
      }
      if (item.hasKey) {
        const label = document.createElement('label');
        label.className = 'wide';
        label.innerHTML = '<input id="' + key + 'clear" type="checkbox">清除已有密钥';
        form.append(label);
      }
      d.append(form);
    }
    $('modelPanels').append(d);
  }
  selectModel(activeModel);
  languageMenu($('phoneLanguage'), config.phoneLanguage, '跟随语音设置');
  $('phoneLanguage').onchange = updateTestWord;
  updateTestWord();
  icons();
}
function memory(info) {
  $('recent').textContent = info.recent;
  $('episodes').textContent = info.episodes;
  if (!notesEdited) $('pinned').value = info.notes;
}
function renderIdentity(value = identityDraft) {
  identityDraft = { name: value?.name || 'Lunadeus', avatar: value?.avatar || '' };
  $('identityName').value = identityDraft.name;
  const preview = $('identityPreview');
  preview.replaceChildren();
  if (identityDraft.avatar) {
    const image = document.createElement('img');
    image.src = identityDraft.avatar;
    image.alt = '';
    preview.append(image);
  } else {
    preview.textContent = identityDraft.name.slice(0, 1).toUpperCase();
  }
  window.lunadeusIdentity = identityDraft;
  window.channelWorkspace?.setIdentity?.(identityDraft);
}
async function recipients() {
  const prev = $('notifyTo').value;
  const { sessions } = await api.channels();
  $('notifyTo').length = 1;
  for (const s of sessions) $('notifyTo').append(new Option(s.title, s.id));
  $('notifyTo').value = prev || '';
  if ($('notifyTo').selectedIndex < 0) $('notifyTo').selectedIndex = 0;
}
function navigate(page) {
  for (const btn of document.querySelectorAll('#nav button')) {
    const current = btn.dataset.go === page;
    btn.classList.toggle('selected', current);
    if (current) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
  document.querySelectorAll('.page').forEach((p) => (p.hidden = p.id !== page));
  $('workspaceShell').scrollTop = 0;
  const inbox = page === 'channelWorkspace';
  $('actions').hidden = inbox;
  $('save').hidden = ['voice', 'mem'].includes(page);
  if (inbox) window.channelWorkspace.open();
  else window.channelWorkspace.close({ returnFocus: false });
  if (!inbox) status($('save').hidden ? '' : configStatus());
  if (page === 'voice') scrollToLatest();
  if (page === 'voice' || page === 'phone') refreshMicrophones();
  if (page === 'prefs') recipients().catch(fail);
  if (page === 'mem' && notesEdited) status('固定记忆尚未保存');
  if (page === 'mem')
    api
      .snapshot()
      .then((x) => memory(x.memory))
      .catch(fail);
}
for (const btn of document.querySelectorAll('nav button')) btn.onclick = () => navigate(btn.dataset.go);
bind('closeFilePreview', () => $('filePreviewDialog').close());
window.imageView.bindDialog();
window.channelWorkspace.initialize($('inbox'));
window.channelBridgeDialog.initialize();
new MutationObserver(() => {
  if ($('inbox').classList.contains('selected') && $('channelWorkspace').hidden) navigate('models');
}).observe($('channelWorkspace'), { attributes: true, attributeFilter: ['hidden'] });
bind('save', async () => {
  const input = {
    notifyTo: $('notifyTo').value || '',
    gateway: $('gateway').value,
    waitSeconds: $('waitSeconds').value,
    voice: $('ttsvoice').value,
    language: $('language').value,
    phoneLanguage: $('phoneLanguage').value,
  };
  for (const key of ['auto', 'gate', 'retention', 'offerPhone']) input[key] = $(key).checked;
  for (const [k, title] of slots) {
    if (k === 'gate') continue;
    input[k] = {
      base: $(k + 'base').value.trim(),
      id: $(k + 'id').value.trim(),
      key: $(k + 'key').value,
      clear: !!$(k + 'clear')?.checked,
    };
    if ((requiredModels.includes(k) || input[k].id || input[k].base || input[k].key) && !modelReady(k)) {
      navigate('models');
      selectModel(k);
      $(k + (input[k].base ? 'id' : 'base')).focus();
      throw Error('请补充' + title + '的' + (input[k].base ? '模型 ID' : '接口地址'));
    }
  }
  const result = await api.save(input);
  config = result.settings;
  setupModels(result.gateParameters);
  dirty = false;
  $('call').disabled = true;
  $('probeResult').textContent = '';
  status('已保存 · 关闭窗口后可在后台运行');
});
for (const page of ['prefs', 'models', 'phone'])
  $(page).addEventListener('input', (e) => {
    if (page === 'phone' && !['gateway', 'phoneLanguage'].includes(e.target.id)) return;
    $('call').disabled = true;
    $('probeResult').textContent = '';
    if (page === 'models') updateModelList();
    dirty = true;
    status('配置尚未保存');
  });
$('pinned').oninput = () => {
  notesEdited = true;
  status('固定记忆尚未保存');
};
bind('pin', async () => {
  const text = $('pinned').value;
  const result = await api.pin(text);
  notesEdited = $('pinned').value !== text;
  memory(result.memory);
  if (!notesEdited) status('已保存固定记忆');
});
bind('saveIdentity', async () => {
  const result = await api.saveIdentity({ name: $('identityName').value, avatar: identityDraft.avatar });
  config = result.settings;
  renderIdentity(result.identity);
  status('已保存显示身份');
});
bind('clearIdentityAvatar', () => {
  identityDraft.avatar = '';
  $('identityAvatar').value = '';
  renderIdentity(identityDraft);
});
$('identityAvatar').onchange = async () => {
  const file = $('identityAvatar').files?.[0];
  if (!file) return;
  if (!/^image\/(?:png|jpeg|webp|gif)$/.test(file.type) || file.size > 512 * 1024) {
    $('identityAvatar').value = '';
    throw Error('头像需要是 512 KB 以内的 PNG、JPEG、WebP 或 GIF 图片');
  }
  const reader = new FileReader();
  reader.onload = () => {
    identityDraft.avatar = String(reader.result || '');
    renderIdentity(identityDraft);
    status('头像尚未保存');
  };
  reader.readAsDataURL(file);
};
bind('forget', async () => {
  if (confirm('清空 Lunadeus 的固定记忆和全部对话记忆？此操作无法撤销。')) {
    voice.cut();
    const result = await api.clear();
    notesEdited = false;
    memory(result.memory);
    $('history').replaceChildren();
    status('已清空');
  }
});
function ready() {
  if (dirty || !config.main || !config.asr) throw Error('请先保存模型配置');
}
const voiceHint = $('voiceHint').textContent;
const micDevice = $('micDevice');
const micKey = 'lunadeus-microphone';
const micDisconnected = '麦克风已断开，请重新选择后开始收音';
let microphone = '',
  deviceListVersion = 0,
  capture = '';
try {
  microphone = localStorage.getItem(micKey) || '';
} catch {
  // The system input is still usable when storage is unavailable.
}
function describeMicrophone() {
  micDevice.title = micDevice.selectedOptions[0]?.textContent || '跟随系统';
  $('probe').title = '使用「语音与对话」中选择的麦克风 · ' + micDevice.title;
}
if (microphone) micDevice.add(new Option('上次选择的设备', microphone, true, true));
describeMicrophone();
async function refreshMicrophones() {
  if (!navigator.mediaDevices?.enumerateDevices || document.hidden) return;
  const version = ++deviceListVersion;
  try {
    // Listing inputs must never start recording or request permission on startup.
    const devices = await navigator.mediaDevices.enumerateDevices();
    if (version !== deviceListVersion) return;
    const inputs = new Map();
    for (const { kind, deviceId, label } of devices) {
      if (kind !== 'audioinput' || !deviceId || deviceId === 'default') continue;
      inputs.set(deviceId, label || '麦克风 ' + (inputs.size + 1));
    }
    micDevice.replaceChildren(new Option('跟随系统', ''));
    for (const [id, name] of inputs) micDevice.add(new Option(name, id));
    if (microphone && !inputs.has(microphone)) {
      const missing = new Option('未检测到所选设备', microphone);
      missing.disabled = true;
      micDevice.add(missing);
      if (voice.active()) cancelCapture('disconnected');
    } else if (!inputs.size) {
      const hint = new Option('开始收音后可查看可用设备', '');
      hint.disabled = true;
      micDevice.add(hint);
    } else if (inputs.has(microphone) && $('status').textContent === micDisconnected) {
      status('');
    }
    micDevice.value = microphone;
    describeMicrophone();
  } catch {
    if (version === deviceListVersion) fail('无法读取麦克风列表，请检查系统权限');
  }
}
function refreshVisibleInputs() {
  if (!$('voice').hidden || !$('phone').hidden || capture) refreshMicrophones();
}
navigator.mediaDevices?.addEventListener('devicechange', refreshVisibleInputs);
document.addEventListener('visibilitychange', refreshVisibleInputs);
micDevice.onchange = () => {
  deviceListVersion++;
  microphone = micDevice.value;
  describeMicrophone();
  $('call').disabled = true;
  $('probeResult').textContent = '';
  status('');
  try {
    if (microphone) localStorage.setItem(micKey, microphone);
    else localStorage.removeItem(micKey);
  } catch {
    status('本次已切换麦克风，无法保存偏好');
  }
  if (capture === 'probe') cancelCapture();
  else if (capture === 'voice' && !sharing) startCapture('voice').catch(fail);
};
function micLabel(active) {
  $('mic').classList.toggle('active', active);
  $('mic').setAttribute('aria-pressed', String(active));
  document.querySelector('#emptyVoice strong').textContent = sharing
    ? '语音已交给 MonthShare'
    : active
      ? '正在收音，请说话'
      : '用语音或文字开始对话';
  const voiceLink = document.querySelector('[data-go="voice"]');
  voiceLink.classList.toggle('listening', active);
  voiceLink.setAttribute('aria-label', active ? '语音与对话，正在收音' : '语音与对话');
  $('mic').innerHTML = sharing
    ? icon('mic') + 'Share · Esc 结束'
    : icon(active ? 'mic-off' : 'mic') +
      (active ? '停止收音' : capture === 'voice' ? '取消收音' : '开始收音');
  icons();
}
function finishCapture(passed, reason) {
  if (capture === 'probe') {
    $('probeResult').textContent = passed ? '测试通过' : '请重试';
    $('call').disabled = !passed || dirty;
  }
  capture = '';
  micLabel(false);
  if (reason === 'disconnected') fail(micDisconnected);
}
function cancelCapture(reason) {
  voice.close();
  voice.cut();
  finishCapture(false, reason);
}
async function startCapture(mode) {
  if (capture === 'probe') cancelCapture();
  // Ignore lists requested before this capture received its device permission.
  deviceListVersion++;
  capture = mode;
  const probe = mode === 'probe';
  micLabel(false);
  if (probe) {
    $('probeResult').textContent = '请' + $('testWord').textContent.split('验证')[0];
    $('call').disabled = true;
  }
  if (await voice.start(probe, finishCapture, microphone)) {
    if (!probe) micLabel(true);
    refreshMicrophones();
  }
}
bind('mic', async () => {
  if (capture === 'voice') return cancelCapture();
  ready();
  status('');
  await startCapture('voice');
});
bind('stop', async () => {
  voice.cut();
  await api.stop();
  $('live').textContent = '已停止回复';
});
bind('probe', async () => {
  ready();
  if (!config.tts) throw Error('请先配置 TTS');
  await startCapture('probe');
});
bind('call', async () => {
  ready();
  if (!$('consent').checked) throw Error('请先确认通话和录音同意');
  $('call').disabled = true;
  try {
    await api.dial({
      consent: true,
      destination: $('destination').value.trim(),
      opening: $('opening').value.trim(),
    });
  } finally {
    $('call').disabled = false;
    $('consent').checked = false;
  }
});
$('send').onsubmit = (e) => {
  e.preventDefault();
  const text = $('text').value.trim();
  if (!text) return;
  try {
    ready();
    voice.cut();
    $('text').value = '';
    api.run(text, $('force').checked).catch((error) => {
      if (!$('text').value && /20K/.test(error.message)) $('text').value = text;
      fail(error);
    });
  } catch (error) {
    fail(error);
  }
};
$('text').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('send').requestSubmit();
  }
};
api.on((event, value) => {
  if (event === 'share') {
    sharing = value;
    // Do not feed TTS back to Share or send the same utterance to two ASRs.
    if (sharing) cancelCapture();
    $('voiceHint').textContent = sharing
      ? 'Share 正在接收语音，Lunadeus 已暂停收音和播报。按 Esc 结束 Share 后，可手动重新收音。'
      : voiceHint;
    $('mic').disabled = $('probe').disabled = micDevice.disabled = sharing;
    if (!sharing) micLabel(false);
  }
  if (event === 'showQuestion') navigate('voice');
  if (event === 'cut') voice.cut();
  if (event === 'state') $('live').textContent = value;
  if (event === 'phone') $('phoneState').textContent = value;
  if (event === 'error') fail(value);
  if (event === 'task-progress') {
    const statusText = value?.status || '执行中';
    $('live').textContent = statusText;
  }
  if (event === 'task-complete') {
    const row = document.createElement('article'),
      name = document.createElement('b'),
      body = document.createElement('div');
    name.textContent = identityDraft.name;
    body.dir = 'auto';
    body.textContent = value?.text || '任务已结束';
    row.dataset.author = 'answer';
    row.dataset.task = value?.taskId || '';
    row.append(name, body);
    $('history').append(row);
    while ($('history').childElementCount > 120) $('history').firstElementChild.remove();
    scrollToLatest();
    if (value?.speak && config.tts && !sharing) voice.play(value.speakText || value.text);
    $('live').textContent = '就绪';
  }
  if (event === 'options') {
    $('options').replaceChildren();
    for (const label of value?.options || []) {
      const button = document.createElement('button');
      button.dir = 'auto';
      button.textContent = label;
      button.onclick = () => {
        voice.cut();
        for (const b of $('options').children) b.disabled = true;
        api
          .run(label, false)
          .catch(fail)
          .finally(() => {
            for (const b of $('options').children) b.disabled = false;
          });
      };
      $('options').append(button);
    }
    if ($('options').childElementCount) scrollToLatest();
  }
  if (event === 'reminder') {
    if (value.error) fail(value.error);
    else status(value.sent ? '已向指定会话发送选择提醒' : '等待你选择');
    if (value.phone) {
      const b = document.createElement('button');
      b.textContent = '电话提醒…';
      b.onclick = () => {
        const q = $('history').querySelector('article:last-child');
        if (q && !$('opening').value)
          $('opening').value = q.textContent.replace(new RegExp('^' + identityDraft.name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')), '').slice(0, 800);
        navigate('phone');
      };
      $('options').append(b);
      scrollToLatest();
    }
  }
  if (['user', 'answer'].includes(event)) {
    const row = document.createElement('article'),
      name = document.createElement('b');
    name.textContent = event === 'user' ? '你' : identityDraft.name;
    const body = document.createElement('div');
    body.dir = 'auto';
    body.textContent = value;
    row.dataset.author = event;
    row.append(name, body);
    $('history').append(row);
    while ($('history').childElementCount > 120) $('history').firstElementChild.remove();
    scrollToLatest();
    if (event === 'answer') {
      voice.note(value);
      if (config.tts && !sharing) voice.play(value);
    }
  }
});
api
  .snapshot()
  .then((result) => {
    config = result.settings;
    languages = result.languages;
    setupModels(result.gateParameters);
    memory(result.memory);
    renderIdentity(result.identity || config.identity);
    for (const key of ['auto', 'retention', 'offerPhone']) $(key).checked = !!config[key];
    $('gateway').value = config.gateway || '';
    $('waitSeconds').value = config.waitSeconds || 180;
    status(configStatus());
    if (config.notifyTo) $('notifyTo').add(new Option('已选会话', config.notifyTo, true, true));
  })
  .catch(fail);
