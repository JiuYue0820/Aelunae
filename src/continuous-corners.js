// Keep live browser paints: SVG colour snapshots froze intermediate hover states
// and hid borders. Chromium without corner-shape falls back to border-radius.
const native = CSS.supports('corner-shape', 'superellipse(1.25)');
function refresh() {
  for (const element of document.querySelectorAll('[data-continuous-corner]')) {
    element.removeAttribute('data-continuous-corner');
    element.style.removeProperty('--continuous-image');
  }
}
refresh();
window.continuousCorners = { native, refresh };
