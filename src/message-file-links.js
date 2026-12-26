'use strict';
(function (root) {
  const extensions = new Set('js cjs mjs jsx ts tsx vue svelte css scss sass less html htm json jsonc yaml yml toml ini cfg conf xml md mdx markdown txt log csv tsv sql py pyw rb php go rs java kt kts swift c h cc cpp hpp cs fs sh bash zsh fish ps1 psm1 bat cmd r lua dart ex exs erl hrl clj cljs scala sol ipynb lock pdf doc docx xls xlsx xlsm ppt pptx odt ods rtf tex bib png jpg jpeg gif svg webp avif bmp ico mp3 wav m4a ogg flac aac opus mp4 webm mov m4v zip tar gz tgz 7z'.split(' '));
  const special = /^(?:Dockerfile|Containerfile|Makefile|GNUmakefile|CMakeLists\.txt|README|LICENSE|LICENCE|NOTICE|CHANGELOG|\.env(?:\.[\w-]+)?|\.gitignore|\.gitattributes|\.editorconfig|\.npmrc|\.nvmrc|\.dockerignore)$/i;
  function isFileReference(value) {
    if (typeof value !== 'string' || value.length > 4096 || /[\x00-\x1f<>]/.test(value)) return false;
    let reference = value.trim();
    if (!reference || reference.startsWith('#')) return false;
    if (/^[a-z][a-z\d+.-]*:/i.test(reference) && !/^[a-z]:[\\/]/i.test(reference) && !/^file:\/\//i.test(reference)) return false;
    try { reference = decodeURIComponent(reference); } catch { return false; }
    if (/^[a-z][a-z\d+.-]*:/i.test(reference) && !/^[a-z]:[\\/]/i.test(reference) && !/^file:\/\//i.test(reference)) return false;
    reference = reference.replace(/(?::\d+(?::\d+)?|#L\d+(?:C\d+)?(?:-L\d+)?)$/i, '');
    const name = reference.split(/[\\/]/).pop();
    return Boolean(name && !/[?*]/.test(reference) && (special.test(name) || extensions.has(name.split('.').pop().toLowerCase()) && name.includes('.') && !name.startsWith('.')));
  }
  function install(md) {
    const escape = md.utils.escapeHtml, validate = md.validateLink;
    md.validateLink = value => isFileReference(value) || validate(value);
    const inlineCode = md.renderer.rules.code_inline;
    md.renderer.rules.code_inline = (tokens, index, options, env, self) => {
      const value = tokens[index].content;
      let depth = 0;
      for (let i = 0; i < index; i++) { if (tokens[i].type === 'link_open') depth++; else if (tokens[i].type === 'link_close') depth--; }
      const content = inlineCode(tokens, index, options, env, self);
      if (env.fileReferences === false || depth || !isFileReference(value) || /\s/.test(value) && !/^(?:file:\/\/|[a-z]:[\\/]|\/)/i.test(value)) return content;
      return '<a class="message-file-link" href="#file-reference" data-file-reference="' + escape(value) + '" translate="no">' + content + '</a>';
    };
    const linkOpen = md.renderer.rules.link_open || ((tokens, index, options, env, self) => self.renderToken(tokens, index, options));
    md.renderer.rules.link_open = (tokens, index, options, env, self) => {
      const token = tokens[index], href = token.attrGet('href');
      if (isFileReference(href)) {
        if (env.fileReferences === false) token.attrSet('href', '#');
        else { token.attrSet('data-file-reference', href); token.attrJoin('class', 'message-file-link'); token.attrSet('href', '#file-reference'); token.attrSet('translate', 'no'); }
      }
      return linkOpen(tokens, index, options, env, self);
    };
    md.core.ruler.after('linkify', 'message_file_references', state => {
      if (state.env.fileReferences === false) return;
      const pattern = /(?:[A-Za-z]:[\\/]|[\\/])?(?:\.{1,2}[\\/])?[\p{L}\p{N}_@.-]+(?:[\\/][\p{L}\p{N}_@.-]+)*(?::\d+(?::\d+)?)?(?:#L\d+(?:C\d+)?(?:-L\d+)?)?/gu;
      for (const block of state.tokens) {
        if (block.type !== 'inline' || !block.children) continue;
        const children = []; let depth = 0;
        for (const token of block.children) {
          if (token.type === 'link_open') depth++;
          if (token.type !== 'text' || depth) children.push(token);
          else {
            let offset = 0;
            for (const match of token.content.matchAll(pattern)) {
              const value = match[0].replace(/\.+$/, '');
              if (!isFileReference(value) || !value.includes('.') && !value.includes('/') && !value.includes('\\') && value !== value.toUpperCase() && !/^(?:Dockerfile|Containerfile|Makefile|GNUmakefile)$/.test(value)) continue;
              if (match.index > offset) { const text = new state.Token('text', '', 0); text.content = token.content.slice(offset, match.index); children.push(text); }
              const open = new state.Token('link_open', 'a', 1); open.attrs = [['href', value]];
              const text = new state.Token('text', '', 0); text.content = value;
              children.push(open, text, new state.Token('link_close', 'a', -1)); offset = match.index + value.length;
            }
            if (!offset) children.push(token);
            else if (offset < token.content.length) { const text = new state.Token('text', '', 0); text.content = token.content.slice(offset); children.push(text); }
          }
          if (token.type === 'link_close') depth--;
        }
        block.children = children;
      }
    });
  }
  const api = { isFileReference, install };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.messageFileLinks = api;
})(typeof window === 'object' ? window : globalThis);
