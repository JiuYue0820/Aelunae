'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { createHash, randomUUID } = require('node:crypto');
const yaml = require('js-yaml');
const { createGitHubUpdateFeed, MAX_PREVIEW_BYTES } = require('../src/services/github-update-feed');

const origin = 'https://github.com/example/desktop-releases/releases/download';
const api = 'https://api.github.com/repos/example/desktop-releases/releases';
const installed = { id: randomUUID(), builtAt: '2026-11-20T09:00:00.000Z' };
const checksum = createHash('sha512').update('test installer').digest('base64');
const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64');
let nextId = 0;

function release({ time = '2026-11-22T09:00:00Z', version = '0.2.6', brand = 'Aelunae', stamp = { ...installed, id: randomUUID() }, options = {} } = {}) {
  const id = ++nextId, tag = `desktop-update-${id}`;
  const asset = (name, size, updated_at = time) => ({ id: ++nextId, name, state: 'uploaded', browser_download_url: `${origin}/${tag}/${name}`, size, updated_at });
  const installer = asset(`${brand}-Setup-${version}.exe`, 14);
  const data = { version, path: installer.name, sha512: checksum, files: [{ url: installer.name, sha512: checksum, size: 14, [`${brand.toLowerCase()}Build`]: stamp }] };
  const manifest = asset('latest.yml', Buffer.byteLength(yaml.dump(data)));
  const preview = asset('update-preview.gif', gif.length);
  const meta = { id, tag_name: tag, published_at: '2026-11-23T12:00:00Z', draft: false, prerelease: false, assets: [installer, manifest, preview], ...options };
  return { meta, installer, manifest, preview, stamp, data, gif };
}
function fixture(releases, { split = releases.length, responses = new Map() } = {}) {
  const seen = [];
  const fetch = async (url, options) => {
    url = String(url);
    seen.push([url, options]);
    if (responses.has(url)) return responses.get(url)();
    if (url.startsWith(api + '?')) {
      const second = new URL(url).searchParams.get('page') === '2';
      const list = second ? releases.slice(split) : releases.slice(0, split);
      const headers = !second && split < releases.length ? { link: `<${api}?per_page=100&page=2>; rel="next"` } : {};
      return new Response(JSON.stringify(list.map(r => r.meta)), { headers });
    }
    for (const item of releases) {
      if (url === item.manifest.browser_download_url) return new Response(yaml.dump(item.data));
      if (url === item.preview.browser_download_url) return new Response(item.gif, { headers: { 'content-type': 'image/gif' } });
    }
    throw new Error('Unexpected request: ' + url);
  };
  return { seen, feed: createGitHubUpdateFeed({ owner: 'example', repo: 'desktop-releases', fetch, installerFamily: require('../src/services/profile-upgrade').installerId('Predecessor') }) };
}

test('chooses the newest published installer timestamp across pages, not release timestamps, order, or versions', async () => {
  const older = release({ time: '2026-11-21T09:00:00Z', version: '8.0.0', options: { published_at: '2026-11-29T09:00:00Z' } });
  const updated = release({ time: '2026-11-23T10:00:00Z' });
  older.preview.updated_at = older.manifest.updated_at = '2026-11-28T09:00:00Z';
  const draft = release({ time: '2026-11-28T09:00:00Z', options: { draft: true } });
  const preliminary = release({ time: '2026-11-27T09:00:00Z', options: { prerelease: true } });
  const f = fixture([older, draft, preliminary, updated], { split: 2 });
  const offer = await f.feed.find(installed);
  assert.equal(offer.info.version, '0.2.6');
  assert.equal(offer.id, updated.stamp.id);
  assert.equal(offer.asset.url, updated.installer.browser_download_url);
  assert.equal(offer.asset.updatedAt, updated.installer.updated_at);
  assert.ok(f.seen.some(([url]) => url.includes('page=2')));
  assert.ok(!f.seen.some(([url]) => url.endsWith('update-preview.gif')), 'feed discovery does not download media');
});

test('the installed build is current even if its installer, notes, manifest, or GIF were touched', async () => {
  const current = release({ stamp: installed, time: '2026-11-26T09:00:00Z' });
  const older = release({ time: '2026-11-25T09:00:00Z' });
  older.preview.updated_at = current.preview.updated_at = '2026-11-29T09:00:00Z';
  assert.equal(await fixture([older, current]).feed.find(installed), null);
  assert.equal(await fixture([current, older]).feed.find({ ...installed, builtAt: '2026-11-27T09:00:00Z' }), null);
});

test('a distinct build with the same displayed version is offered when its installer timestamp advances', async () => {
  const current = release({ stamp: installed });
  const rebuild = release({ time: '2026-11-23T09:00:00Z' });
  for (const order of [[current, rebuild], [rebuild, current]]) {
    const f = fixture(order);
    assert.equal((await f.feed.find(installed)).id, rebuild.stamp.id);
    assert.equal(await f.feed.find(rebuild.stamp), null);
  }
  rebuild.installer.updated_at = current.installer.updated_at;
  assert.equal(await fixture([rebuild, current]).feed.find(installed), null, 'a tied timestamp is not an advance over the installed asset');
});

test('Aelunae and earlier installers in the same family advance the desktop update feed', async () => {
  const current = release({ stamp: installed });
  const updated = release({ time: '2026-11-23T09:00:00Z' });
  const legacy = release({ brand: 'Predecessor', time: '2026-11-24T09:00:00Z' });
  const unbranded = release({ brand: 'Unrelated', time: '2026-11-24T09:00:00Z' });
  const f = fixture([current, updated, legacy, unbranded]);
  assert.equal((await f.feed.find(installed)).asset.name, legacy.installer.name);
  assert.equal(await f.feed.find(legacy.stamp), null);
  assert.equal(await fixture([unbranded]).feed.find(installed), null);
});

test('a previous product manifest uses its legacy build identity fields', async () => {
  const legacy = release({ brand: 'Predecessor', time: '2026-11-23T09:00:00Z' });
  const f = fixture([legacy]);
  const offer = await f.feed.find(installed);
  assert.equal(offer.id, legacy.stamp.id);
  assert.equal(offer.info.version, legacy.data.version);
});

test('unrelated installer names never advance the desktop update feed', async () => {
  const current = release({ stamp: installed });
  const updated = release({ time: '2026-11-23T09:00:00Z' });
  const unbranded = release({ brand: 'Unrelated', time: '2026-11-24T09:00:00Z' });
  const f = fixture([current, updated, unbranded]);
  assert.equal((await f.feed.find(installed)).asset.name, updated.installer.name);
  assert.equal(await f.feed.find(updated.stamp), null);
  assert.equal(await fixture([unbranded]).feed.find(installed), null);
});

test('an Aelunae bundle still needs the exact version and matching GitHub digest', async () => {
  const valid = release();
  const wrongVersion = release({ version: '0.2.7', time: '2026-11-24T09:00:00Z' });
  wrongVersion.data.version = '0.2.6';
  const wrongDigest = release({ time: '2026-11-23T09:00:00Z' });
  wrongDigest.installer.digest = 'sha256:' + '1'.repeat(64);
  wrongDigest.data.files[0].aelunaeSha256 = '2'.repeat(64);
  const other = release({ brand: 'Unrelated', time: '2026-11-25T09:00:00Z' });
  assert.equal((await fixture([other, wrongVersion, wrongDigest, valid]).feed.find(installed)).id, valid.stamp.id);
});

test('ignores incomplete or mismatched releases and non-repository installer URLs', async () => {
  const wrongHash = release({ time: '2026-11-27T09:00:00Z' });
  wrongHash.data.sha512 = createHash('sha512').update('unrelated').digest('base64');
  const foreign = release({ time: '2026-11-26T09:00:00Z' });
  foreign.installer.browser_download_url = foreign.installer.browser_download_url.replace('/example/', '/anyone/');
  const missing = release({ time: '2026-11-25T09:00:00Z' });
  missing.meta.assets = [missing.installer, missing.preview];
  const legacy = release({ time: '2026-11-24T09:00:00Z' });
  delete legacy.data.files[0].aelunaeBuild;
  const valid = release();
  const f = fixture([wrongHash, foreign, missing, legacy, valid]);
  assert.equal((await f.feed.find(installed)).id, valid.stamp.id);
});

test('does not follow redirects outside GitHub for an update manifest', async () => {
  const item = release();
  const responses = new Map([[item.manifest.browser_download_url, () => Response.redirect('https://example.org/latest.yml')]]);
  const f = fixture([item], { responses });
  await assert.rejects(f.feed.find(installed), /Incomplete desktop release/);
  assert.ok(!f.seen.some(([url]) => url.includes('example.org')));
});

test('optional GIF comes from the selected release only, with bounded size and GIF format', async () => {
  const item = release();
  const f = fixture([item]);
  const offer = await f.feed.find(installed);
  assert.deepEqual(await f.feed.preview(offer), new Uint8Array(gif));
  const invalid = fixture([item], { responses: new Map([[item.preview.browser_download_url, () => new Response('<html>')]]) });
  assert.equal(await invalid.feed.preview(await invalid.feed.find(installed)), null);
  const streamed = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(MAX_PREVIEW_BYTES + 1)); controller.close(); } });
  const tooLong = fixture([item], { responses: new Map([[item.preview.browser_download_url, () => new Response(streamed)]]) });
  assert.equal(await tooLong.feed.preview(await tooLong.feed.find(installed)), null);
  item.preview.size = MAX_PREVIEW_BYTES + 1;
  assert.equal((await f.feed.find(installed)).preview, null);
});

test('ignores side-channel builds, re-uploaded old binaries and draft-only releases', async () => {
  const unrelated = release({ options: { tag_name: 'milkyway-202612-131419' } });
  for (const file of unrelated.meta.assets) file.browser_download_url = origin + '/' + unrelated.meta.tag_name + '/' + file.name;
  const old = release({ stamp: { id: randomUUID(), builtAt: '2026-11-01T00:00:00Z' } });
  assert.equal(await fixture([unrelated, old]).feed.find(installed), null);
});

test('a partial publishing job is not reported as up to date', async () => {
  const item = release();
  item.meta.assets = [item.installer];
  await assert.rejects(fixture([item]).feed.find(installed), /Incomplete/);
});

test('rate limits use the latest pinned manifest only on the same repository', async () => {
  const item = release({ stamp: { id: randomUUID(), builtAt: '2026-11-21T07:01:00Z' } });
  item.data.files[0].aelunaeSha256 = 'a'.repeat(64);
  const redirects = new Map([
    [api + '?per_page=100&page=1', () => new Response('', { status: 403 })],
    [origin.replace('/download', '/latest/download/latest.yml'), () => Response.redirect(item.manifest.browser_download_url)],
  ]);
  const f = fixture([item], { responses: redirects });
  const offer = await f.feed.find(installed);
  assert.equal(offer.asset.url, item.installer.browser_download_url);
  assert.equal(await f.feed.find(item.stamp), null);
  redirects.set(origin.replace('/download', '/latest/download/latest.yml'), () => Response.redirect('https://github.com/other/repo/releases/download/v1.2.3/latest.yml'));
  await assert.rejects(f.feed.find(installed), /403/);
  assert.equal(f.seen.some(([url]) => url.includes('/other/')), false);
});

test('Linux selects its own AppImage and manifest from a combined release', async () => {
  const item = release();
  const name = 'Aelunae-0.2.6-linux-x86_64.AppImage', path = origin + '/' + item.meta.tag_name + '/';
  item.meta.assets.push({ ...item.installer, name, browser_download_url: path + name },
    { ...item.manifest, name: 'latest-linux.yml', browser_download_url: path + 'latest-linux.yml' });
  const data = { ...item.data, path: name, files: [{ ...item.data.files[0], url: name }] };
  const feed = createGitHubUpdateFeed({ owner: 'example', repo: 'desktop-releases', platform: 'linux', fetch: async url => {
    if (url.startsWith(api + '?')) return new Response(JSON.stringify([item.meta]));
    assert.equal(url, path + 'latest-linux.yml');
    return new Response(yaml.dump(data));
  } });
  assert.equal((await feed.find(installed)).asset.url, path + name);
  assert.equal(await feed.find(item.stamp), null);
});
