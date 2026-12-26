// Screen capture module for Skydive-like functionality
// Provides real-time screen viewing and capture capabilities

const { desktopCapturer } = require('electron');
const path = require('node:path');

class ScreenCapture {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.captureInterval = null;
    this.frameCount = 0;
    this.lastFrameTime = null;
    this.enabled = false;
  }

  /**
   * Start continuous screen capture at specified interval
   * @param {number} intervalMs - Milliseconds between captures (default: 100ms = 10 FPS)
   */
  async start(intervalMs = 100) {
    if (this.enabled) return;
    
    this.enabled = true;
    this.frameCount = 0;
    this.lastFrameTime = Date.now();
    
    console.log(`[ScreenCapture] Starting capture at ${intervalMs}ms intervals`);
    
    // Capture first frame immediately
    await this.captureFrame();
    
    // Set up interval for continuous capture
    this.captureInterval = setInterval(async () => {
      try {
        await this.captureFrame();
      } catch (error) {
        console.error('[ScreenCapture] Capture error:', error);
      }
    }, intervalMs);
  }

  /**
   * Stop screen capture
   */
  stop() {
    if (!this.enabled) return;
    
    this.enabled = false;
    
    if (this.captureInterval) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
    }
    
    console.log(`[ScreenCapture] Stopped after ${this.frameCount} frames`);
  }

  /**
   * Capture a single screen frame
   * @returns {Promise<string>} Base64 encoded PNG image data
   */
  async captureFrame() {
    try {
      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width: 1920, height: 1080 }
      });
      
      if (sources.length === 0) {
        throw new Error('No screen sources available');
      }
      
      // Use the first screen source (primary display)
      const source = sources[0];
      const imageData = source.thumbnail.toDataURL();
      
      this.frameCount++;
      this.lastFrameTime = Date.now();
      
      // Log capture stats periodically
      if (this.frameCount % 10 === 0) {
        const fps = 1000 / (Date.now() - this.lastFrameTime + 100);
        console.log(`[ScreenCapture] Frame ${this.frameCount}, ~${fps.toFixed(1)} FPS`);
      }
      
      return imageData;
    } catch (error) {
      console.error('[ScreenCapture] Failed to capture frame:', error);
      throw error;
    }
  }

  /**
   * Capture specific window or region
   * @param {object} options - Capture options
   * @returns {Promise<string>} Base64 encoded image data
   */
  async captureRegion(options = {}) {
    const { x = 0, y = 0, width = 1920, height = 1080 } = options;
    
    try {
      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width, height }
      });
      
      if (sources.length === 0) {
        throw new Error('No screen sources available');
      }
      
      const source = sources[0];
      
      // Note: desktopCapturer doesn't support region cropping directly
      // This would require native addon or GDI BitBlt for precise regions
      console.warn('[ScreenCapture] Region capture not fully supported, using full screen');
      
      return source.thumbnail.toDataURL();
    } catch (error) {
      console.error('[ScreenCapture] Failed to capture region:', error);
      throw error;
    }
  }

  /**
   * Get current capture statistics
   */
  getStats() {
    return {
      enabled: this.enabled,
      frameCount: this.frameCount,
      lastFrameTime: this.lastFrameTime,
      uptime: this.enabled ? Date.now() - this.lastFrameTime : 0,
    };
  }

  /**
   * Check if screen capture is available on this system
   */
  static async isAvailable() {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen'] });
      return sources.length > 0;
    } catch {
      return false;
    }
  }
}

module.exports = { ScreenCapture };