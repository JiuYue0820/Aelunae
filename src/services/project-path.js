const fs = require('node:fs'), path = require('node:path');
const { requireProjectDirectory } = require('./project-directory');
// Resolves a project-relative path and refuses anything that escapes the root
// either lexically or through a link. A dangling symlink is the dangerous case:
// existsSync() follows it and reports "missing", so the ancestor walk would stop
// at the link itself and let a write create the link's target outside the root.
async function projectPath(root, relative) {
  const base = await requireProjectDirectory(root);
  const target = path.resolve(base, String(relative || '.'));
  const inside = candidate => { const rel = path.relative(base, candidate); return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel); };
  if (!inside(target)) throw new Error('路径超出当前项目');
  let ancestor = target;
  while (!fs.existsSync(ancestor)) {
    // lstat catches a broken link that existsSync cannot see.
    try { await fs.promises.lstat(ancestor); break; } catch { /* not linked, walk up */ }
    const parent = path.dirname(ancestor); if (parent === ancestor) throw new Error('路径无效'); ancestor = parent;
  }
  // A link that already points outside is refused even if it resolves inside
  // for now; the target of a broken link can be re-pointed later.
  let resolved;
  try { resolved = await fs.promises.realpath(ancestor); }
  catch { throw new Error('链接指向不存在的目标'); }
  if (!inside(resolved)) throw new Error('链接指向项目外部');
  return target;
}
module.exports = { projectPath };
