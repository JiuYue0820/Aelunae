'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { EventEmitter } = require('node:events');
const { createUpdateService } = require('../src/services/updater');

const build = { id: '52e8019d-8dca-4930-bb02-36bb426a4322', builtAt: '2026-11-25T18:24:00.000Z' };
const candidate = { id: '2d26ac5e-df7c-4d89-af3a-1b436231ac0e', info: { version: '0.2.6' }, asset: { size: 1000, updatedAt: '2026-11-27T20:00:00Z' }, preview: {} };
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };

function fixture({ supported = true, offer = candidate } = {}) {
  const native = new EventEmitter(), timers = new Set(), states = [], calls = { finds: 0, prepares: 0, downloads: 0, installs: 0, previews: 0 };
  let next = offer, transfer = deferred(), discovery, previewResult = new Uint8Array([1]);
  native.prepare = async info => { assert.equal(info, next); calls.prepares++; return true; };
  native.downloadUpdate = () => { calls.downloads++; return transfer.promise; };
  native.installDownloaded = async () => { calls.installs++; };
  const schedule = (fn, delay) => { const timer = { fn, delay, unref() {} }; timers.add(timer); return timer; };
  const clear = timer => timers.delete(timer);
  const feed = {
    async find(installed) { assert.equal(installed, build); calls.finds++; return discovery ? discovery.promise : next; },
    async preview(value) { assert.equal(value, next); calls.previews++; return previewResult; },
  };
  const service = createUpdateService({ supported: () => supported, currentVersion: () => '0.2.6', readBuild: () => build,
    feed, createNativeUpdater: () => native, schedule: { setTimeout: schedule, setInterval: schedule, clearTimeout: clear, clearInterval: clear } });
  return { service, native, states, timers, calls, notify: payload => states.push(payload),
    transfer: () => transfer, freshTransfer: () => { transfer = deferred(); }, replace: offer => { next = offer; },
    setPreview: value => { previewResult = value; }, delayDiscovery: () => (discovery = deferred()) };
}

test('checks without downloading or installing, even with no renderer; preview is scoped and cached separately', async () => {
  const f = fixture();
  const result = await f.service.check();
  assert.equal(result.status, 'available');
  assert.equal(result.currentVersion, result.version, 'the update can have an identical version label');
  assert.equal(result.offerId, candidate.id);
  assert.equal(result.hasPreview, true);
  assert.equal(f.calls.downloads, 0);
  assert.equal(f.calls.installs, 0);
  assert.equal(f.calls.previews, 0);
  assert.equal(await f.service.preview('stale-offer'), null);
  assert.deepEqual(await f.service.preview(candidate.id), new Uint8Array([1]));
  await f.service.preview(candidate.id);
  assert.equal(f.calls.previews, 1);
});

test('reopening the same build retries an unavailable preview and caches a successful response', async () => {
  const f = fixture(); await f.service.check();
  f.setPreview(null);
  const first = f.service.preview(candidate.id), duplicate = f.service.preview(candidate.id);
  assert.equal(await first, null);
  assert.equal(await duplicate, null);
  assert.equal(f.calls.previews, 1);
  f.setPreview(new Uint8Array([2]));
  assert.deepEqual(await f.service.preview(candidate.id), new Uint8Array([2]));
  assert.deepEqual(await f.service.preview(candidate.id), new Uint8Array([2]));
  assert.equal(f.calls.previews, 2);
});

test('coalesces discovery and downloads, pins the offer, and does not reach 100% before verification', async () => {
  const f = fixture(), pending = f.delayDiscovery();
  const first = f.service.check(), second = f.service.check();
  pending.resolve(candidate);
  assert.deepEqual(await first, await second);
  assert.equal(f.calls.finds, 1);
  assert.equal(f.calls.prepares, 1);
  await assert.rejects(f.service.download('stale'), /更新/);
  const download = f.service.download(candidate.id), duplicate = f.service.download(candidate.id);
  await new Promise(setImmediate);
  assert.equal(f.calls.downloads, 1);
  f.native.emit('download-progress', { transferred: 387, total: 1000, percent: 38.7 });
  assert.equal(f.service.current().percent, 38);
  f.native.emit('download-progress', { transferred: 1000, total: 1000, percent: 100 });
  f.native.emit('update-downloaded', candidate.info);
  assert.equal(f.service.current().status, 'verifying');
  assert.equal(f.service.current().percent, 99);
  assert.throws(() => f.service.install(), /尚未下载/);
  assert.equal((await f.service.check()).status, 'verifying');
  f.transfer().resolve(['verified.exe']);
  assert.deepEqual(await download, await duplicate);
  assert.equal(f.service.current().status, 'ready');
  assert.equal(f.service.current().percent, 100);
  assert.equal(f.calls.installs, 0);
  await f.service.check();
  assert.equal(f.calls.finds, 1, 'a verified download is not replaced by a subsequent poll');
});

test('leaves verification errors retryable and never grants the install action after a failed download', async () => {
  const f = fixture(); await f.service.check();
  const first = f.service.download(candidate.id);
  await new Promise(setImmediate);
  f.transfer().reject(new Error('SHA-512 mismatch'));
  const failed = await first;
  assert.equal(failed.status, 'error');
  assert.equal(failed.errorStage, 'download');
  assert.match(failed.message, /SHA-512/);
  assert.throws(() => f.service.install(), /尚未下载/);
  f.freshTransfer();
  const retry = f.service.download(candidate.id);
  f.transfer().resolve(['verified.exe']);
  assert.equal((await retry).status, 'ready');
  assert.equal(f.service.current().message, '');
});

test('installs only on request and waits for in-flight tasks after a single confirmation', async () => {
  const f = fixture(); await f.service.check();
  const download = f.service.download(candidate.id);
  f.transfer().resolve(['verified.exe']); await download;
  let idle = false;
  assert.deepEqual(f.service.install(() => idle), { deferred: true });
  f.service.install(() => idle);
  const timers = [...f.timers];
  assert.equal(timers.length, 1);
  timers[0].fn();
  assert.equal(f.calls.installs, 0);
  idle = true; timers[0].fn();
  assert.equal(f.calls.installs, 1);
  assert.equal(f.service.current().status, 'installing');
  f.service.install();
  assert.equal(f.calls.installs, 1);
});

test('maintains the startup and poll cadence without auto-download; stops when disabled or disposed', async () => {
  for (const supported of [false, true]) {
    const f = fixture({ supported });
    const stop = f.service.start({ notify: f.notify });
    assert.deepEqual([...f.timers].map(timer => timer.delay), supported ? [12_000, 6 * 60 * 60 * 1000] : []);
    assert.equal((await f.service.check()).supported, supported);
    assert.equal(f.calls.downloads, 0);
    assert.equal(f.calls.finds, supported ? 1 : 0);
    assert.equal(f.states.length > 0, supported);
    stop();
    assert.equal(f.timers.size, 0);
  }
});


test('recovers from an asynchronous installer launch failure without forcing a restart', async () => {
  const f = fixture(); await f.service.check();
  const download = f.service.download(candidate.id);
  f.transfer().resolve(['verified.exe']); await download;
  f.native.installDownloaded = async () => { throw new Error('installer could not start'); };
  f.service.install();
  assert.equal(f.service.current().status, 'installing');
  await new Promise(setImmediate);
  assert.equal(f.service.current().status, 'ready');
  assert.equal(f.service.current().errorStage, 'install');
  f.native.installDownloaded = async () => { f.calls.installs++; };
  f.service.install();
  assert.equal(f.calls.installs, 1);
});

test('a failed startup check retries automatically and cancels the timer on disposal', async () => {
  const f = fixture(), pending = f.delayDiscovery();
  const stop = f.service.start({ notify: f.notify });
  const task = f.service.check(); pending.reject(new Error('offline'));
  assert.equal((await task).errorStage, 'check');
  const retry = [...f.timers].find(t => t.delay === 60_000);
  assert.ok(retry);
  f.timers.delete(retry);
  const next = f.delayDiscovery(); retry.fn(); next.resolve(candidate);
  await new Promise(setImmediate);
  assert.equal(f.calls.finds, 2);
  assert.equal(f.service.current().status, 'available');
  assert.equal(f.calls.downloads, 0);
  stop(); assert.equal(f.timers.size, 0);
});

test('Linux opens only the validated external link after user confirmation', async () => {
  const opened = [], url = 'https://github.com/example/repo/releases/download/v1.0.0/Aelunae-1.0.0-linux-x86_64.AppImage';
  const service = createUpdateService({ supported: () => true, currentVersion: () => '0.2.5', readBuild: () => build,
    feed: { find: () => ({ ...candidate, asset: { ...candidate.asset, url } }) }, openDownload: async selected => opened.push(selected) });
  assert.equal((await service.check()).manualDownload, true);
  await assert.rejects(service.download('unknown'));
  assert.deepEqual(opened, []);
  await service.download(candidate.id);
  assert.deepEqual(opened, [url]); assert.throws(() => service.install());
});
