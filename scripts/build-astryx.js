'use strict';
const fs = require('node:fs');
const path = require('node:path');
const result = require('esbuild').buildSync({
  entryPoints: ['src/astryx-entry.jsx'], bundle: true, format: 'iife',
  outfile: 'src/vendor/astryx-ui.js', minify: true, target: 'chrome126',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'eof', metafile: true,
});
const packages = new Set(Object.keys(result.metafile.inputs).filter(file => file.startsWith('node_modules/')).map(file => {
  const parts = file.split('/'); return parts[1].startsWith('@') ? parts.slice(1, 3).join('/') : parts[1];
}));
fs.writeFileSync('src/vendor/astryx-ui.LICENSE.txt', [...packages].sort().map(name => {
  const root = path.join('node_modules', name);
  const license = fs.readdirSync(root).find(file => /^licen[sc]e(?:\.txt|\.md)?$/i.test(file));
  const retained = { '@astryxdesign/core': 'src/vendor/astryx.LICENSE.txt', '@stylexjs/stylex': 'src/vendor/stylex.LICENSE.txt' }[name];
  if (!license && !retained) throw new Error('Missing license: ' + name);
  return name + '\n\n' + fs.readFileSync(license ? path.join(root, license) : retained, 'utf8');
}).join('\n\n'));
console.log('Astryx UI built: ' + [...packages].sort().join(', '));
