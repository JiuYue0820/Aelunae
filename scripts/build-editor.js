const fs = require('node:fs'), path = require('node:path');
const result = require('esbuild').buildSync({ entryPoints: ['src/workspace-editor-entry.js'], bundle: true, format: 'iife', outfile: 'src/vendor/workspace-editor.js', minify: true, target: 'chrome126', legalComments: 'eof', metafile: true });
const packages = new Set(Object.keys(result.metafile.inputs).filter(file => file.startsWith('node_modules/')).map(file => { const parts = file.split('/'); return parts[1].startsWith('@') ? parts.slice(1, 3).join('/') : parts[1]; }));
fs.writeFileSync('src/vendor/workspace-editor.LICENSE.txt', [...packages].sort().map(name => {
  const root = path.join('node_modules', name), license = fs.readdirSync(root).find(file => /^license(?:\.txt|\.md)?$/i.test(file));
  if (!license) throw new Error('Missing license: ' + name);
  return name + '\n\n' + fs.readFileSync(path.join(root, license), 'utf8');
}).join('\n\n'));
