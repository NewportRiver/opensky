// Preload script for screen viewer overlay window
// Provides secure IPC bridge between renderer and main process

const { contextBridge, ipcRenderer } = require('electron');

// Expose safe APIs to the renderer process
contextBridge.exposeInMainWorld('screenViewerAPI', {
  // Listen for screen frame updates
  onFrame: (callback) => {
    ipcRenderer.on('screen-frame', (event, data) => callback(data));
  },
  
  // Send hide request to main process
  hideViewer: () => {
    ipcRenderer.send('hide-screen-viewer');
  },
  
  // Get current viewer state
  getState: () => {
    return new Promise((resolve) => {
      ipcRenderer.once('viewer-state-response', (event, state) => resolve(state));
      ipcRenderer.send('get-viewer-state');
    });
  },
});

console.log('[ScreenViewerPreload] Initialized');