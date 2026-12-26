const fs = require('node:fs');
const path = require('node:path');

const MAX_PENDING = 128;
const IGNORED = new Set(['.git', 'node_modules', '.cache']);
function createWorkspaceWatch({ files, emit }) {
  let watcher, timer, version = 0;
  const changed = new Set();
  function close() {
    version++;
    watcher?.close(); watcher = null;
    clearTimeout(timer); timer = null; changed.clear();
  }
  async function watch(session) {
    close(); const current = version;
    const root = await files.root(session);
    if (current !== version) return;
    let draining = false;
    async function inspect(relative) {
      try {
        const target = await files.resolve(session, relative);
        if (current !== version) return;
        const stat = await fs.promises.stat(target).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
        if (current === version && !changed.has(relative)) {
          emit({ type: 'file_changed', sessionId: session.id, path: relative, directory: stat?.isDirectory() || false, removed: !stat });
        }
      } catch { /* Paths may disappear or resolve outside the project. */ }
    }
    async function drain() {
      if (current !== version) return;
      timer = null; draining = true;
      const batch = [...changed]; changed.clear();
      // Bound both I/O and queue size even during a build or branch switch.
      for (let i = 0; i < batch.length && current === version; i += 8) {
        await Promise.all(batch.slice(i, i + 8).map(inspect));
      }
      draining = false;
      if (current === version && changed.size) timer = setTimeout(drain, 100);
    }
    watcher = fs.watch(root, { recursive: true }, (_event, name) => {
      if (!name || current !== version) return;
      const parts = String(name).split(path.sep);
      if (parts.some(part => IGNORED.has(part) || part.startsWith('.aelunae-edit-'))) return;
      const relative = parts.join('/');
      changed.delete(relative);
      if (changed.size === MAX_PENDING) changed.delete(changed.values().next().value);
      changed.add(relative);
      if (!timer && !draining) timer = setTimeout(drain, 100);
    });
    watcher.on('error', error => { if (current === version) emit({ type: 'watch_error', sessionId: session.id, message: error.message }); });
  }
  return { watch, close };
}
module.exports = { createWorkspaceWatch };
