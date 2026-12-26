'use strict';
const { app } = require('electron');
const { BUILD_STAMP_FILE } = require('./update-build');
const { version } = require('../../package.json');

// Avoid competing with the startup frame, and limit routine GitHub requests.
const STARTUP_DELAY = 12_000;
const POLL_INTERVAL = 6 * 60 * 60 * 1000;
const RETRY_DELAYS = [60_000, 5 * 60_000, 30 * 60_000, 60 * 60_000];
const WAIT_INTERVAL = 5_000;

function createUpdateService({ supported, currentVersion, readBuild, feed, createNativeUpdater, openDownload, schedule = globalThis }) {
  const listeners = new Set();
  let native, offer, checking, downloading, waiting, previewPromise;
  let retry, failures = 0, active = false;
  function resetRetry() {
    if (retry != null) schedule.clearTimeout(retry);
    retry = null;
  }
  function retryLater() {
    if (!active || !supported()) return;
    resetRetry();
    const delay = RETRY_DELAYS[Math.min(failures++, RETRY_DELAYS.length - 1)];
    retry = schedule.setTimeout(() => { retry = null; void check(); }, delay);
    retry?.unref?.();
  }
  let state = { status: 'idle', percent: 0, message: '', errorStage: '', deferred: false };

  function current() {
    const enabled = supported();
    return {
      ...state, manualDownload: !!openDownload, supported: enabled, status: enabled ? state.status : 'unsupported', currentVersion: currentVersion(),
      offerId: offer?.id ?? null, version: offer?.info.version ?? null, hasPreview: Boolean(offer?.preview),
    };
  }
  function emit(patch) {
    state = { ...state, message: '', errorStage: '', ...patch, at: Date.now() };
    const payload = current();
    for (const listener of listeners) { try { listener(payload); } catch {} }
    return payload;
  }
  function setOffer(value) {
    if (value?.id !== offer?.id || value?.preview?.updatedAt !== offer?.preview?.updatedAt) previewPromise = null;
    offer = value;
  }
  const message = error => error?.message || String(error);
  function loadNative() {
    if (native) return native;
    native = createNativeUpdater();
    native.on('download-progress', progress => {
      if (!downloading || !offer || !['downloading', 'verifying'].includes(state.status)) return;
      const total = offer.asset.size;
      const transferred = Number.isFinite(progress.transferred) ? Math.max(0, Math.min(progress.transferred, total)) : 0;
      const percent = Math.max(state.percent, Math.min(99, Math.floor(transferred / total * 100)));
      if (percent === state.percent && (transferred < total || state.status === 'verifying')) return;
      emit({ status: transferred >= total ? 'verifying' : state.status, percent, transferred, total });
    });
    // Check and download can also emit an error event. The awaited operation
    // owns the user-facing state and handles the same failure once.
    native.on('error', () => {});
    return native;
  }
  function check() {
    if (checking) return checking;
    if (!supported() || downloading || ['ready', 'installing'].includes(state.status)) return Promise.resolve(current());
    resetRetry();
    checking = Promise.resolve().then(async () => {
      if (!offer) emit({ status: 'checking' });
      try {
        const candidate = await feed.find(await readBuild());
        const available = candidate && (openDownload || await loadNative().prepare(candidate));
        failures = 0;
        if (available) {
          setOffer(candidate);
          return emit({ status: 'available', percent: 0 });
        }
        setOffer(null);
        return emit({ status: 'current', percent: 0 });
      } catch (error) {
        setOffer(null);
        retryLater();
        return emit({ status: 'error', errorStage: 'check', message: message(error) });
      }
    }).finally(() => { checking = null; });
    return checking;
  }
  async function preview(id) {
    if (!supported() || !offer || id !== offer.id || !offer.preview) return null;
    const selected = offer;
    if (!previewPromise) {
      const pending = Promise.resolve().then(() => feed.preview(selected)).catch(() => null).then(bytes => {
        // A transient failure must not poison the cache for this build. A
        // superseded request must not clear a newer offer's promise either.
        if (!bytes && previewPromise === pending) previewPromise = null;
        return bytes;
      });
      previewPromise = pending;
    }
    return previewPromise;
  }
  async function download(id) {
    if (checking) await checking;
    if (!supported() || !offer || id !== offer.id) throw new Error('这项更新已不可用，请重新检查更新');
    if (downloading) return downloading;
    if (state.status === 'ready') return current();
    if (state.status !== 'available' && state.errorStage !== 'download') throw new Error('当前没有可下载的更新');
    downloading = Promise.resolve().then(async () => {
      try {
        if (openDownload) {
          await openDownload(offer.asset.url);
          return emit({ status: 'available' });
        }
        emit({ status: 'downloading', percent: 0, total: offer.asset.size, transferred: 0 });
        await loadNative().downloadUpdate();
        return emit({ status: 'ready', percent: 100, transferred: offer.asset.size });
      } catch (error) {
        return emit({ status: 'error', percent: 0, errorStage: 'download', message: message(error) });
      }
    }).finally(() => { downloading = null; });
    return downloading;
  }
  async function runInstaller() {
    emit({ status: 'installing', deferred: false });
    try { await loadNative().installDownloaded(); }
    catch (error) {
      if (error.code === 'UPDATE_CHANGED') emit({ status: 'error', errorStage: 'download', percent: 0, message: message(error) });
      else emit({ status: 'ready', errorStage: 'install', message: message(error) });
    }
  }
  function install(isIdle = () => true) {
    if (!supported() || !['ready', 'installing'].includes(state.status)) throw new Error('更新尚未下载完成');
    if (waiting) return { deferred: true };
    if (state.status === 'installing') return { deferred: false };
    if (isIdle()) { runInstaller(); return { deferred: false }; }
    waiting = schedule.setInterval(() => {
      if (!isIdle()) return;
      schedule.clearInterval(waiting);
      waiting = null;
      runInstaller();
    }, WAIT_INTERVAL);
    waiting.unref?.();
    emit({ status: 'ready', deferred: true });
    return { deferred: true };
  }
  function start({ notify }) {
    active = true;
    if (notify) listeners.add(notify);
    const poll = () => { void check(); };
    const initial = supported() ? schedule.setTimeout(poll, STARTUP_DELAY) : null;
    const interval = initial != null ? schedule.setInterval(poll, POLL_INTERVAL) : null;
    initial?.unref?.(); interval?.unref?.();
    return () => {
      active = false;
      resetRetry();
      listeners.delete(notify);
      if (initial != null) schedule.clearTimeout(initial);
      if (interval != null) schedule.clearInterval(interval);
      if (waiting) { schedule.clearInterval(waiting); waiting = null; }
    };
  }
  return { check, preview, download, install, current, start };
}

let githubFeed;
function getFeed() {
  githubFeed ||= (async () => {
    const { join } = require('node:path');
    const { readFile } = require('node:fs/promises');
    const { load, JSON_SCHEMA } = require('js-yaml');
    const config = process.platform === 'linux' ? { provider: 'github', owner: 'JiuYue0820', repo: 'Aelunae' } : load(await readFile(join(process.resourcesPath, 'app-update.yml'), 'utf8'), { schema: JSON_SCHEMA });
    if (config?.provider !== 'github' || config.private || config.owner !== 'JiuYue0820' || config.repo !== 'Aelunae') throw new Error('Missing public GitHub update configuration');
    return require('./github-update-feed').createGitHubUpdateFeed({ owner: config.owner, repo: config.repo, platform: process.platform });
  })().catch(error => { githubFeed = null; throw error; });
  return githubFeed;
}
async function readBuild() {
  const { join } = require('node:path');
  const { readFile } = require('node:fs/promises');
  return JSON.parse(await readFile(join(process.resourcesPath, BUILD_STAMP_FILE), 'utf8'));
}
const service = createUpdateService({
  supported: () => Boolean(app?.isPackaged && ['win32', 'linux'].includes(process.platform) && !process.env.AELUNAE_DISABLE_UPDATES),
  currentVersion: () => app?.isPackaged ? app.getVersion() : version,
  readBuild,
  feed: { find: async installed => (await getFeed()).find(installed), preview: async offer => (await getFeed()).preview(offer) },
  openDownload: process.platform === 'linux' ? url => require('electron').shell.openExternal(url) : null,
  createNativeUpdater: () => require('./timed-nsis-updater').createNativeUpdater(),
});
module.exports = { ...service, createUpdateService };
