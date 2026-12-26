'use strict';
let computerStage = 'idle', computerStageDetail = '', computerThinking = 'smart', computerReasoningState = null;
const computerStageHistory = [];
const COMPUTER_STAGE_LABELS = { timing: '本轮耗时', idle: '等待桌面任务', windows: '识别应用窗口', focus: '切换目标窗口', desktop: '读取桌面图标', launch: '启动目标应用', observe: '观察屏幕', uia: '检测界面控件', ax: '读取 macOS 辅助功能控件', 'at-spi': '读取 Linux AT-SPI 控件', win32: '检测原生控件', coordinate: '辅助识别坐标', act: '正在执行操作', verify: '复核操作结果', stream: '观察窗口视频流', stream_decide: '分析画面变化', stream_key: '执行游戏按键', stream_track: '本地跟踪游戏目标' };
const COMPUTER_THINKING_OPTIONS = [['smart', '智能'], ['off', '关闭'], ['on', '启用']];

function monthSharePluginName(platform = api.platform) {
  return platform === 'darwin' ? 'MonthShare for macOS' : platform === 'linux' ? 'MonthShare for Linux' : 'MonthShare';
}

async function readComputerPlatformStatus() {
  try { return await api.computerStatus(); }
  catch { return { available: false, reason: '无法读取原生桌面组件状态。' }; }
}

function describeComputerPlatform(status, platform = api.platform) {
  if (!status.available) return { badge: '不可用', detail: status.reason || '原生桌面组件不可用。' };
  if (!status.input) return platform === 'darwin'
    ? { badge: '需要权限', detail: '请在系统设置的「隐私与安全性 → 辅助功能」中允许 Aelunae，然后重启应用。' }
    : { badge: '控制不可用', detail: '当前 X11 会话缺少 XTest 或支持 EWMH 的窗口管理器。' };
  if (!status.screen) return { badge: '未授权截图', detail: '可使用 AX 控件；若要截图，请授权 Aelunae 屏幕录制并重启。' };
  return platform === 'darwin'
    ? { badge: '可用', detail: '使用 macOS Accessibility（AX）；找不到控件时可使用截图定位。' }
    : { badge: '可用', detail: '使用 X11 和 AT-SPI；找不到控件时可使用截图定位。' };
}
function renderComputerCoordinateSettings(section) {
  const saved = state.settings.computerUse?.coordinateAssist || {};
  const config = { enabled: saved.enabled === true, attempts: Math.max(1, Math.min(5, Number.isInteger(saved.attempts) ? saved.attempts : 3)), model: 'omniparser-v2', modelPath: typeof saved.modelPath === 'string' ? saved.modelPath : '' };
  const update = patch => {
    Object.assign(config, patch);
    state.settings.computerUse = { ...state.settings.computerUse, coordinateAssist: { ...config } };
    scheduleSave();
  };
  section.innerHTML = `<div class="computer-section-heading"><div><h4 id="computerCoordinateTitle">坐标辅助输入模型</h4><p id="computerCoordinateIntro">只在原生控件找不到时定位紫框内的简单控件。</p></div><label class="switch"><input id="computerCoordinateEnabled" type="checkbox" role="switch" aria-labelledby="computerCoordinateTitle" aria-describedby="computerCoordinateIntro" aria-controls="computerCoordinateOptions"><i aria-hidden="true"></i></label></div>
    <div class="computer-coordinate-fields" id="computerCoordinateOptions" hidden>
      <div class="computer-coordinate-row"><label for="computerCoordinateModel">辅助模型</label><select data-native-select id="computerCoordinateModel" aria-describedby="computerCoordinateModelHelp"><option value="omniparser-v2" translate="no">OmniParser V2</option></select></div>
      <div class="computer-coordinate-row computer-coordinate-path"><label for="computerCoordinatePath">模型路径</label><div><input id="computerCoordinatePath" type="text" data-field-shell maxlength="4096" placeholder="输入或选择本地权重目录" aria-describedby="computerCoordinateModelHelp" spellcheck="false"><button class="icon-btn" id="computerCoordinateBrowse" type="button" title="选择模型目录" aria-label="选择模型目录">${icon('folder-open')}</button></div></div>
      <p class="computer-policy-feedback" id="computerCoordinateModelHelp">需准备本地权重及 Python 环境；识别在本机运行。</p>
      <div class="computer-coordinate-row"><label for="computerCoordinateAttempts">一次辅助次数</label><select data-native-select id="computerCoordinateAttempts" aria-describedby="computerCoordinateAttemptsHelp">${[1,2,3,4,5].map(value => `<option value="${value}">${value}</option>`).join('')}</select></div>
      <p class="computer-policy-feedback" id="computerCoordinateAttemptsHelp">次数越多耗时越长；多轮结果不一致时不会点击。识图、信息复核和验证仍走原有流程。</p>
    </div>`;
  section.setAttribute('aria-labelledby', 'computerCoordinateTitle');
  const find = id => section.querySelector('#' + id);
  const toggle = find('computerCoordinateEnabled'), options = find('computerCoordinateOptions');
  const model = find('computerCoordinateModel'), field = find('computerCoordinatePath'), attempts = find('computerCoordinateAttempts'), browse = find('computerCoordinateBrowse');
  toggle.checked = config.enabled; options.hidden = !config.enabled;
  model.value = config.model; field.value = config.modelPath; attempts.value = String(config.attempts);
  toggle.onchange = () => { options.hidden = !toggle.checked; update({ enabled: toggle.checked }); };
  model.onchange = () => update({ model: model.value });
  field.oninput = () => update({ modelPath: field.value.trim() });
  attempts.onchange = () => update({ attempts: Number(attempts.value) });
  browse.onclick = async () => {
    browse.disabled = true;
    try {
      const folder = await api.chooseComputerModelPath();
      if (folder && section.isConnected) { field.value = folder; update({ modelPath: folder }); }
    } catch (error) { if (section.isConnected) notice(error.message, true); }
    finally {
      browse.disabled = false;
      if (section.isConnected && !options.hidden && document.activeElement === document.body) browse.focus({ preventScroll: true });
    }
  };
}

function setupShareMicrophone(section) {
  const select = section.querySelector('#shareMicrophone');
  const refresh = section.querySelector('#shareMicRefresh');
  const hint = section.querySelector('#shareMicHint');
  let locked = true, loading = false, message = '';
  const id = mic => mic ? JSON.stringify([mic.host, mic.name]) : '';
  function sync() {
    select.disabled = loading || locked;
    refresh.disabled = loading || locked;
    select.title = select.selectedOptions[0]?.text || '';
    hint.textContent = locked ? '结束 Share 后可切换' : loading ? '正在查找设备…' : message;
    hint.hidden = !hint.textContent;
  }
  async function scan() {
    if (loading) return;
    loading = true;
    sync();
    const saved = state.settings.computerUse?.shareMicrophone;
    let devices = [];
    message = '';
    try {
      devices = await api.monthShareSession('microphones');
      if (!devices.length) message = '未找到输入设备，请连接麦克风后刷新。';
    } catch {
      message = '无法读取设备，请检查本地语音环境后刷新。';
    }
    select.replaceChildren(new Option('跟随系统', ''));
    const hosts = new Set(devices.map(item => item.host));
    for (const device of devices) {
      const label = device.name + (hosts.size > 1 ? ' · ' + device.host : '');
      const option = new Option(label + (device.ambiguous ? '（同名）' : ''), id(device));
      option.disabled = device.ambiguous;
      select.add(option);
    }
    if (saved && !devices.some(item => id(item) === id(saved))) {
      const missing = new Option((saved.name || '所选麦克风') + '（不可用）', id(saved));
      missing.disabled = true;
      select.add(missing);
    }
    select.value = id(saved);
    if (saved && select.selectedOptions[0]?.disabled) message = '所选设备不可用或重名，请重新选择。';
    loading = false;
    sync();
  }
  select.onchange = () => {
    const [host, name] = select.value ? JSON.parse(select.value) : [];
    state.settings.computerUse = { ...state.settings.computerUse, shareMicrophone: name ? { host, name } : null };
    message = '';
    sync();
    scheduleSave();
  };
  refresh.onclick = scan;
  void scan();
  return busy => { locked = busy; sync(); };
}

let shareSwitchAttempt = 0;
function renderShareSwitch(section) {
  section.innerHTML = `<div class="computer-section-heading">
    <div><h4 id="shareTitle" translate="no">Share</h4>
      <p id="shareHelp">光标旁实时显示转写和任务进度，回答停留 10 秒。说“停一下”中止当前任务，按 Esc 结束监听和操控。</p>
      <p id="shareStatus" role="status" aria-live="polite">正在检查本地语音模型…</p>
      <button id="shareDeployGate" class="settings-action" type="button" hidden>部署修正模型</button>
    </div>
    <label class="switch"><input id="monthShareEnabled" type="checkbox" role="switch" aria-labelledby="shareTitle" aria-describedby="shareHelp shareStatus" disabled><i aria-hidden="true"></i></label>
  </div>
  <div class="computer-coordinate-row computer-feedback-row share-input">
    <div><label for="shareMicrophone">麦克风</label>
      <progress id="shareMicLevel" aria-label="麦克风输入电平" max="100" value="0" hidden></progress>
      <p id="shareMicHint" role="status" hidden></p></div>
    <div class="share-input-picker">
      <select id="shareMicrophone" data-native-select aria-describedby="shareMicHint" disabled><option value="">跟随系统</option></select>
      <button id="shareMicRefresh" type="button" class="icon-btn" aria-label="刷新麦克风列表" title="刷新麦克风列表" disabled>${icon('refresh-cw')}</button>
    </div>
  </div>`;
  const setMicBusy = setupShareMicrophone(section);
  const input = section.querySelector('#monthShareEnabled'), status = section.querySelector('#shareStatus');
  const deploy = section.querySelector('#shareDeployGate');
  const level = section.querySelector('#shareMicLevel'), hint = section.querySelector('#shareMicHint');
  section.updateMeter = meter => {
    if (!input.checked || level.hidden) return;
    level.value = meter.level;
    const message = meter.quiet ? '未检测到声音，请检查静音或切换麦克风' : '结束 Share 后可切换';
    if (hint.textContent !== message) hint.textContent = message;
  };
  let revision = 0, installed, gateInstalled, lastStatus;
  section.updateShare = value => {
    lastStatus = value;
    revision++;
    installed = value.installed ?? installed;
    gateInstalled = value.gateInstalled ?? gateInstalled;
    const enabled = Boolean(value.active || value.opening || value.prepared);
    deploy.hidden = gateInstalled !== false || enabled;
    setMicBusy(enabled);
    input.disabled = false;
    input.checked = enabled;
    level.hidden = !value.active;
    if (level.hidden) level.value = 0;
    input.setAttribute('aria-busy', String(Boolean(value.opening)));
    status.classList.toggle('computer-error', Boolean(value.error));
    status.textContent = value.error || (value.prepared ? (state.settings.computerUse?.shareAutoPrepare === true
      ? '模型已就绪，下次启动会自动准备 Share。点击对话框的波浪键开始语音。'
      : '模型已就绪，点击对话框的波浪键开始语音。麦克风尚未开启。')
      : value.connecting ? '正在开启麦克风和桌面控制…'
      : value.opening ? '正在检查本机模型，点击开关取消。'
      : value.active ? '正在监听 · 仅将通过本地修正的文字发送到开启时的对话。'
      : installed === false ? '请先部署本地 X-ASR 语音识别模型。点击开关查看说明。'
      : gateInstalled === false ? '还需要本地语音修正模型，用于过滤杂音、判断新指令和打断。可离线部署。'
      : '本机已部署 X-ASR 和语音修正模型 · 开启前会自检。');
  };
  deploy.onclick = async () => {
    deploy.disabled = input.disabled = true;
    const ticket = ++revision;
    try {
      const result = await api.monthShareSession('deploy-gate');
      if (ticket === revision) section.updateShare(result);
    } catch {
      if (ticket === revision) section.updateShare({ error: '部署失败，请检查模型目录写入权限和应用完整性。' });
    } finally { deploy.disabled = false; }
  };
  input.onchange = async () => {
    const attempt = ++shareSwitchAttempt;
    const start = input.getAttribute('aria-busy') !== 'true' && input.checked;
    const sessionId = active()?.id;
    input.disabled = true;
    input.checked = !start;
    setMicBusy(true);
    try {
      if (start) await persist(true);
      if (attempt !== shareSwitchAttempt) return;
      const ticket = ++revision;
      const result = await api.monthShareSession(start ? 'prepare' : 'stop', sessionId);
      if (attempt !== shareSwitchAttempt) return;
      // Opening/ready events may arrive before invoke resolves. They refresh
      // the panel but only a newer user toggle can supersede this preference.
      if (!start || result.prepared || result.active) {
        state.settings.computerUse = { ...state.settings.computerUse, shareAutoPrepare: start };
        await persist(true);
      }
      if (attempt === shareSwitchAttempt) section.updateShare(ticket === revision ? result : lastStatus);
    } catch (error) {
      if (attempt !== shareSwitchAttempt) return;
      input.disabled = false;
      setMicBusy(!start);
      status.textContent = error.message;
      status.classList.add('computer-error');
    }
  };
  api.monthShareSession('status').then(value => {
    if (!revision && section.isConnected) section.updateShare(value);
  }).catch(error => { if (!revision) section.updateShare({ error: error.message }); });
}

function streamOptions(windowsOnly) {
  return `<div class="computer-feedback-row computer-coordinate-row">
    <div><label for="computerStreamMode">Share 视频流</label><p id="computerStreamHelp">${windowsOnly ? '语音对话开始后，视觉模型可按需查看整个主屏幕，包括其他窗口和通知。关闭视频流可使用原有控件模式。' : 'Share 在本机持续观察所选前台窗口。自绘窗口或动态任务需要时，会向视觉模型发送新帧，可能产生费用。'}</p><p id="computerStreamDetail"></p></div>
    <select id="computerStreamMode" data-native-select aria-describedby="computerStreamHelp computerStreamDetail"><option value="off">关闭</option><option value="observe">只观察</option>${windowsOnly ? '<option value="play">允许游戏按键</option><option value="play3d">允许 3D 键鼠</option>' : ''}</select>
  </div>`;
}

function renderComputerFeedbackSettings(section, windowsOnly) {
  const settings = state.settings.computerUse || {};
  const saveSetting = (key, value) => {
    state.settings.computerUse = { ...state.settings.computerUse, [key]: value };
    scheduleSave();
  };
  if (windowsOnly) renderWindowsFeedback(section, settings, saveSetting);
  else section.innerHTML = streamOptions(false);
  const stream = section.querySelector('#computerStreamMode');
  stream.value = windowsOnly ? settings.streamMode ?? 'observe' : settings.streamMode === 'off' ? 'off' : 'observe';
  const describeStream = () => {
    section.querySelector('#computerStreamDetail').textContent = {
      off: '使用原有的控件识别和截图定位。',
      observe: '视频流仅分析变化，不发送按键。',
      play3d: '启用 3D 键鼠。请在游戏中锁定鼠标视角。AI 通过场景变化边走边转向，每次转动后会等待画面反馈。切窗或按 Esc 停止。',
      play: '本机 CPU 跟踪目标，用 WASD 或方向键持续跟随、躲避，空格跳跃。每轮最多 1.8 秒、8 次按键。切窗或按 Esc 停止。',
    }[stream.value];
  };
  describeStream();
  stream.onchange = () => { saveSetting('streamMode', stream.value); describeStream(); };
}

function renderWindowsFeedback(section, settings, saveSetting) {
  const switches = [
    ['showOverlay', 'computerShowOverlay', '显示桌面浮层', '在桌面操作时显示紫框、光标状态和执行反馈。'],
    ['showFrame', 'computerShowFrame', '显示紫框', '沿当前目标窗口或桌面显示紫色边框。'],
    ['showActivity', 'computerShowActivity', '光标状态', '在光标旁显示等待状态。Share 会依次显示语音转写、任务进度和回答。'],
    ['showTrace', 'computerShowTrace', '执行反馈', '显示截图扫光、批量编号和操作结果。'],
  ];
  section.innerHTML = `<div class="computer-section-heading"><h4 id="computerFeedbackTitle">桌面显示与模式</h4></div>
    ${switches.map(([key, id, label, detail]) => `<div class="computer-feedback-row">
      <div><label for="${id}">${label}</label><p id="${id}Help">${detail}</p></div>
      <label class="switch"><input id="${id}" data-feedback-setting="${key}" type="checkbox" role="switch" aria-describedby="${id}Help"><i aria-hidden="true"></i></label>
    </div>`).join('')}
    <div class="computer-feedback-row computer-coordinate-row">
      <div><label for="computerTargetMode">操作模式</label><p id="computerTargetModeHelp">多目标模式支持最多 6 个独立目标，或在同一窗口连续导航最多 4 步。</p></div>
      <select id="computerTargetMode" data-native-select aria-describedby="computerTargetModeHelp"><option value="single">单目标</option><option value="multi">多目标</option></select>
    </div>
    ${streamOptions(true)}
    <div class="computer-feedback-row">
      <div><label for="computerOverlayShortcuts">浮层快捷键</label><p id="computerOverlayShortcutsHelp"><kbd>Alt+W</kbd> <span>临时隐藏浮层</span> · <kbd>Alt+V</kbd> <span>显示浮层</span></p><p id="computerOverlayShortcutsStatus" aria-live="polite" hidden></p></div>
      <label class="switch"><input id="computerOverlayShortcuts" type="checkbox" role="switch" aria-describedby="computerOverlayShortcutsHelp computerOverlayShortcutsStatus"><i aria-hidden="true"></i></label>
    </div>`;
  section.setAttribute('aria-labelledby', 'computerFeedbackTitle');
  const shortcuts = section.querySelector('#computerOverlayShortcuts');
  const shortcutStatus = section.querySelector('#computerOverlayShortcutsStatus');
  section.refreshShortcutStatus = async () => {
    const current = shortcuts.checked ? await readComputerPlatformStatus() : null;
    const blocked = shortcuts.checked && current?.overlayShortcuts === 'blocked';
    shortcutStatus.textContent = blocked ? '组合键已被占用，仍可在这里调整浮层显示。' : '';
    shortcutStatus.hidden = !blocked;
  };
  shortcuts.checked = settings.overlayShortcuts === true;
  shortcuts.onchange = async () => {
    state.settings.computerUse = { ...state.settings.computerUse, overlayShortcuts: shortcuts.checked };
    try { await persist(); } catch { return; }
    await section.refreshShortcutStatus();
  };
  if (shortcuts.checked) void section.refreshShortcutStatus();
  for (const input of section.querySelectorAll('[data-feedback-setting]')) {
    const key = input.dataset.feedbackSetting;
    input.checked = settings[key] !== false;
    input.onchange = () => saveSetting(key, input.checked);
  }
  const mode = section.querySelector('#computerTargetMode');
  mode.value = settings.targetMode === 'single' ? 'single' : 'multi';
  mode.onchange = () => saveSetting('targetMode', mode.value);
}

function renderComputerPanel(pane, back) {
  const windowsOnly = api.platform === 'win32';
  pane.innerHTML = `<div class="computer-panel"><div class="subpage-header"><button class="icon-btn" id="pluginBack" title="返回插件列表" aria-label="返回插件列表">${icon('arrow-left')}</button><span id="computerPluginTitle" translate="no">${monthSharePluginName()}</span></div><section class="computer-live-card" aria-label="电脑操作状态"><div class="computer-status-line"><span class="computer-status-dot" aria-hidden="true"></span><p id="computerStage" class="computer-compact-status" role="status" aria-live="polite"></p><kbd>Esc / Ctrl+Alt+Esc</kbd></div><p class="computer-status-caption">观察不接管电脑；Esc / Ctrl+Alt+Esc 退出操控。</p>${windowsOnly ? '' : '<p id="computerPlatformStatus" class="computer-status-caption" role="status">正在检查桌面控制…</p>'}<details class="computer-trace"><summary>${icon('list-tree')}<span>执行记录</span><span id="computerTraceCount">0</span>${icon('chevron-down')}</summary><ol id="computerTraceList"></ol></details></section><section class="computer-section" id="monthShareSection"></section><section class="computer-section" id="computerFeedbackSection"></section>${windowsOnly ? `<section class="computer-section computer-thinking"><div class="computer-section-heading"><div><h4>执行思考</h4><p>独立于通用思考强度；对后续模型请求生效。</p></div>${icon('sliders-horizontal')}</div><div class="computer-strategy" role="radiogroup" aria-label="执行思考模式">${COMPUTER_THINKING_OPTIONS.map(([id,label]) => `<button class="computer-strategy-option" type="button" role="radio" data-computer-thinking="${id}" aria-checked="false"><span>${label}${icon('check')}</span></button>`).join('')}</div><p id="computerThinkingFeedback" class="computer-policy-feedback" role="status"></p></section><section class="computer-section" id="computerCoordinateSection"></section>` : ''}<section class="computer-section"><div class="computer-section-heading"><div><h4>当前应用窗口 <span id="computerWindowCount"></span></h4><p>${windowsOnly ? '点击窗口查看截图，不会切换焦点或操作应用。' : '查看当前可见画面，不会切换焦点。'}</p></div><button class="icon-btn" id="refreshWindows" title="刷新窗口" aria-label="刷新窗口">${icon('refresh-cw')}</button></div><label class="computer-window-search">${icon('search')}<input id="computerWindowSearch" type="search" data-field-shell placeholder="查找应用窗口…" aria-label="查找应用窗口" autocomplete="off"></label><div id="windowList" class="computer-window-list" aria-live="polite"></div></section>${windowsOnly ? `<section class="computer-section"><div class="computer-section-heading"><div><h4>程序记忆</h4><p>复用有效定位方式；界面变化后重新验证控件。</p></div><button class="settings-action danger" id="clearComputerMemory">${icon('trash-2')}<span>全部清除</span></button></div><div id="computerMemoryList" class="computer-memory-list" aria-live="polite"><p class="computer-empty">正在读取程序记忆…</p></div></section>` : ''}</div>`;
  const panel = pane.querySelector('.computer-panel');
  panel.querySelector('#pluginBack').onclick = back;
  renderComputerFeedbackSettings(panel.querySelector('#computerFeedbackSection'), windowsOnly);
  renderShareSwitch(panel.querySelector('#monthShareSection'));
  if (windowsOnly) {
    computerThinking = state?.settings?.computerUse?.thinking || 'smart';
    const choices = [...panel.querySelectorAll('[data-computer-thinking]')];
    const syncThinking = () => { choices.forEach(button => { const selected = button.dataset.computerThinking === computerThinking; button.setAttribute('aria-checked', String(selected)); button.tabIndex = selected ? 0 : -1; }); updateComputerReasoning(computerReasoningState); };
    const selectThinking = button => { computerThinking = button.dataset.computerThinking; state.settings.computerUse = { ...(state.settings.computerUse || {}), thinking: computerThinking }; computerReasoningState = null; scheduleSave(); syncThinking(); };
    choices.forEach((button,index) => { button.onclick = () => selectThinking(button); button.onkeydown = event => { const offset = ['ArrowRight','ArrowDown'].includes(event.key) ? 1 : ['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 0; if (!offset && !['Home','End'].includes(event.key)) return; event.preventDefault(); const next = choices[event.key === 'Home' ? 0 : event.key === 'End' ? choices.length-1 : (index+offset+choices.length)%choices.length]; next.focus(); selectThinking(next); }; });
    syncThinking();
    renderComputerCoordinateSettings(panel.querySelector('#computerCoordinateSection'));
  }
  let windows = [], request = 0, status = { available: windowsOnly, screen: windowsOnly }, statusDescription;
  const search = panel.querySelector('#computerWindowSearch');
  search.disabled = !windowsOnly;
  const showWindows = () => {
    if (!panel.isConnected) return;
    const query = search.value.trim().toLocaleLowerCase(), visible = windows.filter(item => String(item.name || '').toLocaleLowerCase().includes(query)), host = panel.querySelector('#windowList'); host.replaceChildren(); panel.querySelector('#computerWindowCount').textContent = String(windows.length);
    if (!status.available || !visible.length) {
      const message = document.createElement('p'); message.className = 'computer-empty';
      message.textContent = !status.available ? statusDescription?.detail || '原生桌面组件不可用。' : query ? '没有匹配的窗口，试试其他名称。' : '暂时没有可截图的窗口。打开应用后刷新。';
      host.append(message); return;
    }
    for (const item of visible) {
      const row = document.createElement('button'); row.type = 'button'; row.className = 'window-row computer-window-row'; row.setAttribute('translate','no'); row.innerHTML = `${icon('app-window')}<span>${escape(item.name)}</span><span class="computer-window-preview">查看${icon('chevron-right')}</span>`;
      row.title = item.name; row.disabled = !status.screen;
      row.onclick = async () => { row.disabled = true; row.setAttribute('aria-busy','true'); try { const capture = await api.captureWindow(item.id); if (!panel.isConnected) return; captureSelection = capture; $('#captureTitle').textContent = capture.name; $('#captureImage').src = capture.image; $('#captureDialog').showModal(); } catch(error) { if(panel.isConnected) notice(error.message,true); } finally { row.disabled = !status.screen; row.removeAttribute('aria-busy'); } };
      host.append(row);
    }
    icons();
  };
  const refreshWindows = async () => {
    const ticket = ++request, button = panel.querySelector('#refreshWindows'), host = panel.querySelector('#windowList');
    const current = () => panel.isConnected && ticket === request;
    button.disabled = true; button.setAttribute('aria-busy','true'); host.innerHTML = '<p class="computer-empty">正在读取应用窗口…</p>';
    try {
      if (!windowsOnly) {
        const next = await readComputerPlatformStatus();
        if (!current()) return;
        status = next; statusDescription = describeComputerPlatform(status);
        panel.querySelector('#computerPluginTitle').textContent = status.name || monthSharePluginName();
        panel.querySelector('#computerPlatformStatus').textContent = statusDescription.detail;
        search.disabled = !status.available;
        if (!status.available) { windows = []; showWindows(); return; }
      }
      const list = await api.listWindows(); if (!current()) return; windows = list; showWindows();
    } catch(error) {
      if (current()) { host.replaceChildren(); const message = document.createElement('p'); message.className = 'computer-empty computer-error'; message.textContent = '窗口读取失败：'+error.message+'。点击刷新重试。'; host.append(message); }
    } finally { if (current()) { button.disabled = false; button.removeAttribute('aria-busy'); } }
  };
  panel.querySelector('#refreshWindows').onclick = refreshWindows; search.oninput = showWindows;
  renderComputerStage(); icons(); refreshWindows();
  if (!windowsOnly) return;
  const computerMemorySummary = item => {
    const updated = escape(new Date(item.updatedAt).toLocaleString());
    if (item.route === 'desktop-icon') return `启动图标 · 已成功 ${Number(item.launches) || 2} 次 · 坐标仅供参考 · ${updated}`;
    if (item.confirmations < 2) return `旧记录待重复确认 · ${updated}`;
    return `${escape(item.route ? item.route.toUpperCase() : '待验证')} · ${Number(item.elements) || 0} 个控件 · ${updated}`;
  };
  const renderComputerMemory = list => {
    if(!panel.isConnected) return; const host = panel.querySelector('#computerMemoryList'); panel.querySelector('#clearComputerMemory').disabled = !list.length;
    if(!list.length) { host.innerHTML = `<div class="computer-empty computer-memory-empty">${icon('layers-3')}<span>尚未记录程序定位方式<small>稳定定位方式和多次成功启动的图标会自动记住；图标坐标只作提示，使用前会重新读取。</small></span></div>`; icons(); return; }
    const shown = list.slice(0,30); host.innerHTML = shown.map((item,index) => `<div class="computer-memory-row"><span class="computer-memory-icon">${icon('app-window')}</span><div><strong translate="no">${escape(item.name || String(item.key).replace(/^(exe|title|icon):/,''))}</strong><small>${computerMemorySummary(item)}</small></div><button class="icon-btn" data-forget="${index}" title="只清除此项" aria-label="只清除此项程序记忆">${icon('x')}</button></div>`).join(''); host.querySelectorAll('[data-forget]').forEach(button => { button.onclick = async () => { button.disabled = true; try { renderComputerMemory(await api.clearComputerMemory(shown[Number(button.dataset.forget)].key)); } catch(error) { if(panel.isConnected) notice(error.message,true); } finally { button.disabled = false; } }; }); icons();
  };
  panel.querySelector('#clearComputerMemory').onclick = async event => { const button = event.currentTarget; button.disabled = true; try { renderComputerMemory(await api.clearComputerMemory()); notice('已清除程序记忆'); } catch(error) { if(panel.isConnected) notice(error.message,true); button.disabled = false; } };
  api.computerMemory().then(renderComputerMemory).catch(error => { if(panel.isConnected) panel.querySelector('#computerMemoryList').textContent = '程序记忆读取失败：'+error.message; });
}
function updateComputerReasoning(event) {
  computerReasoningState = event || null; const label = $('#computerThinkingFeedback'); if(!label) return;
  const unsupported = event?.status === 'unsupported' || event?.effective === 'unsupported'; label.classList.toggle('computer-error',unsupported);
  label.textContent = event?.message || event?.reason || (unsupported ? '当前模型不支持所选推理策略；保留模型实际可用配置。' : event?.applied || event?.status === 'applied' ? event?.requested === 'off' ? '后续请求已按模型能力关闭额外推理。' : '后续请求已应用模型支持的执行思考配置。' : event?.effective === 'default' ? '智能策略：当前步骤保留通用模型的推理配置。' : `已选择“${COMPUTER_THINKING_OPTIONS.find(option => option[0] === computerThinking)?.[1] || '智能'}”。是否生效以模型实际能力和后续请求反馈为准。`);
}
function renderComputerStage() {
  const label = $('#computerStage');
  if (label) {
    label.textContent = COMPUTER_STAGE_LABELS[computerStage] || computerStage;
    if (computerStageDetail) {
      const detail = document.createElement('span'); detail.translate = false; detail.textContent = ' · ' + computerStageDetail;
      label.append(detail);
    }
    label.closest('.computer-live-card')?.classList.toggle('is-active', computerStage !== 'idle');
  }
  const list = $('#computerTraceList'), count = $('#computerTraceCount'); if(count) count.textContent = String(computerStageHistory.length);
  if(list) list.innerHTML = computerStageHistory.length ? computerStageHistory.map(item => `<li><span class="computer-trace-mark" aria-hidden="true"></span><span>${escape(COMPUTER_STAGE_LABELS[item.step]||item.step)}${item.detail ? `<small>${escape(item.detail)}</small>` : ''}</span><time>${escape(new Date(item.at).toLocaleTimeString([], { hour:'2-digit',minute:'2-digit',second:'2-digit' }))}</time></li>`).join('') : '<li class="computer-empty">任务开始后显示实际执行步骤。</li>';
}
function resetComputerStage() {
  if (computerStage === 'idle') return;
  computerStage = 'idle'; computerStageDetail = '';
  renderComputerStage();
}
function recordComputerTiming(timing) {
  const parts = timing.localDecision ? ['本地执行'] : ['第 ' + timing.round + ' 轮', '模型 ' + timing.modelMs + ' ms'];
  parts.push('工具 ' + timing.toolMs + ' ms');
  if (timing.visualSource === 'stream') parts.push(timing.streamReused ? '复用窗口流' : '窗口视频流');
  else if (timing.visualSource === 'screenshot') parts.push(timing.streamFallback ? '视频回退截图' : '截图');
  else if (timing.windowMotion) parts.push('控件 + 视频 ' + timing.windowMotion.samples + ' 帧');
  if (timing.asrTailMs != null) parts.push('首字 ' + timing.asrFirstMs + ' ms', '停口后约 ' + timing.asrTailMs + ' ms',
    '指令启动 ' + (timing.voiceDispatchMs ?? timing.voiceQueueMs) + ' ms');
  if (timing.frameAgeMs != null) parts.push('帧龄 ' + timing.frameAgeMs + ' ms');
  appendComputerTrace('timing', parts.join(' · '));
}
function updateComputerStage(step, detail = '') {
  computerStage = step;
  computerStageDetail = String(detail || '');
  appendComputerTrace(step, computerStageDetail);
}
function appendComputerTrace(step, detail) {
  computerStageHistory.push({step,detail,at:Date.now()});
  // Display records only; never remove model context, messages or tool results.
  if(computerStageHistory.length >= 150) computerStageHistory.splice(0,100); renderComputerStage();
}
