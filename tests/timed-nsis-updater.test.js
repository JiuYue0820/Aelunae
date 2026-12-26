'use strict';
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { tmpdir } = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { NodeHttpExecutor } = require('builder-util/out/nodeHttpExecutor');
const { configureRequestUrl, configureRequestOptions } = require('builder-util-runtime');
const { createNativeUpdater } = require('../src/services/timed-nsis-updater');

const installerBytes = Buffer.from('Fixture bytes only; no executable');
const sha512 = bytes => createHash('sha512').update(bytes).digest('base64');

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'aelunae-nsis-test-'));
  let body = installerBytes, requests = 0, quits = 0, interruptNext = false;
  const server = createServer((request, response) => {
    if (request.url !== '/Aelunae-Setup-0.2.6.exe') return response.writeHead(404).end();
    requests++;
    response.writeHead(200, { 'content-length': body.length });
    if (interruptNext) {
      interruptNext = false;
      response.write(body.subarray(0, 8), () => response.destroy());
    } else response.end(body);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(root, { recursive: true, force: true }); });
  const config = path.join(root, 'app-update.yml');
  await writeFile(config, 'publisherName: Aelunae Test Publisher\nupdaterCacheDirName: update-cache\n');
  const native = createNativeUpdater({ appAdapter: {
    version: '0.2.6', name: 'Aelunae', isPackaged: true, appUpdateConfigPath: config,
    userDataPath: root, baseCachePath: root, whenReady: async () => {},
    quit() { quits++; }, onQuit() { assert.fail('must not register an auto-install-on-quit handler'); },
  } });
  // Use the real upstream download pipeline and a loopback server. Only the
  // request adapter changes, because the test runs in Node rather than Electron.
  const executor = native.httpExecutor = new NodeHttpExecutor();
  native.logger = null;
  executor.download = (url, destination, options) => options.cancellationToken.createPromise((resolve, reject, onCancel) => {
    const request = { headers: options.headers };
    configureRequestUrl(url, request);
    configureRequestOptions(request);
    executor.doDownload(request, { destination, options, onCancel, callback: error => error ? reject(error) : resolve(destination) }, 0);
  });
  const offer = {
    info: { version: '0.2.6', files: [{ url: 'Aelunae-Setup-0.2.6.exe', size: body.length, sha512: sha512(body) }] },
    asset: { url: `http://127.0.0.1:${server.address().port}/Aelunae-Setup-0.2.6.exe` },
  };
  return { native, offer, requests: () => requests, quits: () => quits,
    replaceBody: bytes => { body = bytes; }, interrupt: () => { interruptNext = true; } };
}

test('the installed electron-updater accepts a pinned equal-version offer without downloading automatically', async t => {
  const { native, offer, requests, quits } = await fixture(t);
  native.isUpdateSupported = async () => false;
  assert.equal(await native.prepare(offer), false, 'minimum system compatibility remains in effect');
  native.isUpdateSupported = async () => true;
  native.isUserWithinRollout = async () => false;
  assert.equal(await native.prepare(offer), false, 'rollout remains in effect');
  native.isUserWithinRollout = async () => true;
  assert.equal(await native.prepare(offer), true);
  assert.equal(requests(), 0);
  let signatures = 0;
  native.verifyUpdateCodeSignature = async (names, file) => {
    signatures++;
    assert.deepEqual(names, ['Aelunae Test Publisher']);
    assert.deepEqual(await readFile(file), installerBytes);
    return null;
  };
  const [file] = await native.downloadUpdate();
  assert.deepEqual(await readFile(file), installerBytes);
  assert.equal(signatures, 1);
  assert.equal(requests(), 1);
  assert.equal(quits(), 0);
});

test('real NSIS transport fails closed on a hash mismatch and uses the configured publisher check', async t => {
  const { native, offer, replaceBody } = await fixture(t);
  let ready = 0;
  native.on('update-downloaded', () => { ready++; });
  native.verifyUpdateCodeSignature = async () => 'not the expected publisher';
  assert.equal(await native.prepare(offer), true);
  replaceBody(Buffer.from('Wrong checksum'));
  await assert.rejects(native.downloadUpdate(), /sha512 checksum mismatch|checksum mismatch/i);
  replaceBody(installerBytes);
  await assert.rejects(native.downloadUpdate(), /not signed by the application owner/i);
  assert.equal(ready, 0);
});


test('an interrupted installer transfer is not installable and can be retried', { timeout: 5000 }, async t => {
  const { native, offer, requests, interrupt } = await fixture(t);
  let ready = 0;
  native.on('update-downloaded', () => { ready++; });
  native.verifyUpdateCodeSignature = async () => null;
  assert.equal(await native.prepare(offer), true);
  interrupt();
  await assert.rejects(native.downloadUpdate(), /aborted|reset|socket hang up/i);
  assert.equal(ready, 0);
  await assert.rejects(native.installDownloaded(), /尚未下载/);
  const [installer] = await native.downloadUpdate();
  assert.deepEqual(await readFile(installer), installerBytes);
  assert.equal(requests(), 2);
  assert.equal(ready, 1);
});

test('does not exit when the verified installer cannot launch; a separate retry can launch it', async t => {
  const { native, offer, quits } = await fixture(t);
  native.verifyUpdateCodeSignature = async () => null;
  await assert.rejects(native.installDownloaded(), /尚未下载/);
  assert.equal(await native.prepare(offer), true);
  const [installer] = await native.downloadUpdate();
  let calls = 0;
  native.spawnLog = async (file, args) => {
    calls++;
    assert.equal(file, installer);
    assert.deepEqual(args, ['--updated', '--force-run']);
    if (calls === 1) throw Object.assign(new Error('installer could not launch'), { code: 'ENOENT' });
    assert.equal(quits(), 0, 'the app must still be running while the launch is pending');
    return true;
  };
  await assert.rejects(native.installDownloaded(), /could not launch/);
  assert.equal(quits(), 0);
  await native.installDownloaded();
  assert.equal(calls, 2);
  assert.equal(quits(), 1);
});

test('changed cached bytes never launch and a fresh download is possible', async t => {
  const { native, offer, quits, requests } = await fixture(t);
  native.verifyUpdateCodeSignature = async () => null;
  assert.equal(await native.prepare(offer), true);
  const [installer] = await native.downloadUpdate();
  await writeFile(installer, Buffer.alloc(installerBytes.length));
  native.spawnLog = () => assert.fail('installer changed');
  await assert.rejects(native.installDownloaded(), { code: 'UPDATE_CHANGED' });
  assert.equal(quits(), 0);
  await native.downloadUpdate();
  assert.equal(requests(), 2);
});
