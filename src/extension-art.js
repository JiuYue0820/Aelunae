'use strict';
// Official plugins have individual marks. Category glyphs cover navigation, Skills and imports.
(() => {
  // [Glyph name, legacy data-art-tone, fallback artwork]
  const symbols = {
    market: [null, 'orchid', '<path stroke-width="2" d="M14 15h12a2.5 2.5 0 0 1 2.5 2.3l1 10a3 3 0 0 1-3 3.2h-13a3 3 0 0 1-3-3.2l1-10A2.5 2.5 0 0 1 14 15ZM16 17v-3.5a4 4 0 0 1 8 0V17"/>'],
    plugin: ['blocks', 'orchid', '<path d="M12 16h5v-2a3 3 0 0 1 6 0v2h5v4h2a3 3 0 0 1 0 6h-2v3H12v-4h2a2.5 2.5 0 0 0 0-5h-2z" fill="currentColor" stroke="none"/>'],
    skill: ['book-open', 'mint', '<path d="M11 12.5c3-1 6-.5 9 2 3-2.5 6-3 9-2v14c-3-.8-6-.3-9 2-3-2.3-6-2.8-9-2zM20 15v13M14 17.5l3 1m6 0 3-1"/>'],
    code: ['code', 'mint', '<path d="M13 15l-5 5 5 5m14-10 5 5-5 5m-5-13-4 16"/>'],
    window: ['monitor', 'iris', '<rect x="10" y="12" width="20" height="14" rx="2"/><path d="M10 17h20M17 30h6m-3-4v4"/>'],
    research: ['globe', 'mint', '<circle cx="20" cy="20" r="10"/><path d="M10 20h20m-10-10c5 5 5 15 0 20m0-20c-5 5-5 15 0 20"/>'],
    design: ['shapes', 'orchid', '<path d="M11 12h8v8h-8zM20 22l8 8H12z"/><circle cx="25.5" cy="16" r="4"/>'],
    document: ['file-text', 'clay', '<path d="M13 10h10l5 5v15H13zM23 10v5h5m-11 6h7m-7 4h5"/>'],
    data: ['chart-column', 'iris', '<path d="M11 28h18"/><path d="M12 22h4v4h-4zm6-6h4v10h-4zm6-5h4v15h-4z" fill="currentColor" stroke="none"/>'],
    teach: ['school', 'clay', '<path d="m9 16 11-5 11 5-11 5z" fill="currentColor" stroke="none"/><path d="M13 20v6c4 3 10 3 14 0v-6m4-3v8"/>'],
    flow: ['workflow', 'ochre', '<path d="m20 10 10 5-10 5-10-5z" fill="currentColor" stroke="none"/><path d="m10 21 10 5 10-5m-20 6 10 5 10-5"/>'],
    agreement: ['handshake', 'ochre', '<path d="m10 18 5-5 6 3-4 4 3 3 4-3 6 5-4 4h-8l-8-6zm11-2 4-3 6 5-2 5"/>'],
    continuity: ['infinity', 'orchid', '<path d="M20 20c-3.5-5-5.5-6-8-4.5a5 5 0 0 0 0 9c2.5 1.5 4.5.5 8-4.5s5.5-6 8-4.5a5 5 0 0 1 0 9c-2.5 1.5-4.5.5-8-4.5z"/>'],
  };

  function tile(name, options = {}) {
    const key = typeof name === 'string' && Object.hasOwn(symbols, name) ? name : 'plugin';
    const [icon, tone, fallback] = symbols[key];
    const navigation = key === 'market' && options?.navigation === true;
    // Only app-owned glyph names and SVG literals are passed here, never item.icon.
    const svg = (icon && window.customIconSvg?.(icon)) ||
      `<svg${navigation ? ' class="rail-glyph"' : ''} viewBox="6 6 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${fallback}</svg>`;
    return `<span class="extension-art${navigation ? ' extension-art--navigation' : ''}" data-art="${key}" data-art-tone="${tone}" aria-hidden="true">${svg}</span>`;
  }

  // Resolve only local, curated assets. Imported manifests cannot supply an image URL.
  const pluginMarks = new Map([
    'aelunae-appearance', 'aelunae-computer-use', 'aelunae-computer-use-linux',
    'aelunae-computer-use-macos', 'aelunae-context7', 'aelunae-git-tools',
    'aelunae-json-tools', 'aelunae-package-tools',
    'aelunae-project-tools', 'aelunae-runtime-checks',
    'aelunae-web-search', 'monthshare-draw', 'selenodesigner',
  ].map(name => ['plugins/aelunae/' + name, name]));
  pluginMarks.set('aelunae-appointments', 'aelunae-appointments');
  pluginMarks.set('aelunae-long-term', 'aelunae-long-term');
  const controlSuffix = { linux: '-linux', darwin: '-macos' }[window.aelunae?.platform] || '';
  pluginMarks.set('month-share', 'aelunae-computer-use' + controlSuffix);

  function pluginImage(name) {
    return name ? `<img src="src/assets/extensions/plugins/${name}.png" alt="" draggable="false">` : '';
  }

  function forItem(item, kind) {
    const image = pluginImage(kind === 'plugins' && pluginMarks.get(item?.id));
    if (image) return `<span class="extension-art extension-art--plugin" aria-hidden="true">${image}</span>`;
    const key = `${item.id || ''} ${item.icon || ''}`;
    if (/appointment|handshake/.test(key)) return tile('agreement');
    if (/long-term|lifetime|infinity/.test(key)) return tile('continuity');
    if (/month-share|computer|electron|window|monitor|runtime|debug/.test(key)) return tile('window');
    if (/data-analysis|spreadsheet|analytics|chart|excel/.test(key)) return tile('data');
    if (/teach|classroom|exam|school/.test(key)) return tile('teach');
    if (/web-|browser|globe|research|search|context7/.test(key)) return tile('research');
    if (/office|document|pdf|slide|report|presentation|word/.test(key)) return tile('document');
    if (/design|appearance|palette|motion/.test(key)) return tile('design');
    if (/code|coding|architecture|github|terminal|react/.test(key)) return tile('code');
    if (/plan|memory|automation|workflow/.test(key)) return tile('flow');
    return tile(kind === 'skills' ? 'skill' : 'plugin');
  }
  // Preserve category illustrations for Skills and other listings without a mark.
  const featuredCategoryArt = new Set(['build', 'design', 'research', 'workflow']);
  const featuredScenes = new Map([
    ['selenodesigner', 'feature-selenodesigner'],
    ['aelunae-appointments', 'feature-appointments'],
    ['aelunae-web-search', 'feature-web-search'],
  ]);
  function categoryArtwork(value, item, kind) {
    const category = featuredCategoryArt.has(value) ? value : 'build';
    const name = kind === 'plugins' && pluginMarks.get(item?.id);
    if (name) {
      const scene = featuredScenes.get(name);
      return `<span class="market-scene${scene ? '' : ' market-scene--category'}" aria-hidden="true"><img src="src/assets/extensions/${scene || 'market-' + category}.svg" alt="" draggable="false"></span>
        <span class="market-art market-art--plugin" aria-hidden="true">${pluginImage(name)}</span>`;
    }
    return '<span class="market-art" aria-hidden="true"><img src="src/assets/extensions/market-' + category + '.svg" alt="" draggable="false"></span>';
  }

  window.extensionArt = { tile, forItem, categoryArtwork };
})();
