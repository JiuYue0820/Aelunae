import { EditorView, basicSetup } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { python } from '@codemirror/lang-python';
import { markdown } from '@codemirror/lang-markdown';
import { StreamLanguage, syntaxHighlighting, HighlightStyle } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { yaml } from '@codemirror/legacy-modes/mode/yaml';

function language(path) {
  const ext = path.split('.').pop().toLowerCase();
  if (['js','mjs','cjs','jsx','ts','tsx'].includes(ext)) return javascript({ jsx: /x$/.test(ext), typescript: /^t/.test(ext) });
  return ({ html, htm: html, css, json, py: python, md: markdown, markdown, sh: () => StreamLanguage.define(shell), yaml: () => StreamLanguage.define(yaml), yml: () => StreamLanguage.define(yaml) }[ext] || (() => []))();
}
const theme = EditorView.theme({
  '&': { height: '100%', fontSize: '12px', backgroundColor: 'transparent', color: 'var(--text)' },
  '.cm-scroller': { fontFamily: 'Consolas, "Cascadia Code", monospace', lineHeight: '1.7' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--text)' },
  '.cm-gutters': { color: 'var(--muted)', backgroundColor: 'transparent', border: 'none', fontSize: '11px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--control-hover)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--accent-soft)' },
  '.cm-cursor': { borderLeftColor: 'var(--text)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-panels, .cm-tooltip': { backgroundColor: 'var(--raised)', color: 'var(--text)', border: 'none', boxShadow: 'var(--menu-shadow)' },
  '.cm-searchMatch': { backgroundColor: 'var(--control-hover)', outline: '1px solid var(--muted)' }
});
const highlighting = syntaxHighlighting(HighlightStyle.define([
  { tag: [tags.keyword, tags.operator, tags.tagName], color: 'var(--syntax-keyword)' },
  { tag: tags.string, color: 'var(--syntax-string)' },
  { tag: [tags.number, tags.bool], color: 'var(--syntax-number)' },
  { tag: [tags.attributeName, tags.typeName, tags.function(tags.variableName)], color: 'var(--syntax-function)' },
  { tag: tags.comment, color: 'var(--muted)', fontStyle: 'italic' },
  { tag: [tags.variableName, tags.propertyName], color: 'var(--text)' }
]));
window.createWorkspaceEditor = ({ parent, path, text, readOnly, onChange, onSave }) => {
  const access = new Compartment();
  const accessRules = value => [EditorState.readOnly.of(Boolean(value)), EditorView.editable.of(!value)];
  const view = new EditorView({ parent, state: EditorState.create({ doc: text, extensions: [
    basicSetup, language(path), theme, highlighting, EditorView.lineWrapping,
    access.of(accessRules(readOnly)),
    keymap.of([{ key: 'Mod-s', run: () => { onSave(); return true; } }]),
    EditorView.updateListener.of(update => { if (update.docChanged && !update.startState.readOnly && !update.state.readOnly) onChange(update.state.doc.toString()); })
  ] }) });
  return { view, destroy: () => view.destroy(), focus: () => view.focus(), setReadOnly: value => view.dispatch({ effects: access.reconfigure(accessRules(value)) }) };
};
