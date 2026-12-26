(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.terminalFormat = api;
})(typeof window === 'object' ? window : globalThis, () => {
  'use strict';
  const escape = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const streams = new Set(['stdout', 'stderr', 'warning']);
  function normalize(input) {
    const result = [];
    for (const item of Array.isArray(input) ? input : [{ text: String(input || ''), stream: 'stdout' }]) {
      if (!item || typeof item.text !== 'string' || !item.text) continue;
      const stream = streams.has(item.stream) ? item.stream : 'stdout';
      if (result.at(-1)?.stream === stream) result.at(-1).text += item.text;
      else result.push({ text: item.text, stream });
    }
    return result;
  }
  function append(input, text, stream = 'stdout') {
    const segments = normalize([...normalize(input), { text: String(text ?? ''), stream }]);
    const raw = segments.map(item => item.text).join('');
    // Preserve the original CRLF and stream boundaries when dropping old lines.
    const cut = raw.length > 100000 ? raw.length - 100000 : 0;
    const recent = raw.slice(cut);
    const starts = [...recent.matchAll(/\r?\n/g)];
    let drop = cut + (starts.length >= 149 ? starts[starts.length - 50].index + starts[starts.length - 50][0].length : 0);
    const result = [];
    for (const segment of segments) {
      if (drop >= segment.text.length) { drop -= segment.text.length; continue; }
      result.push({ text: segment.text.slice(drop), stream: segment.stream }); drop = 0;
    }
    return normalize(result);
  }
  function decodeXml(value) {
    return value.replace(/&#x([0-9a-f]+);|&#(\d+);|&(lt|gt|quot|apos|amp);/gi, (match, hex, decimal, entity) => {
      if (entity) return ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[entity.toLowerCase()];
      const code = parseInt(hex || decimal, hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }).replace(/_x([0-9a-f]{4})_/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
  function expand(segment) {
    const marker = /(?:^|\r?\n)#< CLIXML(?:\r?\n|$)|(?:^|\r?\n)(?=<Objs\s[^>]*xmlns=["']http:\/\/schemas\.microsoft\.com\/powershell\/)/.exec(segment.text);
    if (!marker) return [segment];
    const result = [], prefix = segment.text.slice(0, marker.index);
    if (prefix) result.push({ text: prefix + '\n', stream: segment.stream });
    const xml = segment.text.slice(marker.index + marker[0].length);
    for (const match of xml.matchAll(/<S\b([^>]*)>([\s\S]*?)<\/S>/g)) {
      const kind = /\bS=["']([^"']+)["']/.exec(match[1])?.[1]?.toLowerCase();
      if (!kind || !['error', 'warning', 'output', 'verbose', 'debug', 'information'].includes(kind)) continue;
      const text = decodeXml(match[2]);
      result.push({ text: text + (text.endsWith('\n') ? '' : '\n'), stream: kind === 'warning' ? 'warning' : kind === 'error' ? 'stderr' : 'stdout' });
    }
    const close = xml.lastIndexOf('</Objs>');
    if (close >= 0 && xml.slice(close + 7).trim()) result.push({ text: xml.slice(close + 7), stream: segment.stream });
    return result;
  }
  const ansi = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07]*(?:\x07|\x1b\\)/g;
  function classify(line, stream) {
    const value = line.replace(ansi, '').trim();
    if (!value) return '';
    if (/^>\s/.test(value)) return 'term-command';
    if (stream === 'warning' || /^(?:\[[^\]]+\]\s*)?(?:warning\b|warn\b|npm warn\b|警告)/i.test(value)) return 'term-warn';
    if (/^(?:退出码|exit code)\s*0\b/i.test(value) || /^\[(?:退出码|exit code)\s*0\]$/i.test(value)) return 'term-success';
    if (stream === 'stderr' || /(?:error\b|exception|traceback|parsererror|commandnotfound|unexpected token|is not recognized|失败|错误|拒绝访问|找不到)/i.test(value) || /^\[(?:超时|(?:退出码|exit code)\s*[1-9])/i.test(value)) return 'term-error';
    if (/^(?:成功|完成|done\b|ok\b)/i.test(value)) return 'term-success';
    if (/^(?:formatted|chars|chars_no_space|pdf|docx|page|paragraphs)\b/i.test(value)) return 'term-meta';
    return '';
  }
  const palette = ['#777777', 'var(--term-error)', 'var(--term-success)', 'var(--term-warn)', '#79a9e8', '#c4a2d8', '#78bec4', 'var(--term-text)', '#999999', '#f0aaaa', '#afcfaa', '#e8d49b', '#9abff0', '#d4b6e4', '#9bd4d9', 'var(--term-command)'];
  const color256 = number => number < 16 ? palette[number] : number < 232 ? (() => { const n = number - 16, scale = [0, 95, 135, 175, 215, 255]; return `rgb(${scale[Math.floor(n / 36)]},${scale[Math.floor(n / 6) % 6]},${scale[n % 6]})`; })() : `rgb(${8 + (number - 232) * 10},${8 + (number - 232) * 10},${8 + (number - 232) * 10})`;
  function render(input) {
    const state = { color: '', background: '', bold: false, italic: false, underline: false };
    const format = text => {
      let result = '', offset = 0;
      const emit = value => {
        if (!value) return;
        const style = [state.color && `color:${state.color}`, state.background && `background-color:${state.background}`, state.bold && 'font-weight:600', state.italic && 'font-style:italic', state.underline && 'text-decoration:underline'].filter(Boolean).join(';');
        result += style ? `<span style="${style}">${escape(value)}</span>` : escape(value);
      };
      for (const match of text.matchAll(ansi)) {
        emit(text.slice(offset, match.index)); offset = match.index + match[0].length;
        if (!/^\x1b\[[\d;]*m$/.test(match[0])) continue;
        const values = (match[0].slice(2, -1) || '0').split(';').map(Number);
        for (let i = 0; i < values.length; i++) {
          const n = values[i];
          if (n === 0) Object.assign(state, { color: '', background: '', bold: false, italic: false, underline: false });
          else if (n === 1 || n === 22) state.bold = n === 1;
          else if (n === 3 || n === 23) state.italic = n === 3;
          else if (n === 4 || n === 24) state.underline = n === 4;
          else if (n === 39) state.color = '';
          else if (n === 49) state.background = '';
          else if (n >= 30 && n <= 37) state.color = palette[n - 30];
          else if (n >= 90 && n <= 97) state.color = palette[n - 90 + 8];
          else if (n >= 40 && n <= 47) state.background = palette[n - 40];
          else if (n >= 100 && n <= 107) state.background = palette[n - 100 + 8];
          else if (n === 38 || n === 48) {
            const key = n === 38 ? 'color' : 'background';
            if (values[i + 1] === 5 && Number.isInteger(values[i + 2]) && values[i + 2] >= 0 && values[i + 2] <= 255) { state[key] = color256(values[i + 2]); i += 2; }
            else if (values[i + 1] === 2 && values.slice(i + 2, i + 5).length === 3 && values.slice(i + 2, i + 5).every(v => Number.isInteger(v) && v >= 0 && v <= 255)) { state[key] = `rgb(${values.slice(i + 2, i + 5).join(',')})`; i += 4; }
          }
        }
      }
      emit(text.slice(offset)); return result;
    };
    return normalize(input).flatMap(expand).map(segment => segment.text.split(/\r?\n/).map(line => {
      const kind = classify(line, segment.stream);
      const text = kind === 'term-command' && line.startsWith('> ')
        ? '<span class="term-prompt">&gt;</span> ' + format(line.slice(2))
        : format(line);
      return kind ? `<span class="${kind}">${text}</span>` : text;
    }).join('\n')).join('');
  }
  return { append, normalize, render };
});
