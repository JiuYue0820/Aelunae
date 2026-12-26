const fs = require('fs');
const path = require('path');
function unreadable(error) {
  if (error.code === 'ENOENT') return null;
  throw new Error('会话文件无法读取，请保留原文件后再恢复', { cause: error });
}
function createStorage(file) {
  let timer, pending = null;
  function write(content) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, content, 'utf8');
    fs.renameSync(tmp, file);
  }
  function flush() {
    clearTimeout(timer);
    if (pending === null) return;
    write(pending);
    pending = null;
  }
  return {
    load() { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { return unreadable(error); } },
    async loadAsync() { try { return JSON.parse(await fs.promises.readFile(file, 'utf8')); } catch (error) { return unreadable(error); } },
    save(state, onError = () => {}) { pending = JSON.stringify(state); clearTimeout(timer); timer = setTimeout(() => { try { flush(); } catch (error) { onError(error); } }, 180); },
    saveNow(state) {
      // Do not replace a queued snapshot unless the new one reached disk.
      write(JSON.stringify(state));
      clearTimeout(timer);
      pending = null;
    },
    flush,
  };
}
module.exports = { createStorage };
