const test = require('node:test');
const assert = require('node:assert/strict');
const terminal = require('../src/terminal-format');

test('stderr and warnings retain semantic colors after JSON persistence', () => {
  let log = terminal.append([], '正常输出 中文\n');
  log = terminal.append(log, '诊断信息\n', 'stderr');
  log = terminal.append(log, 'WARNING: missing optional plugin\n', 'stderr');
  const html = terminal.render(JSON.parse(JSON.stringify(log)));
  assert.match(html, /^正常输出 中文\n/);
  assert.match(html, /class="term-error">诊断信息/);
  assert.match(html, /class="term-warn">WARNING/);
  assert.doesNotMatch(terminal.render('ordinary stdout'), /term-error|term-warn/);
});

test('ANSI SGR supports split chunks, resets, indexed colors and truecolor', () => {
  let log = terminal.append([], '\x1b[3');
  log = terminal.append(log, '1m红色\x1b[0m plain\n\x1b[33m黄色\x1b[0m');
  const html = terminal.render(log);
  assert.match(html, /color:var\(--term-error\).*红色/);
  assert.match(html, /<\/span> plain/);
  assert.match(html, /color:var\(--term-warn\).*黄色/);
  assert.doesNotMatch(html, /\x1b/);
  assert.match(terminal.render('\x1b[38;5;196mred\x1b[0m'), /rgb\(255,0,0\)/);
  assert.match(terminal.render('\x1b[38;2;10;20;30mtext'), /rgb\(10,20,30\)/);
});

test('PowerShell CLIXML extracts typed messages and hides partial XML envelopes', () => {
  const xml = '#< CLIXML\r\n<Objs Version="1.1.0.1" xmlns="http://schemas.microsoft.com/powershell/2004/04"><S S="Error">找不到文件 &lt;路径&gt;_x000D__x000A_</S><S S="Warning">请检查配置</S><Obj S="progress"><S N="Activity">loading</S></Obj></Objs>';
  const html = terminal.render([{ text: xml, stream: 'stderr' }]);
  assert.match(html, /term-error">找不到文件 &lt;路径&gt;/);
  assert.match(html, /term-warn">请检查配置/);
  assert.doesNotMatch(html, /CLIXML|Objs|loading|_x000/);
  assert.equal(terminal.render('#< CLIXML\n<Objs><S S="Error">par'), '');
});

test('ordinary XML and untrusted output remain literal and cannot inject markup', () => {
  const html = terminal.render('<script>alert(1)</script>\n<S S="Error">sample</S> &lt;literal&gt;');
  assert.doesNotMatch(html, /<script>|<S /);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&amp;lt;literal&amp;gt;/);
});

test('display trimming preserves stream boundaries, CRLF and source arrays', () => {
  const original = [{ text: Array.from({ length: 155 }, (_, n) => n + '\r\n').join(''), stream: 'stdout' }];
  const before = JSON.stringify(original);
  const log = terminal.append(original, '末尾错误', 'stderr');
  assert.equal(JSON.stringify(original), before);
  assert.equal(log.map(item => item.text).join('').split(/\r?\n/).length, 50);
  assert.equal(log.at(-1).stream, 'stderr');
  assert.match(terminal.render(log), /term-error">末尾错误/);
  assert.ok(terminal.append([], 'a'.repeat(100100))[0].text.length <= 100000);
});
