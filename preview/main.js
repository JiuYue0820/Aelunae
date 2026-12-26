'use strict';
const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');

// In-memory UI preview. No model, extension host, file tools or update requests.
// Keep the production preload contract so the renderer runs unmodified.
app.setName('Aelunae Preview');
let state = { sessions: [], settings: { language: 'zh-CN', defaultProviderId: 'local-demo', providers: [{ id: 'local-demo', kind: 'preview', enabled: true, name: '本地预览', modelId: 'preview', displayName: '本地预览' }] } };
app.whenReady().then(async () => {
  const window = new BrowserWindow({
    width: 1120, height: 760, minWidth: 660, minHeight: 540, frame: false,
    backgroundColor: '#18181a', icon: path.join(__dirname, '../src/assets/app-icon.png'),
    webPreferences: { preload: path.join(__dirname, '../preload.js'), partition: 'preview',
      nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  const view = window.webContents;
  view.setWindowOpenHandler(() => ({ action: 'deny' }));
  view.on('will-navigate', event => event.preventDefault());
  view.session.setPermissionRequestHandler((_view, _permission, callback) => callback(false));
  view.session.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] },
    (_details, callback) => callback({ cancel: true }));
  const handle = (channel, fn) => ipcMain.handle(channel, (event, ...args) => {
    if (event.senderFrame !== view.mainFrame) throw new Error('Invalid frame');
    return fn(...args);
  });
  const frame = () => ({ maximized: window.isMaximized() });
  for (const event of ['maximize', 'unmaximize']) window.on(event, () => view.send('window-state', frame()));
  ipcMain.on('window-action', (event, action) => {
    if (event.senderFrame !== view.mainFrame) return;
    if (action === 'close') window.close();
    if (action === 'minimize') window.minimize();
    if (action === 'maximize') window.isMaximized() ? window.unmaximize() : window.maximize();
  });
  handle('window-state', frame);
  handle('state-load', () => state);
  handle('state-save', next => { state = next; });
  handle('login-history-load', () => [Date.now()]);
  handle('schedules-list', () => ({ tasks: [], approvals: [] }));
  handle('computer-status', () => ({ available: false, name: 'Preview' }));
  handle('update-current', () => ({ supported: false, status: 'unsupported', currentVersion: app.getVersion() }));
  handle('agent-run', () => {
    const text = state.settings.language.startsWith('zh')
      ? '这是本地界面预览。消息只保留到关闭窗口，未发送给模型。'
      : 'Local UI preview. Messages stay in this window until you close it. No model was contacted.';
    return { ok: true, content: text, finalContent: text, elapsed: 0 };
  });
  for (const key of ['extensions-list', 'ui-plugins-list', 'ui-plugins-catalog', 'ui-plugins-active',
    'external-editors', 'computer-windows', 'computer-memory-list']) handle(key, () => []);
  for (const key of ['boot-frame', 'boot-start', 'boot-finished', 'project-git-info', 'workspace-watch',
    'workspace-browser-bounds', 'choose-folder', 'month-share-session', 'appointments']) handle(key, () => null);
  await window.loadFile(path.join(__dirname, '../index.html'));
});
app.on('window-all-closed', () => app.quit());
