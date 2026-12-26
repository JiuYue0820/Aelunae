function cropCharacterAvatar(file, container = $('#app')) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return Promise.reject(new Error('请选择 PNG、JPEG 或 WebP 图片'));
  if (file.size > 10 * 1024 * 1024) return Promise.reject(new Error('图片不能超过 10 MB'));
  return new Promise((resolve, reject) => {
    const dialog = document.createElement('dialog'); dialog.className = 'avatar-crop-dialog';
    dialog.setAttribute('aria-labelledby', 'avatarCropTitle');
    dialog.innerHTML = `<header><h3 id="avatarCropTitle">裁剪头像</h3><button type="button" class="icon-btn" data-crop-cancel title="取消" aria-label="取消">${icon('x')}</button></header><div class="avatar-crop-stage"><img alt="头像" draggable="false"></div><div class="avatar-crop-tools"><button type="button" class="icon-btn" id="avatarRotate" title="旋转" aria-label="旋转" disabled>${icon('rotate-ccw')}</button><button type="button" class="icon-btn" id="avatarReset" title="重置" aria-label="重置" disabled>${icon('rotate-ccw-square')}</button><label><span>缩放</span><input id="avatarZoom" type="range" min="1" max="3" step="0.01" value="1" disabled></label></div><footer><button type="button" class="command" data-crop-cancel>取消</button><button type="button" class="command" id="avatarCropApply" disabled>${icon('check')}使用头像</button></footer>`;
    container.append(dialog); icons(); dialog.showModal();
    const img = dialog.querySelector('img'), zoom = dialog.querySelector('#avatarZoom'), apply = dialog.querySelector('#avatarCropApply');
    const url = URL.createObjectURL(file); let cropper, ratio = 1, done = false;
    const finish = (value, error) => {
      if (done) return; done = true;
      cropper?.destroy(); URL.revokeObjectURL(url); dialog.close(); dialog.remove();
      error ? reject(error) : resolve(value);
    };
    dialog.oncancel = event => { event.preventDefault(); finish(null); };
    dialog.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopPropagation(); });
    dialog.querySelectorAll('[data-crop-cancel]').forEach(button => button.onclick = () => finish(null));
    img.onerror = () => finish(null, new Error('无法读取图片'));
    img.onload = () => {
      if (done || cropper) return;
      if (img.naturalWidth * img.naturalHeight > 32 * 1024 * 1024) return finish(null, new Error('图片尺寸过大'));
      cropper = new Cropper(img, {
        aspectRatio: 1, viewMode: 1, dragMode: 'move', autoCropArea: .9, background: false,
        toggleDragModeOnDblclick: false, zoomOnWheel: false, zoomOnTouch: false,
        ready() {
          if (done) return;
          const data = cropper.getCanvasData(); ratio = data.width / data.naturalWidth;
          dialog.querySelectorAll('button,input').forEach(control => control.disabled = false);
        },
      });
    };
    img.src = url;
    zoom.oninput = () => cropper?.zoomTo(ratio * Number(zoom.value));
    dialog.querySelector('#avatarRotate').onclick = () => cropper?.rotate(-90);
    dialog.querySelector('#avatarReset').onclick = () => { cropper?.reset(); zoom.value = '1'; };
    apply.onclick = () => {
      try {
        const canvas = cropper.getCroppedCanvas({ width: 384, height: 384, imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
        const data = canvas.toDataURL('image/webp', .9);
        if (data.length >= 700000) throw new Error('头像文件过大');
        finish(data);
      } catch (error) { finish(null, error); }
    };
  });
}
