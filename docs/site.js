'use strict';

const header = document.querySelector('header');
const menuToggle = document.querySelector('#toggle-menu');
const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const hero = document.querySelector('.hero');
const slides = [...hero.querySelectorAll('.slide')];
const chapters = [...hero.querySelectorAll('.chapter')];
const motion = hero.querySelector('.motion');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const preview = document.querySelector('.preview');
const image = preview.querySelector('img');
const choices = [...document.querySelectorAll('.choices button')];
const dialog = document.querySelector('dialog');
const largeImage = dialog.querySelector('img');
const language = document.querySelector('#language');
const options = document.querySelector('#options');
const description = document.querySelector('meta[name="description"]');
const titles = [document.title, 'Aelunae · A general-purpose desktop AI agent | Download'];
const descriptions = [description.content, 'Research, analyze data, code, design and work in your apps with Aelunae. Split projects across multiple agents on Windows, macOS and Linux.'];
const canvas = hero.querySelector('canvas');
let water;
let paused = reducedMotion.matches;
let currentFeature = choices[0];

// The browser may mask the CPU. Show the architecture alongside the Mac download.
if (/^Mac/.test(navigator.platform) && navigator.maxTouchPoints < 2) {
  const primary = hero.querySelector('.primary');
  const label = primary.querySelector('span');
  primary.href = document.querySelector('#macos .button').href;
  primary.querySelector('use').setAttribute('href', '#apple');
  label.textContent = '下载 Mac 测试版';
  label.dataset.en = 'Download for Mac';
  const notice = document.querySelector('#macos-notice');
  notice.hidden = false;
  primary.setAttribute('aria-describedby', notice.id);
}

// Keep the Chinese document readable without JS. Translate only text leaves
// so links, SVGs and focus survive runtime locale changes.
const texts = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
const labels = [...document.querySelectorAll('[data-label]')].map(el => [el, el.getAttribute('aria-label')]);
const preferenceKey = 'aelunae.site.language';
let preference = 'auto';
try {
  const stored = localStorage.getItem(preferenceKey);
  if (['zh','en'].includes(stored)) preference = stored;
} catch { /* The file preview can run with storage disabled. */ }
let english;

function updateMotionLabel() {
  motion.title = english ? (paused ? 'Play animation' : 'Pause animation') : (paused ? '播放动画' : '暂停动画');
  motion.setAttribute('aria-label', motion.title);
}

function updatePreview() {
  const id = currentFeature.dataset.screen;
  image.src = './assets/' + id + (english ? '-en' : '') + '.webp';
  image.alt = id === 'ultracode'
    ? (english ? 'Ultracode example · Three agents prepare study guides before a read-only review' : 'Ultracode 流程示意图 · 三位智能体分科制作讲义，再交给只读智能体复核')
    : 'Aelunae · ' + currentFeature.textContent;
  if (dialog.open) {
    largeImage.src = image.src;
    largeImage.alt = image.alt;
  }
}

function updateLocale() {
  const system = navigator.languages?.[0] || navigator.language || 'en';
  english = preference === 'auto' ? !/^zh(?:-|$)/i.test(system) : preference === 'en';
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.querySelector('#try').href = english ? './try/' : './try/zh/';
  document.title = titles[Number(english)];
  description.content = descriptions[Number(english)];
  for (const [el, zh] of texts) el.textContent = english ? el.dataset.en : zh;
  for (const [el, zh] of labels) el.setAttribute('aria-label', english ? el.dataset.label : zh);
  for (const option of options.children) option.setAttribute('aria-pressed', String(option.dataset.lang === preference));
  updateMotionLabel();
  updatePreview();
}

function toggleMenu(open) {
  header.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
function toggleLanguages(open) {
  options.hidden = !open;
  language.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
language.addEventListener('click', () => toggleLanguages(options.hidden));
options.addEventListener('click', event => {
  const option = event.target.closest('[data-lang]');
  if (!option) return;
  preference = option.dataset.lang;
  try { localStorage.setItem(preferenceKey, preference); } catch { /* session only */ }
  updateLocale();
  language.focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menuToggle.contains(event.target)) toggleMenu(false);
  if (!language.contains(event.target)) toggleLanguages(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.languages')) toggleLanguages(false);
  if (!event.target.closest('header')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!options.hidden) {
    toggleLanguages(false);
    language.focus();
  } else if (header.classList.contains('open')) {
    toggleMenu(false);
    menuToggle.focus();
  }
});
window.addEventListener('languagechange', () => {
  if (preference === 'auto') updateLocale();
});

function changeScene(index) {
  const next = (index + slides.length) % slides.length;
  hero.classList.add('switched');
  hero.dataset.scene = next;
  slides.forEach((slide, i) => {
    slide.hidden = i !== next;
    chapters[i].setAttribute('aria-pressed', String(i === next));
  });
}
chapters.forEach((button, i) => button.addEventListener('click', () => changeScene(i)));
hero.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') changeScene(Number(hero.dataset.scene) + 1);
  if (event.key === 'ArrowLeft') changeScene(Number(hero.dataset.scene) - 1);
});
let touch;
hero.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
hero.addEventListener('touchend', event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) changeScene(Number(hero.dataset.scene) + (dx < 0 ? 1 : -1));
  touch = null;
}, { passive: true });

let frame, x = 0, y = 0, targetX = 0, targetY = 0;
let currentSection = -1;
function updateCamera() {
  frame = null;
  const distance = window.scrollY;
  header.classList.toggle('solid', distance > 32);
  const atEnd = distance + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.offsetTop <= distance + window.innerHeight * .38);
  if (currentSection !== active) {
    navLinks[currentSection]?.removeAttribute('aria-current');
    navLinks[active]?.setAttribute('aria-current', 'location');
    currentSection = active;
  }
  if (paused || distance > hero.offsetHeight) return;
  x += (targetX - x) * .075;
  y += (targetY - y) * .075;
  hero.style.setProperty('--pan', x.toFixed(2) + 'px');
  hero.style.setProperty('--tilt', y.toFixed(2) + 'px');
  hero.style.setProperty('--scroll', Math.min(1, distance / hero.offsetHeight));
  if (Math.abs(targetX - x) + Math.abs(targetY - y) > .1) scheduleCamera();
}
function scheduleCamera() {
  if (!frame) frame = requestAnimationFrame(updateCamera);
}
function setPaused(value) {
  paused = value;
  if (!paused && water === undefined) {
    try { water = createWater(canvas); }
    catch { water = null; }
    canvas.hidden = !water;
  }
  document.documentElement.classList.toggle('paused', paused);
  water?.pause(paused);
  if (paused) {
    targetX = x;
    targetY = y;
  }
  updateMotionLabel();
  scheduleCamera();
}
motion.addEventListener('click', () => setPaused(!paused));
reducedMotion.addEventListener('change', () => setPaused(reducedMotion.matches));
hero.addEventListener('pointermove', event => {
  if (paused) return;
  water?.ripple(event);
  if (event.pointerType !== 'mouse') return;
  targetX = (event.clientX / hero.clientWidth - .5) * 18;
  targetY = (event.clientY / hero.clientHeight - .5) * 12;
  scheduleCamera();
});
hero.addEventListener('pointerleave', () => {
  targetX = targetY = 0;
  scheduleCamera();
});
window.addEventListener('scroll', scheduleCamera, { passive: true });
window.addEventListener('resize', scheduleCamera);

choices.forEach(button => {
  button.addEventListener('click', () => {
    if (currentFeature === button) return;
    currentFeature = button;
    choices.forEach(item => {
      item.setAttribute('aria-pressed', String(item === button));
      document.getElementById(item.dataset.screen).hidden = item !== button;
    });
    updatePreview();
    if (!paused) image.animate([
      { opacity: .1, transform: 'translateY(3%) scale(.98)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 540, easing: 'cubic-bezier(.2,.68,.22,1)' });
  });
});

preview.addEventListener('click', () => {
  largeImage.src = image.src;
  largeImage.alt = image.alt;
  dialog.showModal();
});
dialog.addEventListener('click', event => {
  if (event.target !== largeImage) dialog.close();
});
updateLocale();
setPaused(paused);
