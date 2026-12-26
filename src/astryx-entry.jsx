import React from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal, flushSync } from 'react-dom';
import { Theme, defineTheme } from '@astryxdesign/core/theme';
import { Button } from '@astryxdesign/core/Button';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Kbd } from '@astryxdesign/core/Kbd';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Selector } from '@astryxdesign/core/Selector';
import '@astryxdesign/core/astryx.css';

// Real Astryx components, mounted as small islands in the existing renderer.
// One React root owns the theme and portals: streaming DOM stays independent.
const theme = defineTheme({
  name: 'aelunae',
  tokens: {
    '--color-accent': ['#1b1b1b', '#f1f1f1'],
    '--color-on-accent': ['#ffffff', '#111111'],
    '--color-accent-muted': ['#0000000d', '#ffffff14'],
    '--color-background-body': ['#fafafa', '#181818'],
    '--color-background-surface': ['#ffffff', '#202020'],
    '--color-background-card': ['#ffffff', '#202020'],
    '--color-background-popover': ['#ffffff', '#262626'],
    '--color-text-primary': ['#202020', '#ececec'],
    '--color-text-secondary': ['#6b6b6b', '#999999'],
    '--color-border': ['#00000014', '#ffffff14'],
    '--color-border-emphasized': ['#d4d4d4', '#ffffff33'],
    '--color-overlay-hover': ['#0000000d', '#ffffff0a'],
    '--color-overlay-pressed': ['#0000001a', '#ffffff12'],
    '--color-background-muted': ['#00000006', '#ffffff06'],
    '--font-family-body': 'var(--font-ui)',
    '--font-family-heading': 'var(--font-display)',
    '--font-family-code': 'var(--font-code)',
    '--radius-element': '10px',
    '--radius-container': '12px',
  },
});
const glyphs = {
  folder: <><path d="M3 7V5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M3 9h18"/></>,
  code: <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 22"/></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/></>,
  monitor: <><rect x="3" y="3" width="18" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/></>,
  'radio-tower': <><circle cx="12" cy="13.5" r="1.9"/><path d="M8.4 9.9a5.1 5.1 0 0 1 7.2 0"/><path d="M5.6 7.2a9 9 0 0 1 12.8 0"/><path d="M12 15.4V20"/><path d="M8.4 20h7.2"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  pencil: <><path d="m13.5 6.5 4 4M4 20l4.6-1 11-11a2.8 2.8 0 0 0-4-4l-11 11Z"/></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  'arrow-up': <path d="M12 19V5m-6 6 6-6 6 6"/>,
  'arrow-left': <path d="M19 12H5m6-6-6 6 6 6"/>,
  'chevron-down': <path d="m6 9 6 6 6-6"/>,
  'image-plus': <><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6m2 3h6m-3-3v6M4 16l4-4 5 5 2-2 5 5"/><circle cx="9" cy="8" r=".8"/></>,
  x: <path d="m6 6 12 12M18 6 6 18"/>,
  arrow: <path d="M7 17 17 7M7 7h10v10"/>,
};
function Glyph({ name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{glyphs[name] || glyphs.file}</svg>;
}
function HomeActions({ items = [], hint = '', enterLabel = '', newlineLabel = '' }) {
  return <div className="home-actions-body">
    <div className="home-shortcuts">{items.map(item =>
      <Button key={item.id} className="home-shortcut" label={item.label} variant="secondary" size="lg" icon={<Glyph name={item.icon}/>} onClick={item.onClick}>
        <span className="home-shortcut-copy"><strong>{item.label}</strong><small>{item.description}</small></span><Glyph name="arrow"/>
      </Button>
    )}</div>
    <p className="home-composer-hint"><span>{hint}</span><span className="home-shortcut-keys"><Kbd keys="enter"/><span>{enterLabel}</span><Kbd keys="shift+enter"/><span>{newlineLabel}</span></span></p>
  </div>;
}
function CharacterAction({ iconName, endIconName, endContent, ...props }) {
  return <Button {...props} icon={iconName ? <Glyph name={iconName}/> : undefined} endContent={endIconName ? <Glyph name={endIconName}/> : endContent}/>;
}
const formatPhotoCount = (value, max) => `${value} / ${max}`;
function CharacterTaskPhotoMeter({ photoCount, maxPhotos }) {
  return <ProgressBar label="照片" value={photoCount} max={maxPhotos} hasValueLabel formatValueLabel={formatPhotoCount}/>;
}
function CharacterCard({ id, name, image, selected, chooseLabel, editLabel, deleteLabel, onChoose, onEdit, onDelete }) {
  return <Card className="textbox-character-surface" padding={0}>
    <button type="button" className="textbox-character-choice" data-character-id={id} aria-label={chooseLabel} aria-pressed={selected} onClick={onChoose}>
      <img className="textbox-character-thumbnail" src={image} alt="" draggable={false}/>
      {selected && <span className="textbox-character-selection" aria-hidden="true"><Glyph name="check"/></span>}
    </button>
    <div className="textbox-character-footer">
      <strong title={name} translate="no">{name}</strong>
      <CharacterAction label={editLabel} variant="tertiary" size="sm" iconName="pencil" isIconOnly onClick={onEdit}/>
      <CharacterAction className="textbox-character-delete" label={deleteLabel} variant="tertiary" size="sm" iconName="trash" isIconOnly onClick={onDelete}/>
    </div>
  </Card>;
}
const components = { Button, Badge, Card, Kbd, StatusDot, Selector, HomeActions, CharacterAction, CharacterTaskPhotoMeter, CharacterCard };
const mounts = new Map();
let root, sequence = 0, mode = '', scheduled = false;
function render() {
  if (!root) {
    const element = document.createElement('div'); element.id = 'astryxRoot'; element.hidden = true;
    document.body.append(element); root = createRoot(element);
  }
  mode = document.getElementById('app')?.classList.contains('light') ? 'light' : 'dark';
  const portals = [];
  for (const [host, entry] of mounts) {
    if (!host.isConnected) { if (entry.connected) mounts.delete(host); continue; }
    entry.connected = true;
    const Component = components[entry.name];
    portals.push(createPortal(<Component {...entry.props}/>, host, entry.key));
  }
  flushSync(() => root.render(<Theme theme={theme} mode={mode}>{portals}</Theme>));
}
function mount(host, name, props = {}) {
  if (!host || !components[name]) return host;
  host.classList.add('astryx-surface');
  host.dataset.astryxComponent = name;
  mounts.set(host, { name, props, key: mounts.get(host)?.key || 'astryx-' + ++sequence, connected: host.isConnected });
  // Helpers construct controls before appending them. Defer their first render
  // until connected; never discard a detached, newly-created control.
  if (host.isConnected) render();
  else queueMicrotask(() => { if (host.isConnected && mounts.has(host)) render(); });
  return host;
}
window.astryxUI = {
  version: '0.7.16', mount,
  unmount(host) { if (mounts.delete(host)) render(); },
  button(props) { const host = document.createElement('span'); host.className = 'astryx-control'; return mount(host, 'Button', props); },
  refresh: render,
};
// Observe only changes that matter: mode switches or the removal of mounted
// islands. Token streaming never schedules a React update.
const observer = new MutationObserver(records => {
  const nextMode = document.getElementById('app')?.classList.contains('light') ? 'light' : 'dark';
  if (nextMode === mode && !records.some(record => record.removedNodes.length && [...mounts.keys()].some(host => !host.isConnected))) return;
  if (scheduled) return; scheduled = true;
  queueMicrotask(() => { scheduled = false; render(); });
});
observer.observe(document.getElementById('app'), { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
