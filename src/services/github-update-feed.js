'use strict';
const { Readable } = require('node:stream');
const { JSON_SCHEMA, load } = require('js-yaml');
const { MAX_PREVIEW_BYTES, inspectPreviewGif } = require('./update-preview-gif');
const { isBuildStamp, installerTime, parseInstallerName, parseAppImageName } = require('./update-build');

const PREVIEW = 'update-preview.gif';
const RELEASE_CDN = new Set(['release-assets.githubusercontent.com', 'objects.githubusercontent.com', 'github-releases.githubusercontent.com']);
const SHA512 = /^[A-Za-z0-9+/]{86}==$/;
const SHA256 = /^[a-f0-9]{64}$/;
const MAX_PAGES = 20;
class InvalidAsset extends Error {}

async function readBounded(response, limit) {
  if (Number(response.headers.get('content-length')) > limit || !response.body) {
    await response.body?.cancel();
    throw new InvalidAsset('GitHub asset exceeded its size limit or was empty');
  }
  const reader = response.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, length);
      length += value.length;
      if (length > limit) { await reader.cancel(); throw new InvalidAsset('GitHub asset exceeded its size limit'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
}

function assetFor(release, asset, root) {
  const updatedAt = asset?.updated_at;
  const time = installerTime(updatedAt);
  if (asset?.state !== 'uploaded' || !Number.isSafeInteger(asset.size) || asset.size < 1 || !Number.isFinite(time)) return null;
  try {
    const url = new URL(asset.browser_download_url);
    const prefix = `/${root}/releases/download/`;
    const actual = decodeURIComponent(url.pathname);
    if (url.origin !== 'https://github.com' || url.username || url.password || url.search || url.hash ||
      actual.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase() ||
      actual.slice(prefix.length) !== `${release.tag_name}/${asset.name}`) return null;
    return { name: asset.name, url: url.href, size: asset.size, digest: asset.digest, time, updatedAt };
  } catch { return null; }
}

function matchManifest(text, asset, installer, requireDigest = false) {
  let data;
  try { data = load(text, { schema: JSON_SCHEMA }); }
  catch { return null; }
  if (!installer || data?.version !== installer.version) return null;
  if (!Array.isArray(data.files) || data.files.length !== 1 || data.packages != null || data.path !== asset.name) return null;
  const file = data.files[0];
  const stamp = file?.[installer.buildKey], sha256 = file?.[installer.sha256Key];
  if (file?.url !== asset.name || file.size !== asset.size || typeof file.sha512 !== 'string' ||
    !SHA512.test(file.sha512) || data.sha512 !== file.sha512 || !isBuildStamp(stamp)) return null;
  // GitHub may not provide a digest for older assets. When available, the
  // builder's SHA-256 ties a *mutable* release filename to this exact manifest.
  if (requireDigest && !sha256) return null;
  if (sha256 != null && (typeof sha256 !== 'string' || !SHA256.test(sha256) ||
    (asset.digest && asset.digest !== `sha256:${sha256}`))) return null;
  return {
    id: stamp.id, builtAt: stamp.builtAt,
    info: {
      version: data.version,
      files: [{ url: asset.name, size: asset.size, sha512: file.sha512, isAdminRightsRequired: file.isAdminRightsRequired === true }],
      minimumSystemVersion: typeof data.minimumSystemVersion === 'string' ? data.minimumSystemVersion : undefined,
      stagingPercentage: typeof data.stagingPercentage === 'number' ? data.stagingPercentage : undefined,
    },
  };
}

// Use Chromium's network stack for Windows system trust and proxy settings.
// Electron 31's net.fetch rejects manual redirects, so expose the redirect
// from ClientRequest instead and let the feed validate every hop before I/O.
function requestUpdateResource(url, { headers, signal } = {}) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const request = require('electron').net.request({
      url, redirect: 'manual', credentials: 'omit', headers: { 'cache-control': 'no-cache, no-store', 'user-agent': 'Aelunae-Desktop', ...headers },
    });
    let incoming;
    const finish = () => signal?.removeEventListener('abort', abort);
    const abort = () => {
      incoming?.destroy(signal.reason);
      request.abort();
      finish();
      reject(signal.reason);
    };
    request.on('error', error => { finish(); reject(error); });
    request.once('redirect', (status, _method, location) => {
      finish();
      request.abort();
      resolve({ ok: false, status, headers: new Headers({ location }), body: null });
    });
    request.once('response', response => {
      incoming = response;
      response.once('close', () => {
        finish();
        // readBounded can cancel an oversized body before it is fully received.
        if (!response.readableEnded) request.abort();
      });
      const status = response.statusCode;
      resolve({ ok: status >= 200 && status < 300, status, headers: new Headers(response.headers),
        body: Readable.toWeb(response, { strategy: { highWaterMark: response.readableHighWaterMark, size: chunk => chunk.byteLength } }) });
    });
    signal?.addEventListener('abort', abort, { once: true });
    request.end();
  });
}

function createGitHubUpdateFeed({ owner, repo, installerFamily, platform = 'win32', fetch = requestUpdateResource }) {
  if (!/^[\w.-]{1,100}$/.test(owner || '') || !/^[\w.-]{1,100}$/.test(repo || '') || ['.', '..'].includes(owner) || ['.', '..'].includes(repo)) {
    throw new Error('Invalid GitHub release repository');
  }
  const linux = platform === 'linux';
  if (!linux && platform !== 'win32') throw new Error('Unsupported update platform');
  const manifestName = linux ? 'latest-linux.yml' : 'latest.yml';
  const parseName = name => linux ? parseAppImageName(name) : parseInstallerName(name, installerFamily);
  const root = `${owner}/${repo}`;
  const api = `https://api.github.com/repos/${root}/releases`;
  const request = (url, options) => fetch(url, { ...options, cache: 'no-store', redirect: 'manual', credentials: 'omit' });

  async function attachment(asset, limit, signal) {
    let url = asset.url;
    for (let redirects = 0; redirects <= 4; redirects++) {
      const response = await request(url, { signal });
      if (response.ok) return readBounded(response, limit);
      await response.body?.cancel();
      if (response.status === 404 || response.status === 410) throw new InvalidAsset('GitHub attachment is no longer available');
      const location = response.headers.get('location');
      if (response.status >= 300 && response.status < 400 && location) {
        let next;
        try { next = new URL(location, url); } catch { throw new InvalidAsset('Invalid GitHub attachment redirect'); }
        if (next.protocol !== 'https:' || next.port || next.username || next.password || !RELEASE_CDN.has(next.hostname)) {
          throw new InvalidAsset('Invalid GitHub attachment redirect');
        }
        url = next.href;
        continue;
      }
      throw new Error(`GitHub attachment request failed (HTTP ${response.status})`);
    }
    throw new InvalidAsset('Too many GitHub attachment redirects');
  }

  // The latest URL is a fallback for network outages and exhausted REST quotas.
  // Resolve its tag on GitHub first. Never derive an executable URL from YAML.
  const releasePath = '/' + root + '/releases/download/';
  const desktopTag = tag => /^(?:desktop-[\w.+-]+|v?\d+\.\d+\.\d+(?:[-+][\w.+-]+)?)$/.test(tag);
  async function latest(installed) {
    const signal = AbortSignal.timeout(15_000);
    const url = 'https://github.com/' + root + '/releases/latest/download/' + manifestName;
    const response = await request(url, { signal });
    await response.body?.cancel();
    const location = response.headers.get('location');
    if (!(response.status >= 300 && response.status < 400 && location)) throw new InvalidAsset('Missing latest redirect');
    const next = new URL(location, url);
    const tag = next.pathname.split('/').at(-2);
    if (next.origin !== 'https://github.com' || next.username || next.password || next.search || next.hash ||
        !desktopTag(tag) || next.pathname !== releasePath + tag + '/' + manifestName) throw new InvalidAsset('Unexpected latest redirect');
    const text = (await attachment({ url: next.href }, 128 * 1024, signal)).toString('utf8');
    const data = load(text, { schema: JSON_SCHEMA });
    const name = data?.path, size = data?.files?.[0]?.size;
    const installer = parseName(name);
    if (!installer || !Number.isSafeInteger(size) || size <= 0) throw new InvalidAsset('Invalid latest installer');
    const asset = { name, size, url: new URL(releasePath + tag + '/' + name, next.origin).href };
    const matched = matchManifest(text, asset, installer, true);
    if (!matched) throw new InvalidAsset('Invalid latest manifest');
    if (matched.id === installed.id || installerTime(matched.builtAt) <= installerTime(installed.builtAt)) return null;
    return { ...matched, asset: { ...asset, updatedAt: matched.builtAt }, preview: null };
  }

  async function find(installed) {
    if (!isBuildStamp(installed)) throw new Error('Missing or invalid packaged build identity');
    try { return await fromList(installed); }
    catch (error) {
      // Do not reinterpret malformed data or a failed validation as permission
      // to use a different installer. Only transport/API failures can fall back.
      if (error instanceof InvalidAsset || error instanceof SyntaxError) throw error;
      try { return await latest(installed); } catch { throw error; }
    }
  }

  async function fromList(installed) {
    const baseline = installerTime(installed.builtAt), signal = AbortSignal.timeout(30_000);
    const candidates = [];
    let incompleteSince = 0;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const response = await request(`${api}?per_page=100&page=${page}`, { signal, headers: { accept: 'application/vnd.github+json' } });
      if (!response.ok) { await response.body?.cancel(); throw new Error(`GitHub release check failed (HTTP ${response.status})`); }
      const hasMore = /;\s*rel="next"/.test(response.headers.get('link') || '');
      const releases = JSON.parse((await readBounded(response, 16 * 1024 * 1024)).toString('utf8'));
      if (!Array.isArray(releases)) throw new InvalidAsset('Invalid GitHub release list');
      for (const release of releases) {
        if (release?.draft !== false || release.prerelease !== false || !Number.isFinite(installerTime(release.published_at)) ||
          typeof release.tag_name !== 'string' || !desktopTag(release.tag_name) || !Array.isArray(release.assets)) continue;
        const named = name => assetFor(release, release.assets.find(item => item?.name === name), root);
        const manifest = named(manifestName);
        const image = named(PREVIEW);
        const preview = image?.size <= MAX_PREVIEW_BYTES ? image : null;
        for (const file of release.assets) {
          const installer = parseName(file?.name);
          if (!installer) continue;
          const asset = assetFor(release, file, root);
          if (!asset || asset.time <= baseline) continue;
          if (!manifest || manifest.size > 128 * 1024) { incompleteSince = Math.max(incompleteSince, asset.time); continue; }
          candidates.push({ asset, manifest, preview, installer });
        }
      }
      if (!hasMore) break;
      if (page === MAX_PAGES) throw new Error('GitHub release list exceeded the supported size');
    }
    // If the installed build is visible, its asset timestamp supersedes the
    // embedded build time. Check any ties before offering: time must advance.
    candidates.sort((a, b) => b.asset.time - a.asset.time || a.asset.url.localeCompare(b.asset.url));
    const manifests = new Map();
    let best = null;
    for (const { asset, manifest, preview, installer } of candidates) {
      if (best && asset.time < best.asset.time) break;
      if (!manifests.has(manifest.url)) {
        try { manifests.set(manifest.url, (await attachment(manifest, 128 * 1024, signal)).toString('utf8')); }
        catch (error) { if (!(error instanceof InvalidAsset)) throw error; manifests.set(manifest.url, ''); }
      }
      const matched = matchManifest(manifests.get(manifest.url), asset, installer);
      if (!matched) { incompleteSince = Math.max(incompleteSince, asset.time); continue; }
      if (matched.id === installed.id) {
        if (incompleteSince > asset.time) throw new InvalidAsset('Incomplete desktop release');
        return null;
      }
      // A re-upload of an older binary must not cause a rollback.
      if (installerTime(matched.builtAt) < baseline) continue;
      best ||= { ...matched, asset, preview };
    }
    if (!best && incompleteSince) throw new InvalidAsset('Incomplete desktop release');
    return best;
  }

  async function preview(offer) {
    if (!offer.preview || offer.preview.size > MAX_PREVIEW_BYTES) return null;
    try {
      const bytes = await attachment(offer.preview, MAX_PREVIEW_BYTES, AbortSignal.timeout(12_000));
      return inspectPreviewGif(bytes) ? new Uint8Array(bytes) : null;
    } catch { return null; } // An unavailable preview must not hide a valid installer.
  }
  return { find, preview };
}

module.exports = { createGitHubUpdateFeed, MAX_PREVIEW_BYTES, requestUpdateResource };
