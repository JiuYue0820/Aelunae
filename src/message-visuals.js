'use strict';
// Assistant visuals are derived from the escaped code block. Never mount model XML
// in the document or persist preview URLs in the conversation.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const elements = new Set(('svg title desc g defs symbol use path line polygon polyline rect circle ellipse text tspan ' +
    'linearGradient radialGradient stop clipPath marker').split(' '));
  const attributes = new Set(('xmlns id viewBox preserveAspectRatio width height x y dx dy x1 y1 x2 y2 cx cy r rx ry fx fy ' +
    'points d transform opacity fill fill-opacity fill-rule stroke stroke-opacity stroke-width stroke-dasharray ' +
    'stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit vector-effect color text-anchor dominant-baseline ' +
    'alignment-baseline font-family font-size font-weight font-style letter-spacing textLength lengthAdjust ' +
    'gradientUnits gradientTransform spreadMethod offset stop-color stop-opacity clip-path clip-rule clipPathUnits ' +
    'marker-start marker-mid marker-end markerWidth markerHeight markerUnits refX refY orient href role aria-label').split(' '));
  const local = /^#[\w.:-]+$/;
  function staticImage(source) {
    source = source.trim().replace(/^<\?xml\s[^?]*\?>\s*/i, '');
    if (!/^<svg[\s>]/.test(source) || /<!DOCTYPE|<!ENTITY|<\?/i.test(source)) return;
    const doc = new DOMParser().parseFromString(source, 'application/xml');
    const svg = doc.documentElement;
    if (svg.tagName !== 'svg' || doc.querySelector('parsererror')) return;
    const nodes = doc.getElementsByTagName('*');
    if (nodes.length > 2000) return;
    for (const node of nodes) {
      if (!elements.has(node.tagName) || (node.namespaceURI && node.namespaceURI !== ns)) return;
      for (const { name, value } of node.attributes) {
        if (!attributes.has(name) || (name === 'xmlns' && value !== ns)) return;
        if (name === 'href' && !local.test(value)) return;
        if (/url\s*\(/i.test(value) && !/^url\(#[\w.:-]+\)$/.test(value)) return;
        if (/[\\]|\/\*/.test(value)) return;
      }
    }
    if (!svg.hasAttribute('xmlns')) svg.setAttribute('xmlns', ns);
    const box = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
    if (box && (box.length !== 4 || !box.every(Number.isFinite) || box[2] <= 0 || box[3] <= 0)) return;
    if (box && !svg.hasAttribute('width') && !svg.hasAttribute('height')) {
      const scale = Math.min(1, 2048 / Math.max(box[2], box[3]));
      svg.setAttribute('width', box[2] * scale);
      svg.setAttribute('height', box[3] * scale);
    }
    return { xml: svg.outerHTML, label: svg.querySelector('title')?.textContent || svg.getAttribute('aria-label') || 'SVG' };
  }

  // A small categorical line chart. Complex axes and other chart types use
  // the existing artifacts.chart exporter. Never coerce missing data to zero.
  function lineChart(source) {
    const { type = 'line', title = '', labels, series } = JSON.parse(source);
    if (type !== 'line') return;
    const validLabel = text => typeof text === 'string' && text.length <= 100 && !/[\x00-\x1f]/.test(text);
    if (!validLabel(title) || !Array.isArray(labels) || labels.length < 2 || labels.length > 500 ||
        !labels.every(validLabel) || !Array.isArray(series) || series.length < 1 || series.length > 4) return;
    for (const item of series) {
      if (!validLabel(item?.name) || !Array.isArray(item.values) || item.values.length !== labels.length ||
          !item.values.every(Number.isFinite)) return;
    }
    const colors = ['#6750ad', '#14796d', '#b05522', '#b23867'];
    const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const shorten = (value, length) => {
      const chars = Array.from(value);
      return escape(chars.length > length ? chars.slice(0, length - 1).join('') + '…' : value);
    };
    const values = series.flatMap(item => item.values);
    const min = Math.min(...values), max = Math.max(...values);
    // Align the grid to readable numeric steps without forcing zero into
    // a narrow range. Keep flat series visible and avoid duplicate labels.
    const pad = max === min ? Math.max(1, Math.abs(min) * 0.1) : 0;
    const rough = (max - min + pad * 2) / 5;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].find(n => n * magnitude >= rough) * magnitude;
    if (!Number.isFinite(step) || step <= 0) return;
    const start = Math.floor((min - pad) / step), end = Math.ceil((max + pad) / step);
    const low = start * step, high = end * step, span = high - low;
    if (!Number.isFinite(span) || span <= 0 || end - start > 10) return;
    const ticks = Array.from({ length: end - start + 1 }, (_, i) => Number(((end - i) * step).toPrecision(10)).toString());
    if (new Set(ticks).size !== ticks.length) return;
    const left = Math.max(64, 20 + Math.max(...ticks.map(label => label.length)) * 8);
    const top = title ? 86 : 54, bottom = top + 202, right = 660;
    const x = i => left + (right - left) * i / (labels.length - 1);
    const y = value => bottom - (value - low) / span * (bottom - top);
    const parts = [
      `<svg xmlns="${ns}" width="720" height="${bottom + 44}" viewBox="0 0 720 ${bottom + 44}" font-family="sans-serif" font-size="13" fill="#55545e">`,
      '<rect width="100%" height="100%" rx="10" fill="#fcfbf9"/>',
    ];
    if (title) parts.push(`<text x="24" y="32" font-size="18" font-weight="600" fill="#25242c">${shorten(title, 36)}</text>`);
    ticks.forEach((tick, i) => {
      const row = top + (bottom - top) * i / (ticks.length - 1);
      parts.push(`<path d="M${left} ${row}H${right}" stroke="#dedde3"/><text x="${left - 10}" y="${row + 4}" text-anchor="end">${tick}</text>`);
    });
    const count = Math.min(labels.every(label => Array.from(label).length <= 4) ? 8 : 6, labels.length);
    const labelLimit = Math.max(3, Math.floor((right - left) / (count - 1) / 16));
    for (let i = 0; i < count; i++) {
      const index = Math.round((labels.length - 1) * i / (count - 1));
      parts.push(`<text x="${x(index)}" y="${bottom + 24}" text-anchor="middle">${shorten(labels[index], Math.min(8, labelLimit))}</text>`);
    }
    series.forEach(({ name, values }, k) => {
      const color = colors[k], origin = 24 + k * 170, row = top - 28;
      parts.push(`<circle cx="${origin + 5}" cy="${row}" r="5" fill="${color}"/><text x="${origin + 18}" y="${row + 5}">${shorten(name, 11)}</text>`);
      const points = values.map((v, i) => x(i) + ',' + y(v)).join(' ');
      parts.push(`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`);
      if (labels.length <= 30) values.forEach((v, i) => parts.push(`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="white" stroke="${color}" stroke-width="2"/>`));
    });
    parts.push('</svg>');
    return { xml: parts.join(''), label: title || series.map(item => item.name).join(', ') || 'Chart' };
  }

  function enhance(host) {
    for (const block of host.querySelectorAll('.message-visual:not([data-checked])')) {
      block.dataset.checked = 'true';
      const code = block.querySelector('.markdown-code'), source = code.querySelector('code').textContent;
      let graphic;
      try {
        graphic = block.dataset.visual === 'chart' ? lineChart(source) : staticImage(source);
        if (!graphic) continue;
        const image = document.createElement('img');
        image.alt = graphic.label;
        image.decoding = 'async';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'message-artifact-image-open';
        open.title = window.i18n?.translate('预览图片') || '预览图片';
        open.onclick = () => window.imageView.open(image.src, image.alt, { localizeControls: true });
        open.append(image);
        const details = document.createElement('details'), summary = document.createElement('summary');
        summary.textContent = block.dataset.visual === 'chart' ? 'JSON' : 'SVG';
        details.append(summary, code);
        image.onerror = () => block.replaceChildren(code);
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(graphic.xml);
        block.replaceChildren(open, details);
      } catch {
        // Incomplete JSON, malformed XML and unsupported graphics remain copyable code.
        block.replaceChildren(code);
      }
    }
  }
  window.messageVisuals = { enhance };
})();
