'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('quickAsk', {
  initial: () => ipcRenderer.invoke('quick-ask-initial'),
  submit: (id, prompt, includeContext) => ipcRenderer.invoke('quick-ask-submit', id, prompt, includeContext),
  layout: height => ipcRenderer.send('quick-ask-layout', height),
  cancel: () => ipcRenderer.invoke('quick-ask-cancel'),
  close: () => ipcRenderer.invoke('quick-ask-close'),
  copy: value => ipcRenderer.invoke('quick-ask-copy', value),
  onAppearance: callback => { ipcRenderer.on('quick-ask-appearance', (_event, appearance) => callback(appearance)); },
  onToken: callback => { ipcRenderer.on('quick-ask-token', (_event, id, chunk) => callback(id, chunk)); },
});
