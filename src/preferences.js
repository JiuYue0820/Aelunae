function renderProgramExtras(body) {
  settingsUI.switchRow(body, {
    label: '显示文本输入框', note: '在主页底部显示消息输入区。隐藏后仍可以浏览已有会话。',
    value: state.settings.showComposer !== false, id: 'preference-showComposer',
    onChange: value => { state.settings.showComposer = value; applyDisplayPreferences(); scheduleSave(); },
  });
}
function applyDisplayPreferences() {
  $('#app').classList.toggle('hide-composer', state.settings.showComposer === false);
  if ($('#waveform')) $('#waveform').hidden = state.settings.showWaveform === false;
}
