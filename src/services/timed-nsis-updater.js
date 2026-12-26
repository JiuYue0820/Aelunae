'use strict';
const { createHash } = require('node:crypto');
const { createReadStream } = require('node:fs');
const { join } = require('node:path');
const { NsisUpdater, Provider } = require('electron-updater');

class PinnedReleaseProvider extends Provider {
  constructor({ offer }, _updater, runtimeOptions) {
    super({ ...runtimeOptions, isUseMultipleRangeRequest: false });
    this.offer = offer;
  }
  async getLatestVersion() { return this.offer.info; }
  resolveFiles(info) {
    if (info !== this.offer.info) throw new Error('Update manifest no longer matches the selected installer');
    return [{ url: new URL(this.offer.asset.url), info: info.files[0] }];
  }
}

// electron-updater 6.8.11 has no public replacement for its SemVer gate:
// isUpdateSupported runs *after* equal versions are rejected. Override only
// that gate, for this isolated NSIS instance and the feed's exact candidate.
// Keep platform, rollout, download integrity and publisher verification.
class TimestampNsisUpdater extends NsisUpdater {
  #offer;
  #downloaded;
  constructor(appAdapter) {
    if (typeof NsisUpdater.prototype.isUpdateAvailable !== 'function') throw new Error('Unsupported electron-updater version');
    super(undefined, appAdapter);
    this.autoDownload = false;
    this.autoInstallOnAppQuit = false;
    this.allowPrerelease = false;
    this.disableDifferentialDownload = true; // A same-version rebuild cannot address old blockmaps by version.
    this.disableWebInstaller = true;
    this.logger = { info() {}, warn() {}, error(message) { console.error('[update]', message); }, debug() {} };
  }
  async prepare(offer) {
    this.#downloaded = undefined;
    this.#offer = offer;
    this.setFeedURL({ provider: 'custom', updateProvider: PinnedReleaseProvider, offer });
    const result = await this.checkForUpdates();
    return result?.isUpdateAvailable === true && result.updateInfo === offer.info;
  }
  async downloadUpdate(...args) {
    this.#downloaded = undefined;
    const files = await super.downloadUpdate(...args);
    this.#downloaded = files[0];
    return files;
  }
  async installDownloaded() {
    const file = this.#downloaded;
    if (!file || file !== this.installerPath) throw new Error('更新尚未下载完成');
    // A deferred installer may have spent hours in a writable cache. Recheck
    // it before launch, including files returned by the upstream cache.
    const expected = this.#offer.info.files[0], hash = createHash('sha512');
    let size = 0;
    try {
      for await (const chunk of createReadStream(file)) { hash.update(chunk); size += chunk.length; }
      if (size !== expected.size || hash.digest('base64') !== expected.sha512) throw new Error('Checksum mismatch');
    } catch (cause) {
      this.#downloaded = undefined;
      await this.downloadedUpdateHelper?.clear?.().catch(() => {});
      throw Object.assign(new Error('更新文件已更改，请重新下载', { cause }), { code: 'UPDATE_CHANGED' });
    }
    const args = ['--updated', '--force-run'];
    const elevate = () => this.spawnLog(join(process.resourcesPath, 'elevate.exe'), [file, ...args]);
    // The upstream quitAndInstall schedules a quit before asynchronous spawn
    // errors are known. Wait for the full NSIS installer (or elevation helper)
    // to start so a launch failure leaves the running app available to retry.
    let launched;
    if (this.#offer.info.files[0].isAdminRightsRequired) launched = await elevate();
    else {
      try { launched = await this.spawnLog(file, args); }
      catch (error) {
        if (error?.code !== 'EACCES' && error?.code !== 'UNKNOWN') throw error;
        launched = await elevate();
      }
    }
    if (!launched) throw new Error('更新安装程序未能启动，请重试');
    this.app.quit();
  }
  async isUpdateAvailable(info) {
    return Boolean(this.#offer && info === this.#offer.info && await this.isUpdateSupported(info) && await this.isUserWithinRollout(info));
  }
}

module.exports = { createNativeUpdater: ({ appAdapter } = {}) => new TimestampNsisUpdater(appAdapter) };
