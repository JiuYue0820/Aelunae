'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { cp, mkdir, mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { basename, join } = require('node:path');
const { dump } = require('js-yaml');
const { isBuildStamp, BUILD_STAMP_FILE } = require('../src/services/update-build');
const hooks = require('../scripts/stamp-desktop-build');
const { stagePreview, readReleaseBundle, createDraftArgs } = require('../scripts/desktop-release');
const preview = join(__dirname, 'fixtures', 'update-preview.gif');
const installerName = 'Aelunae-Setup-0.2.6-Optimise.exe';
const release = { provider: 'github', owner: 'Example', repo: 'desktop-releases' };

async function setup(t, name = installerName) {
  const dir = await mkdtemp(join(tmpdir(), 'aelunae-build-hooks-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const appOutDir = join(dir, 'win-unpacked');
  const packager = { getResourcesDir: output => join(output, 'resources') };
  await mkdir(packager.getResourcesDir(appOutDir), { recursive: true });
  const context = { appOutDir, packager, arch: 1, electronPlatformName: 'win32' };
  const installer = join(dir, name), body = Buffer.from('fake signed installer for hashing only');
  await writeFile(installer, body);
  const sha512 = createHash('sha512').update(body).digest('base64');
  const event = { file: installer, arch: context.arch, packager, target: { name: 'nsis' }, updateInfo: { sha512, size: body.length }, isWriteUpdateInfo: true };
  return { dir, context, installer, event, sha512, body, readStamp: async () => JSON.parse(await readFile(join(appOutDir, 'resources', BUILD_STAMP_FILE), 'utf8')) };
}

test('stamps the unpacked Windows resources and the matching signed NSIS artifact, once per build', async t => {
  const f = await setup(t);
  await assert.rejects(hooks.artifactBuildCompleted(f.event), /build stamp/i);
  await hooks.afterPack(f.context);
  const stamp = await f.readStamp();
  assert.ok(isBuildStamp(stamp));
  assert.equal(new Date(stamp.builtAt).toISOString(), stamp.builtAt);
  const blockmap = { ...f.event, file: `${f.installer}.blockmap`, isWriteUpdateInfo: false, updateInfo: { ...f.event.updateInfo } };
  await hooks.artifactBuildCompleted(blockmap);
  assert.equal(blockmap.updateInfo.aelunaeBuild, undefined);
  await hooks.artifactBuildCompleted(f.event);
  assert.deepEqual(f.event.updateInfo, { size: f.body.length, sha512: f.sha512, aelunaeBuild: stamp, aelunaeSha256: createHash('sha256').update(f.body).digest('hex') });
  await hooks.afterPack(f.context);
  assert.notEqual((await f.readStamp()).id, stamp.id, 'a rebuild with the same version gets a fresh identity');
});

test('rejects Windows update bundles with a different product identity', async t => {
  const name = 'Unrelated-Setup-0.2.6-Optimise.exe';
  const f = await setup(t, name);
  await hooks.afterPack(f.context);
  await assert.rejects(hooks.artifactBuildCompleted(f.event), /unexpected filename/i);
  await stagePreview(preview, f.dir);
  const manifest = { version: '0.2.6-Optimise', path: name, sha512: f.sha512,
    files: [{ url: name, ...f.event.updateInfo }] };
  await writeFile(join(f.dir, 'latest.yml'), dump(manifest));
  await assert.rejects(readReleaseBundle(f.dir), /installer filename/i);
});

test('rejects non-current product filenames during release packaging', async t => {
  const f = await setup(t, 'Predecessor-Setup-0.2.6-Optimise.exe');
  await hooks.afterPack(f.context);
  await assert.rejects(hooks.artifactBuildCompleted(f.event), /unexpected filename/i);
  await stagePreview(preview, f.dir);
  const manifest = { version: '0.2.6-Optimise', path: f.installer.split('\\').pop(), sha512: f.sha512,
    files: [{ url: f.installer.split('\\').pop(), ...f.event.updateInfo }] };
  await writeFile(join(f.dir, 'latest.yml'), dump(manifest));
  await assert.rejects(readReleaseBundle(f.dir), /installer filename/i);
});

test('stages a valid animated preview under the required asset name', async t => {
  const f = await setup(t);
  const bogus = join(f.dir, 'bad.gif');
  await writeFile(bogus, 'not a gif');
  await assert.rejects(stagePreview(bogus, f.dir), /animated GIF/);
  const unanimated = join(f.dir, 'static.gif');
  await writeFile(unanimated, Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64'));
  await assert.rejects(stagePreview(unanimated, f.dir), /animated GIF/);
  const target = await stagePreview(preview, f.dir);
  assert.equal(basename(target), 'update-preview.gif');
  assert.deepEqual(await readFile(target), await readFile(preview));
  assert.equal(await stagePreview(target, f.dir), target, 'a preview already in place can be reused explicitly');
});

test('requires the full verified release set and stages under a fresh build-specific tag', async t => {
  const f = await setup(t);
  const notes = join(f.dir, 'overview.md');
  await writeFile(notes, '# Release notes\n');
  await hooks.afterPack(f.context);
  await hooks.artifactBuildCompleted(f.event);
  const manifest = { version: '0.2.6-Optimise', path: installerName, sha512: f.sha512, files: [{ url: installerName, ...f.event.updateInfo }] };
  await writeFile(join(f.dir, 'latest.yml'), dump(manifest));
  await writeFile(f.installer + '.blockmap', 'blockmap');
  await assert.rejects(readReleaseBundle(f.dir), /update-preview\.gif/);
  await cp(preview, join(f.dir, 'update-preview.gif'));
  const bundle = await readReleaseBundle(f.dir);
  const stamp = await f.readStamp();
  assert.equal(bundle.tag, `desktop-v${manifest.version}-${stamp.id}`);
  const args = createDraftArgs(bundle, notes, release);
  assert.deepEqual(args, ['release', 'create', bundle.tag, '--repo', 'Example/desktop-releases', '--draft', '--title', 'v0.2.6-Optimise', '--notes-file', notes, f.installer, f.installer + '.blockmap', join(f.dir, 'latest.yml'), join(f.dir, 'update-preview.gif')]);
  await writeFile(f.installer, Buffer.alloc(f.body.length));
  await assert.rejects(readReleaseBundle(f.dir), /checksum/i);
});
