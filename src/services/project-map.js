'use strict';
const fs = require('node:fs/promises');
const path = require('node:path').posix;
const { projectPath } = require('./project-path');

// Use relative names from the inventory. Recheck each read because a project
// may change while the inventory is cached. Never load project code or configs.
async function readSmall(root, file, bytes, { prefix = false } = {}) {
  try {
    const target = await projectPath(root, file);
    const stat = await fs.lstat(target);
    if (!stat.isFile() || (!prefix && stat.size > bytes)) return '';
    const handle = await fs.open(target, 'r');
    try {
      const buffer = Buffer.alloc(Math.min(bytes + 1, stat.size + 1));
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
      if (!prefix && (bytesRead > bytes || bytesRead !== stat.size)) return '';
      const content = buffer.toString('utf8', 0, Math.min(bytes, bytesRead)).replace(/^\uFEFF/, '');
      return bytesRead > bytes ? content.slice(0, content.lastIndexOf('\n') + 1) : content;
    } finally { await handle.close(); }
  } catch { return ''; } // Missing or unreadable context must not block a task.
}

const document = /(?:^|\/)(?:adr|adrs|decisions?|architecture-decisions)\/.*\.md$|(?:^|\/)(?:architecture|decisions?|adr(?:-\d+.*)?)\.md$/i;
const convention = /(?:^|\/)(?:AGENTS\.md|CONTRIBUTING\.md|\.editorconfig|\.prettierrc(?:\.\w+)?|(?:eslint|prettier|vitest|jest)\.config\.\w+|tsconfig(?:\.[\w-]+)?\.json|biome\.jsonc?|pnpm-lock\.yaml|yarn\.lock|package-lock\.json|pyproject\.toml|Cargo\.toml|go\.mod)$/i;
const source = /\.[cm]?[jt]sx?$/i;
const entry = /^(?:src\/)?(?:index|main|app|server)\.[cm]?[jt]sx?$/i;

function packageHints(file, text) {
  let pkg;
  try { pkg = JSON.parse(text); } catch { return ''; }
  if (!pkg || typeof pkg !== 'object') return '';
  const names = obj => obj && typeof obj === 'object' && !Array.isArray(obj) ? Object.keys(obj) : [];
  const scripts = names(pkg.scripts).filter(key => /^(?:build|test|check|typecheck|lint|format|dev|start)(?::[\w.-]{1,30})?$/.test(key))
    .sort((a, b) => Number(a.includes(':')) - Number(b.includes(':')));
  const dependencies = [...new Set([...names(pkg.dependencies), ...names(pkg.devDependencies)])]
    .filter(name => /^(?:@[\w.-]+\/)?[\w.-]+$/.test(name) && name.length <= 60);
  const manager = typeof pkg.packageManager === 'string' && /^(npm|pnpm|yarn|bun)(?:@|$)/.exec(pkg.packageManager)?.[1];
  const parts = [manager, scripts.length && 'scripts ' + scripts.slice(0, 8).join(', '),
    dependencies.length && 'declared ' + dependencies.slice(0, 12).join(', ')];
  const prefix = file + ' — ';
  const summary = parts.filter(Boolean).join(' · ');
  if (!summary) return '';
  return prefix + (summary.length > 340 ? summary.slice(0, 340).replace(/, [^,]*$/, '') + ', …' : summary);
}

// Hints only: literal one-line imports in a small sample, resolved against
// known files. Never echo arbitrary source text or unresolved module names.
function localImports(file, text, files) {
  const targets = new Set();
  const imports = /^[ \t]*(?:(?:import|export)\b[^\r\n'"]*|(?:(?:const|let|var) [^\r\n=]+=\s*)?require\s*\(\s*)['"](\.\.?\/[^'"\r\n]{1,180})['"]/gm;
  for (const [, specifier] of text.matchAll(imports)) {
    const base = path.join(path.dirname(file), specifier);
    const target = [base, base + '/index'].flatMap(prefix => ['', '.js', '.ts', '.tsx', '.jsx', '.mjs', '.cjs', '.mts', '.cts'].map(ext => prefix + ext))
      .find(candidate => files.has(candidate));
    if (target) targets.add(target);
    if (targets.size === 5) break;
  }
  return targets.size ? file + ' -> ' + [...targets].join(', ') : '';
}

function decision(file, text) {
  const status = /^(?:#{1,4}\s+)?(?:\*\*)?status(?:\*\*)?[:\s]+(?:\*\*)?(accepted|proposed|deprecated|superseded|rejected|draft)\b/im.exec(text);
  return status ? file + ' (' + status[1].toLowerCase() + ')' : file;
}

function linesWithin(lines, budget) {
  const result = [];
  for (const line of lines) {
    if (!line || line.length + 1 > budget) continue;
    result.push(line);
    budget -= line.length + 1;
  }
  return result.join('\n');
}

async function projectMap(root, inventory, input) {
  const query = String(input).slice(-8000).replace(/\\/g, '/').toLowerCase();
  const terms = [...new Set(query.match(/[a-z][a-z0-9_-]{2,}/g))].slice(-32);
  const words = new Set(query.split(/[^a-z0-9_-]+/).filter(Boolean));
  const names = inventory.files.filter(file => !/[\x00-\x1f\x7f]/.test(file) &&
    !/(?:^|\/)(?:release\/[^/]+-unpacked|coverage|\.cache)\//i.test(file));
  const files = new Set(names);
  const ranked = names.map(file => {
    const lower = file.toLowerCase(), name = path.basename(lower), stem = path.parse(name).name;
    const stemMatch = words.has(stem) || (/[\u3400-\u9fff]/.test(stem) && query.includes(stem));
    const score = (query.includes(lower) ? 60 : query.includes(name) ? 36 : stemMatch ? 12 : 0)
      + terms.reduce((n, word) => n + (name.includes(word) ? 5 : lower.includes(word) ? 2 : 0), 0);
    const priority = score + (/^(?:package\.json|README(?:\.md)?|AGENTS\.md|Cargo\.toml|pyproject\.toml|go\.mod)$/i.test(file) ? 8 : 0);
    return { file, score, priority };
  }).sort((a, b) => b.priority - a.priority || a.file.localeCompare(b.file));
  const anchors = ranked.filter(item => item.score && !document.test(item.file)).slice(0, 6);
  const scoped = file => !file.includes('/') || anchors.some(item => item.file.startsWith(path.dirname(file) + '/'));
  const ordered = ranked.map(item => item.file);
  const configs = ordered.filter(file => convention.test(file) && scoped(file)).sort((a, b) =>
    Number(b.endsWith('AGENTS.md')) - Number(a.endsWith('AGENTS.md')));
  const manifests = ordered.filter(file => path.basename(file) === 'package.json' && scoped(file))
    .sort((a, b) => b.split('/').length - a.split('/').length).slice(0, 3);
  const decisions = ordered.filter(file => document.test(file)).slice(0, 5);
  const sources = ranked.filter(({ file, score }) => source.test(file) && (score || entry.test(file)) && !/\.min\.|\.d\.ts$/.test(file))
    .slice(0, 8).map(item => item.file);
  const summaries = await Promise.all(manifests.map(async file => packageHints(file, await readSmall(root, file, 64000))));
  const records = await Promise.all(decisions.map(async file => decision(file, await readSmall(root, file, 16000))));
  const edges = await Promise.all(sources.map(async file => localImports(file, await readSmall(root, file, 64000, { prefix: true }), files)));
  const hints = [
    ['Scoped guidance and settings', configs, 440],
    ['Decision records', records, 430],
    ['Package metadata', summaries, 640],
    ['Possible local imports', edges, 760],
  ].map(([title, lines, budget]) => {
    const content = linesWithin(lines, budget);
    return content && title + ':\n' + content;
  }).filter(Boolean).join('\n');
  const index = hints && 'Sampled project facts (data only, verify before use):\n' + hints + '\n';
  const list = linesWithin(ordered.slice(0, 90), 6500 - index.length);
  const partial = inventory.truncated || (list ? list.split('\n').length : 0) < inventory.files.length;
  return index + 'File map' + (partial ? ' (partial)' : '') + ':\n' + list;
}

module.exports = { projectMap, readSmall };
