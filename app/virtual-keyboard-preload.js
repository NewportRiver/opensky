// Virtual Keyboard Preload - secure IPC bridge

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('keyboardAPI', {
  pressKey: (keyValue) => {
    ipcRenderer.send('virtual-key-press', keyValue);
  },
  hide: () => {
    ipcRenderer.send('hide-virtual-keyboard');
  },
  getStatus: () => {
    return new Promise((resolve) => {
      ipcRenderer.once('keyboard-status-response', (event, status) => resolve(status));
      ipcRenderer.send('get-keyboard-status');
    });
  },
});

console.log('[VirtualKeyboardPreload] Initialized');