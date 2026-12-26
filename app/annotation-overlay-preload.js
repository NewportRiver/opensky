// Preload script for annotation overlay window
// Provides secure IPC bridge between renderer and main process

const { contextBridge, ipcRenderer } = require('electron');

// Expose safe APIs to the renderer process
contextBridge.exposeInMainWorld('annotationAPI', {
  // Save annotations to main process
  save: (data) => {
    ipcRenderer.send('save-annotations', data);
  },
  
  // Hide overlay request
  hideOverlay: () => {
    ipcRenderer.send('hide-annotation-overlay');
  },
  
  // Get current state from main process
  getState: () => {
    return new Promise((resolve) => {
      ipcRenderer.once('overlay-state-response', (event, state) => resolve(state));
      ipcRenderer.send('get-overlay-state');
    });
  },
});

console.log('[AnnotationOverlayPreload] Initialized');