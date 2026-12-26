'use strict';
(() => {
  const md = window.markdownit({ html: false, linkify: true, breaks: true });
  const escapeText = md.utils.escapeHtml;
  const t = (source, ...values) => window.i18n?.translate(source, ...values) || (values.length ? values[0] + ' 行' : source);
  const validateLink = md.validateLink;
  md.validateLink = url => validateLink(url) && /^(https?:\/\/|mailto:|#)/i.test(url);
  window.messageFileLinks?.install(md);
  md.use(texmath, {
    engine: window.katex,
    delimiters: ['dollars', 'brackets'],
    katexOptions: { trust: false, throwOnError: false, strict: 'ignore', maxExpand: 500, maxSize: 20 }
  });
  // Only a standalone SVG paragraph can act like a graphic. Keep ordinary
  // HTML disabled, and never reinterpret a literal example inside a code block.
  md.core.ruler.after('block', 'assistant_svg', state => {
    if (!state.env.inlineArtifacts || !window.messageVisuals) return;
    for (let i = 1; i < state.tokens.length - 1; i++) {
      const token = state.tokens[i];
      if (token.type !== 'inline' || state.tokens[i - 1].type !== 'paragraph_open' ||
          state.tokens[i + 1].type !== 'paragraph_close' || !/^<svg[\s>][\s\S]*<\/svg>$/i.test(token.content)) continue;
      const fence = new state.Token('fence', 'code', 0);
      fence.info = 'svg';
      fence.content = token.content;
      state.tokens.splice(i - 1, 3, fence);
      i--;
    }
  });
  md.renderer.rules.fence = (tokens, index, _options, env) => {
    const token = tokens[index];
    const language = token.info.trim().split(/\s+/)[0] || 'text';
    const lines = String(token.content).replace(/\n$/, '').split('\n').length;
    const code = `<div class="markdown-code"><div class="markdown-code-header"><span class="markdown-code-lang" translate="no">${escapeText(language)}</span><span class="markdown-code-actions"><span class="markdown-code-lines" data-code-lines="${lines}">${escapeText(t('{0} 行', lines))}</span><button type="button" class="icon-btn" data-wrap-code title="${escapeText(t('自动换行'))}" aria-label="${escapeText(t('自动换行'))}" aria-pressed="false"><i data-lucide="wrap-text"></i></button><button type="button" class="icon-btn" data-copy-code title="${escapeText(t('复制代码'))}" aria-label="${escapeText(t('复制代码'))}"><i data-lucide="copy"></i></button></span></div><pre><code>${escapeText(token.content)}</code></pre></div>`;
    const kind = language.toLowerCase();
    if (!env.inlineArtifacts || !window.messageVisuals || token.content.length > 128 * 1024 ||
        !(kind === 'svg' && /<\/svg>\s*$/i.test(token.content) || kind === 'chart' && /}\s*$/.test(token.content))) return code;
    return `<div class="message-visual" data-visual="${kind}">${code}</div>`;
  };
  md.renderer.rules.table_open = () => `<div class="markdown-table" tabindex="0" role="region" aria-label="${escapeText(t('表格'))}"><table>`;
  md.renderer.rules.table_close = () => '</table></div>';
  // File links are inert references, resolved inside the session workspace only on click.
  // Remote images become plain links so rendering never sends data to a URL on its own.
  md.renderer.rules.image = (tokens, index, _options, options) => {
    const token = tokens[index], src = token.attrGet('src') || '';
    let inLink = false;
    for (let i = index - 1; i >= 0; i--) {
      if (tokens[i].type === 'link_close') break;
      if (tokens[i].type === 'link_open') { inLink = true; break; }
    }
    if (inLink) return escapeText(token.content || src);
    if (!/^https?:\/\//i.test(src)) {
      const label = token.content || src.split(/[\\/]/).at(-1) || '';
      const allow = !/^[/\\]{2}/.test(src) && window.messageFileLinks.isFileReference(src);
      if (options?.fileReferences === false || !allow) return escapeText(token.content);
      if (options?.inlineArtifacts && window.artifactMedia.type(src)) return window.messageArtifacts.markup(src, label, escapeText);
      return `<a class="message-file-link" href="#file-reference" data-file-reference="${escapeText(src)}" translate="no">${escapeText(label)}</a>`;
    }
    return `<a href="${escapeText(src)}" rel="noreferrer">${escapeText(token.content || src)}</a>`;
  };
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-wrap-code]');
    if (!toggle) return;
    const block = toggle.closest('.markdown-code');
    if (!block) return;
    const wrapped = block.dataset.wrapped === 'true';
    block.dataset.wrapped = String(!wrapped);
    toggle.setAttribute('aria-pressed', String(!wrapped));
    toggle.title = toggle.ariaLabel = t(wrapped ? '自动换行' : '取消换行');
  });
  window.messageMarkdown = {
    localizeControls(root = document) {
      for (const button of root.querySelectorAll('[data-copy-code],[data-wrap-code]')) {
        const source = button.hasAttribute('data-copy-code') ? '复制代码' : button.getAttribute('aria-pressed') === 'true' ? '取消换行' : '自动换行';
        button.title = button.ariaLabel = t(source);
      }
      for (const counter of root.querySelectorAll('[data-code-lines]')) counter.textContent = t('{0} 行', counter.dataset.codeLines);
      for (const table of root.querySelectorAll('.markdown-table')) table.setAttribute('aria-label', t('表格'));
    },
    render(source, options = {}) {
      try {
        // Sanitize the final HTML, including output from the math plugin.
        return DOMPurify.sanitize(md.render(String(source || ''), options), {
          ADD_TAGS: ['eq', 'eqn'],
          FORBID_TAGS: ['style', 'iframe', 'object', 'embed'],
          FORBID_ATTR: ['id', 'name']
        });
      } catch {
        return `<pre class="markdown-fallback">${escapeText(String(source || ''))}</pre>`;
      }
    }
  };
})();
