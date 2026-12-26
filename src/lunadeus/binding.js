'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
function bind({ app, root, desktop, openChannels, onDisconnect }) {
  let child,
    ready = false,
    sharing = false,
    channels,
    opening;
  const jobs = new Map();
  function send(msg) {
    if (child?.connected) child.send(msg, () => {});
  }
  function work(value) {
    // The renderer acknowledges ownership immediately. Completion and progress
    // travel over the event channel so a long computer run never blocks chat.
    const id = randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => {
          jobs.delete(id);
          reject(Error('未收到桌面接手回执，请在原会话中核实进度'));
        },
        15000
      );
      jobs.set(id, (error, result) => {
        clearTimeout(timer);
        error ? reject(Error(error)) : resolve(result);
      });
      desktop().webContents.send('lunadeus-work', id, value);
    });
  }
  function finishOpen(error) {
    if (!opening) return;
    clearTimeout(opening.timer);
    if (error) opening.reject(error);
    else opening.resolve(true);
    opening = null;
  }
  function closed(error) {
    finishOpen(error || Error('Lunadeus 启动中断，请重试'));
    ready = false;
    child = null;
    onDisconnect?.();
    for (const done of jobs.values()) done('Lunadeus 已断开');
    jobs.clear();
    channels?.dispose();
    channels = null;
  }
  function launch(visible = true) {
    if (child && !child.connected) closed();
    if (opening) {
      opening.visible ||= visible;
      return opening.promise;
    }
    if (ready && !visible) return;
    const request = (opening = Promise.withResolvers());
    request.visible = visible;
    // Startup and second-instance launches have no renderer awaiting the result.
    request.promise.catch((error) => console.error('Lunadeus', error.message));
    request.timer = setTimeout(() => {
      const error = Error('Lunadeus 启动超时，请重试');
      if (ready) return finishOpen(error);
      if (child?.connected) child.disconnect();
      closed(error);
    }, 15000);
    try {
      if (ready) send({ event: 'show' });
      else startChild();
    } catch (error) {
      closed(error);
    }
    return request.promise;
  }
  function startChild() {
    // Our branded development executable reports isPackaged even when it needs the app path.
    const args = [...(process.defaultApp ? [app.getAppPath()] : []), '--lunadeus-child'];
    const proc = (child = spawn(process.execPath, args, {
      // BrowserWindow starts hidden. SW_HIDE here can swallow its first show() on Windows.
      windowsHide: false,
      stdio: ['ignore', 'ignore', 'inherit', 'ipc'],
      env: { ...process.env, LUNADEUS_HOME: root },
    }));
    const disconnected = () => {
      if (proc === child) closed();
    };
    proc.once('disconnect', disconnected);
    proc.once('exit', disconnected);
    proc.once('error', (error) => {
      if (proc === child) closed(error);
    });
    proc.on('message', async (msg) => {
      if (proc !== child) return;
      if (msg.ready) {
        ready = true;
        if (sharing) send({ event: 'share', value: true });
        if (opening?.visible) send({ event: 'show' });
        else finishOpen();
        return;
      }
      if (typeof msg.shown === 'boolean') {
        finishOpen(msg.shown ? null : Error('无法显示 Lunadeus 窗口，请重试'));
        return;
      }
      const { id, method, args = [] } = msg;
      try {
        let result;
        if (method === 'work') result = await work(args[0]);
        else if (method === 'work-cancel') {
          desktop().webContents.send('lunadeus-work-cancel', String(args[0] || ''));
          result = true;
        }
        else if (method === 'reveal') {
          const window = desktop();
          if (window.isMinimized()) window.restore();
          window.show();
          window.focus();
        } else if (method === 'channels-start' || method.startsWith('channels-')) {
          channels ||= openChannels((event, value) => send({ event, value }));
          if (method !== 'channels-start') result = await channels.invoke(method, args);
        } else throw Error('不支持的操作');
        if (proc === child) send({ id, result });
      } catch (e) {
        if (proc === child) send({ id, error: e.message });
      }
    });
  }
  function auto() {
    try {
      const saved = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
      if (saved.auto && saved.main && saved.asr) launch(false);
    } catch (e) {
      if (e.code !== 'ENOENT') console.warn('Lunadeus 配置读取失败');
    }
  }
  return {
    launch,
    auto,
    complete(id, error, result) {
      jobs.get(id)?.(error, result);
      jobs.delete(id);
    },
    progress(id, value) {
      if (!id || !child?.connected) return false;
      const detail = value && typeof value === 'object' ? value : { message: String(value || '') };
      send({ event: 'work-progress', value: { taskId: id, ...detail } });
      return true;
    },
    cancel(id) {
      if (!id || !child?.connected) return false;
      send({ event: 'work-cancel', value: String(id) });
      return true;
    },
    connected: () => Boolean(ready && child?.connected),
    setSharing(active) {
      if (active === sharing) return;
      sharing = active;
      if (ready) send({ event: 'share', value: active });
    },
    bridge: () => channels?.bridge,
    dispose() {
      if (child?.connected) child.disconnect();
      closed();
    },
  };
}
module.exports = { bind };
