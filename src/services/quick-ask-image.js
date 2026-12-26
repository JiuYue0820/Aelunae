const fs = require('node:fs/promises');
const { extname } = require('node:path');
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_BASE64 = Math.ceil(MAX_BYTES / 3) * 4;
const formats = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp', '.gif': 'gif', '.bmp': 'bmp', '.avif': 'avif', '.svg': 'svg+xml' };
const allowed = new Set(Object.values(formats).map(type => 'image/' + type));
const imageMime = file => Object.hasOwn(formats, extname(file).toLowerCase()) ? 'image/' + formats[extname(file).toLowerCase()] : undefined;

function makeImageSource(mime, base64) {
  if (!allowed.has(mime) || typeof base64 !== 'string' || !base64 || base64.length > MAX_BASE64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return undefined;
  return `data:${mime};base64,${base64}`;
}
function validImageSource(value) {
  if (typeof value !== 'string' || value.length > MAX_BASE64 + 64) return false;
  const match = /^data:(image\/[a-z+]+);base64,([\s\S]+)$/i.exec(value);
  return Boolean(match && makeImageSource(match[1].toLowerCase(), match[2]));
}

async function readImageFile(file, signal) {
  signal.throwIfAborted();
  const mime = imageMime(file), initial = await fs.lstat(file);
  if (!mime || !initial.isFile() || initial.size < 1 || initial.size > MAX_BYTES) return undefined;
  signal.throwIfAborted();
  const handle = await fs.open(file, 'r');
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size !== initial.size || stat.ino !== initial.ino) return undefined;
    const bytes = Buffer.alloc(stat.size);
    const { bytesRead } = await handle.read(bytes);
    signal.throwIfAborted();
    const after = await handle.stat();
    if (bytesRead !== stat.size || after.size !== stat.size || after.mtimeMs !== stat.mtimeMs) return undefined;
    return makeImageSource(mime, bytes.toString('base64'));
  } finally { await handle.close(); }
}

// Run only in the isolated Quick Ask page. Chromium decodes the image (also
// WebP/GIF/etc.); convert the first frame to an image supported by providers.
async function rasterize(source, original) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const w = image.naturalWidth, h = image.naturalHeight;
  if (!w || !h || w * h > 48_000_000) return null;
  const scale = original ? 1 : Math.min(1, 2048 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const png = canvas.toDataURL('image/png');
  if (original || png.length <= 2 * 1024 * 1024) return png;
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', .9);
}

// Electron commands can stay pending when a renderer is closing or hung.
function abortable(operation, signal) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    Promise.resolve().then(operation).then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}
async function prepareImage(contents, source, signal, { original = false } = {}) {
  if (!validImageSource(source)) return undefined;
  const result = await abortable(() => contents.executeJavaScriptInIsolatedWorld(998, [{ code: `(${rasterize})(${JSON.stringify(source)}, ${original})` }]), signal);
  return validImageSource(result) ? result : undefined;
}

async function readAppImage(contents, { imageToken }, signal) {
  if (typeof imageToken !== 'string' || !/^[0-9a-f-]{36}$/i.test(imageToken) || contents.isDestroyed()) return undefined;
  const result = await abortable(() => contents.executeJavaScript(`window.contextResources?.readImage(${JSON.stringify(imageToken)})`), signal);
  return validImageSource(result) ? result : undefined;
}

async function readDisplayedImage(contents, params, signal) {
  if (validImageSource(params.srcURL)) return params.srcURL;
  // Never refetch a site or forward a signed URL to a model. Use Chromium's
  // already loaded resource. Do not attach over the browser tool/DevTools.
  if (!/^https?:\/\//i.test(params.srcURL) || contents.isDestroyed() || contents.debugger.isAttached() || contents.isDevToolsOpened()) return undefined;
  const frame = params.frame, client = contents.debugger;
  if (!frame || frame.detached || frame.url !== params.frameURL || contents.getURL() !== params.pageURL) return undefined;
  client.attach('1.3');
  let attached = true;
  const onDetach = () => { attached = false; };
  client.on('detach', onDetach);
  try {
    const { frameTree } = await abortable(() => client.sendCommand('Page.getResourceTree'), signal);
    const find = node => {
      if (node?.frame.url === params.frameURL) {
        const resource = node.resources?.find(item => item.url === params.srcURL && item.type === 'Image' && allowed.has(item.mimeType));
        if (resource && (!resource.contentSize || resource.contentSize <= MAX_BYTES)) return { frameId: node.frame.id, mime: resource.mimeType };
      }
      return node?.childFrames?.map(find).find(Boolean);
    };
    const match = find(frameTree);
    if (!match || frame.detached || frame.url !== params.frameURL || contents.getURL() !== params.pageURL) return undefined;
    const { content, base64Encoded } = await abortable(() => client.sendCommand('Page.getResourceContent', { frameId: match.frameId, url: params.srcURL }), signal);
    if (frame.detached || frame.url !== params.frameURL || contents.getURL() !== params.pageURL || typeof content !== 'string' || content.length > MAX_BASE64) return undefined;
    return makeImageSource(match.mime, base64Encoded ? content : Buffer.from(content).toString('base64'));
  } finally {
    client.removeListener('detach', onDetach);
    if (attached && !contents.isDestroyed() && client.isAttached()) client.detach();
  }
}

module.exports = { imageMime, validImageSource, readImageFile, prepareImage, readAppImage, readDisplayedImage, abortable };
