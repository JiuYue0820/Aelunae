'use strict';
const { createHash, randomUUID } = require('node:crypto');
const { createReadStream } = require('node:fs');
const { writeFile } = require('node:fs/promises');
const { basename, dirname, join } = require('node:path');
const { BUILD_STAMP_FILE, parseCurrentInstallerName, parseAppImageName } = require('../src/services/update-build');

const builds = new WeakMap();
const installerFromPath = file => parseCurrentInstallerName(basename(file || ''));

async function afterPack({ appOutDir, arch, electronPlatformName, packager }) {
  if (!['win32', 'linux'].includes(electronPlatformName)) return;
  const stamp = { id: randomUUID(), builtAt: new Date().toISOString() };
  await writeFile(join(packager.getResourcesDir(appOutDir), BUILD_STAMP_FILE), JSON.stringify(stamp) + '\n');
  if (!builds.has(packager)) builds.set(packager, new Map());
  builds.get(packager).set(arch, stamp);
}

async function artifactBuildCompleted({ file, arch, packager, target, updateInfo, isWriteUpdateInfo }) {
  if (!isWriteUpdateInfo || target?.name !== 'nsis') return;
  const installer = installerFromPath(file);
  if (!installer) throw new Error('Unexpected filename for the Windows NSIS update installer');
  const stamp = builds.get(packager)?.get(arch);
  if (!stamp) throw new Error('Windows build stamp is missing from the NSIS artifact build');
  if (!updateInfo?.sha512 || !Number.isSafeInteger(updateInfo.size)) throw new Error('NSIS checksum metadata is missing');
  const sha256 = createHash('sha256');
  for await (const chunk of createReadStream(file)) sha256.update(chunk);
  // The builder copies this event metadata into latest.yml's installer entry.
  Object.assign(updateInfo, { [installer.buildKey]: stamp, [installer.sha256Key]: sha256.digest('hex') });
}

async function afterAllArtifactBuild({ artifactPaths }) {
  for (const file of artifactPaths) {
    const name = basename(file), linux = parseAppImageName(name);
    if (!linux) continue;
    const { readFile, stat } = require('node:fs/promises');
    const stamp = JSON.parse(await readFile(join(dirname(file), 'linux-unpacked', 'resources', BUILD_STAMP_FILE), 'utf8'));
    const sha256 = createHash('sha256'), sha512 = createHash('sha512');
    for await (const chunk of createReadStream(file)) { sha256.update(chunk); sha512.update(chunk); }
    const digest = sha512.digest('base64');
    const entry = { url: name, size: (await stat(file)).size, sha512: digest, aelunaeBuild: stamp, aelunaeSha256: sha256.digest('hex') };
    await writeFile(join(dirname(file), 'latest-linux.yml'), require('js-yaml').dump({
      version: linux.version, path: name, sha512: digest, files: [entry],
    }));
  }
  const source = process.env.AELUNAE_UPDATE_PREVIEW;
  const installer = artifactPaths.find(installerFromPath);
  if (source && installer) await require('./desktop-release').stagePreview(source, dirname(installer));
  // Publishing is separate so the full asset set is checked before any upload.
  return [];
}

module.exports = { afterPack, artifactBuildCompleted, afterAllArtifactBuild };
