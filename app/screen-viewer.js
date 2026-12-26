// Screen Viewer Overlay for Skydive-like functionality
// Displays real-time screen capture frames to the user

const { BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

class ScreenViewer {
  constructor() {
    this.window = null;
    this.isShowing = false;
    this.frameInterval = null;
  }

  /**
   * Create and show the screen viewer overlay window
   */
  async show() {
    if (this.isShowing) return;

    // Create a borderless, always-on-top overlay window
    this.window = new BrowserWindow({
      width: 800,
      height: 600,
      minWidth: 400,
      minHeight: 300,
      frame: false,
      transparent: true,
      resizable: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'screen-viewer-preload.js'),
      },
    });

    // Load the viewer HTML
    this.window.loadFile(path.join(__dirname, 'screen-viewer.html'));

    // Start capturing frames at 10 FPS
    await this.startCapture();

    this.isShowing = true;
    console.log('[ScreenViewer] Overlay window shown');
  }

  /**
   * Hide the screen viewer overlay
   */
  hide() {
    if (!this.isShowing || !this.window) return;

    this.stopCapture();
    this.window.close();
    this.window = null;
    this.isShowing = false;

    console.log('[ScreenViewer] Overlay window hidden');
  }

  /**
   * Start capturing screen frames and sending to renderer
   */
  async startCapture() {
    const { ScreenCapture } = require('./screen-capture');
    
    // Create a new capture instance for the viewer
    this.capture = new ScreenCapture(process.env.APPDATA || process.env.HOME);
    
    // Capture first frame immediately
    const initialFrame = await this.capture.captureFrame();
    this.sendFrameToRenderer(initialFrame);

    // Set up interval for continuous capture (10 FPS = 100ms)
    this.frameInterval = setInterval(async () => {
      try {
        const frame = await this.capture.captureFrame();
        this.sendFrameToRenderer(frame);
      } catch (error) {
        console.error('[ScreenViewer] Frame capture error:', error);
      }
    }, 100);

    console.log('[ScreenViewer] Started continuous frame capture');
  }

  /**
   * Stop capturing frames
   */
  stopCapture() {
    if (this.frameInterval) {
      clearInterval(this.frameInterval);
      this.frameInterval = null;
    }

    if (this.capture) {
      this.capture.stop();
      this.capture = null;
    }

    console.log('[ScreenViewer] Stopped frame capture');
  }

  /**
   * Send a captured frame to the renderer process
   */
  sendFrameToRenderer(frameData) {
    if (!this.window || this.window.isDestroyed()) return;

    // Send the base64 image data to the renderer
    this.window.webContents.send('screen-frame', frameData);
  }

  /**
   * Check if viewer is currently showing
   */
  get isVisible() {
    return this.isShowing && this.window && !this.window.isDestroyed();
  }
}

// Singleton instance
let screenViewer = null;

/**
 * Get or create the screen viewer instance
 */
function getScreenViewer() {
  if (!screenViewer) {
    screenViewer = new ScreenViewer();
  }
  return screenViewer;
}

module.exports = { getScreenViewer };