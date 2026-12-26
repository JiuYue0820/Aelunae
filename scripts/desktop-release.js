'use strict';
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { createReadStream } = require('node:fs');
const { readFile, stat, writeFile } = require('node:fs/promises');
const { join, resolve } = require('node:path');
const { JSON_SCHEMA, load } = require('js-yaml');
const { isBuildStamp, BUILD_STAMP_FILE, parseCurrentInstallerName } = require('../src/services/update-build');
const { inspectPreviewGif, MAX_PREVIEW_BYTES } = require('../src/services/update-preview-gif');

const PREVIEW = 'update-preview.gif', MANIFEST = 'latest.yml';
async function nonemptyFile(file) {
  const info = await stat(file);
  if (!info.isFile() || !info.size) throw new Error(`Expected a nonempty file: ${file}`);
  return info;
}
async function readPreview(file) {
  const error = new Error(`Expected an animated GIF (max 6 MiB, 1920×1080 and 180 frames): ${file}`);
  if ((await nonemptyFile(file)).size > MAX_PREVIEW_BYTES) throw error;
  const bytes = await readFile(file);
  if (!(inspectPreviewGif(bytes)?.frames > 1)) throw error;
  return bytes;
}
async function stagePreview(source, directory) {
  const input = resolve(source), target = resolve(directory, PREVIEW);
  const bytes = await readPreview(input);
  if (input !== target) await writeFile(target, bytes);
  return target;
}
async function readReleaseBundle(directory) {
  const root = resolve(directory), preview = join(root, PREVIEW), manifest = join(root, MANIFEST);
  await readPreview(preview);
  const value = load(await readFile(manifest, 'utf8'), { schema: JSON_SCHEMA });
  const name = value?.path, naming = parseCurrentInstallerName(name);
  if (!naming || naming.version !== value.version) throw new Error(`Installer filename and version do not match ${MANIFEST}`);
  const installer = join(root, name), blockmap = installer + '.blockmap';
  const resources = join(root, 'win-unpacked', 'resources');
  const stamp = JSON.parse(await readFile(join(resources, BUILD_STAMP_FILE), 'utf8'));
  const file = value.files?.[0];
  const marked = file?.[naming.buildKey];
  if (!Array.isArray(value.files) || value.files.length !== 1 || value.packages != null || !isBuildStamp(stamp) ||
      marked?.id !== stamp.id || marked?.builtAt !== stamp.builtAt || file.url !== name) {
    throw new Error(`Installer and build stamp do not match ${MANIFEST}`);
  }
  await nonemptyFile(blockmap);
  if ((await nonemptyFile(installer)).size !== file.size) throw new Error(`Installer size does not match ${MANIFEST}`);
  const sha256 = createHash('sha256'), sha512 = createHash('sha512');
  for await (const chunk of createReadStream(installer)) { sha256.update(chunk); sha512.update(chunk); }
  if (sha256.digest('hex') !== file[naming.sha256Key] || sha512.digest('base64') !== file.sha512 || file.sha512 !== value.sha512) {
    throw new Error(`Installer checksum does not match ${MANIFEST}`);
  }
  return { tag: `desktop-v${value.version}-${stamp.id}`, version: value.version, assets: [installer, blockmap, manifest, preview] };
}
function createDraftArgs(bundle, notes, publish) {
  const { provider, owner, repo } = publish || {};
  if (provider !== 'github' || !/^[\w.-]+$/.test(owner || '') || !/^[\w.-]+$/.test(repo || '')) throw new Error('Missing GitHub release repository');
  return ['release', 'create', bundle.tag, '--repo', `${owner}/${repo}`, '--draft', '--title', `v${bundle.version}`, '--notes-file', notes, ...bundle.assets];
}
async function main([directory, notes, flag, ...extra]) {
  if (!directory || !notes || directory.startsWith('--') || notes.startsWith('--') || (flag && flag !== '--draft') || extra.length) {
    throw new Error('Usage: npm run dist:publish -- <build-directory> <release-notes.md> [--draft]');
  }
  const notesFile = resolve(notes);
  await nonemptyFile(notesFile);
  const bundle = await readReleaseBundle(directory);
  const args = createDraftArgs(bundle, notesFile, require('../package.json').build.publish);
  if (flag !== '--draft') { console.log(JSON.stringify({ verified: true, tag: bundle.tag, assets: bundle.assets }, null, 2)); return; }
  const result = spawnSync('gh', args, { stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('GitHub draft creation failed; review its status before retrying');
}

if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { stagePreview, readReleaseBundle, createDraftArgs };
