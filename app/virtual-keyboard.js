// Virtual Keyboard Overlay for Skydive-like functionality
// Provides on-screen keyboard for users who need it

const { BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

class VirtualKeyboard {
  constructor() {
    this.window = null;
    this.isVisible = false;
    this.layout = 'qwerty'; // Can be extended to other layouts
  }

  /**
   * Show the virtual keyboard overlay
   */
  async show() {
    if (this.isVisible) return;

    try {
      console.log('[VirtualKeyboard] Showing keyboard overlay...');

      this.window = new BrowserWindow({
        width: 800,
        height: 400,
        frame: false,
        transparent: true,
        resizable: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
          preload: path.join(__dirname, 'virtual-keyboard-preload.js'),
        },
      });

      this.window.loadFile(path.join(__dirname, 'virtual-keyboard.html'));

      // Position at bottom of screen
      const { screen } = require('electron');
      const primaryDisplay = screen.getPrimaryDisplay();
      const { width, height } = primaryDisplay.workAreaSize;
      
      this.window.setPosition(
        Math.floor((width - 800) / 2),
        height - 450
      );

      this.isVisible = true;
      console.log('[VirtualKeyboard] Keyboard overlay shown');

    } catch (error) {
      console.error('[VirtualKeyboard] Failed to show keyboard:', error);
      throw error;
    }
  }

  /**
   * Hide the virtual keyboard overlay
   */
  hide() {
    if (!this.isVisible || !this.window) return;

    this.window.close();
    this.window = null;
    this.isVisible = false;

    console.log('[VirtualKeyboard] Keyboard overlay hidden');
  }

  /**
   * Toggle keyboard visibility
   */
  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * Check if keyboard is currently visible
   */
  getStatus() {
    return {
      isVisible: this.isVisible,
      layout: this.layout,
    };
  }
}

// Singleton instance
let virtualKeyboard = null;

/**
 * Get or create the virtual keyboard instance
 */
function getVirtualKeyboard() {
  if (!virtualKeyboard) {
    virtualKeyboard = new VirtualKeyboard();
  }
  return virtualKeyboard;
}

module.exports = { getVirtualKeyboard, VirtualKeyboard };