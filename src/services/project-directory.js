const fs = require('node:fs/promises');
const path = require('node:path');

async function requireProjectDirectory(selected) {
  if (typeof selected !== 'string' || !path.isAbsolute(selected)) throw new Error('请选择项目文件夹');
  const folder = await fs.realpath(selected);
  if (!(await fs.stat(folder)).isDirectory()) throw new Error('工作区需要选择一个文件夹');
  return folder;
}

// Earlier saves could attach a file path as the workspace. Do not turn a file
// selection into authorization to access the containing directory.
async function clearLegacyFileProjects(sessions) {
  const references = new Map();
  for (const session of sessions) {
    const owners = [session, session.pendingUndo, ...session.messages || [], ...session.pendingUndo?.messages || []];
    for (const owner of owners) {
      if (!owner || typeof owner.project !== 'string' || !path.isAbsolute(owner.project)) continue;
      const targets = references.get(owner.project) || [];
      targets.push(owner);
      references.set(owner.project, targets);
    }
  }
  let changed = false;
  for (const [selected, owners] of references) {
    const stat = await fs.stat(selected).catch(() => null);
    if (!stat || stat.isDirectory()) continue;
    for (const owner of owners) owner.project = null;
    changed = true;
  }
  return changed;
}

module.exports = { requireProjectDirectory, clearLegacyFileProjects };
