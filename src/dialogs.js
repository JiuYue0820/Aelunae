// One modal queue keeps keyboard focus and destructive confirmations predictable.
window.appConfirm = (() => {
  let queue = Promise.resolve();
  return options => {
    const show = () => new Promise(resolve => {
      const config = typeof options === 'string' ? { message: options } : options;
      const dialog = document.createElement('dialog');
      dialog.className = 'app-confirm' + (config.danger === false ? ' is-plain' : ''); dialog.id = 'appConfirmDialog';
      dialog.setAttribute('aria-labelledby', 'appConfirmTitle');
      dialog.setAttribute('aria-describedby', 'appConfirmDescription');
      const accept = config.danger === false ? '' : icon(config.icon || 'triangle-alert');
      dialog.innerHTML = `<button class="icon-btn dialog-dismiss" aria-label="关闭">${icon('x')}</button><h3 id="appConfirmTitle">${escape(config.title || '确认此操作？')}</h3><p id="appConfirmDescription">${escape(config.message || '')}</p><div class="form-actions"><button class="command confirm-cancel" autofocus>${escape(config.cancel || '取消')}</button><button class="command confirm-accept ${config.danger === false ? '' : 'danger'}">${accept}<span>${escape(config.accept || '确认')}</span></button></div>`;
      const previous = document.activeElement;
      const finish = value => { dialog.close(); dialog.remove(); if (previous?.isConnected) previous.focus({ preventScroll: true }); resolve(value); };
      dialog.querySelector('.confirm-cancel').onclick = dialog.querySelector('.dialog-dismiss').onclick = () => finish(false);
      dialog.querySelector('.confirm-accept').onclick = () => finish(true);
      dialog.oncancel = event => { event.preventDefault(); finish(false); };
      document.querySelector('#app').append(dialog); icons(); dialog.showModal();
    });
    const result = queue.then(show); queue = result.catch(() => false); return result;
  };
})();
window.confirmAutomaticExecution = () => appConfirm({
  title: '开启全自动执行？', icon: 'triangle-alert', accept: '开启并继续',
  message: '开启后，AI 将直接执行命令、修改或删除文件，以及操作浏览器和电脑，不再逐次请求审批。此设置会保留，并应用于后续任务与子代理。请仅在信任当前任务时开启；你可以随时从审批菜单切回逐次审批。'
});
