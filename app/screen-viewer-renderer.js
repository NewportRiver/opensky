// Screen Viewer Renderer - displays captured frames in the overlay window

const { ipcRenderer } = require('electron');

class ScreenViewerRenderer {
  constructor() {
    this.canvas = document.getElementById('screenCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.frameCount = 0;
    this.lastFrameTime = null;
    this.fpsHistory = [];
    this.isPaused = false;
    
    this.setupEventListeners();
    this.startFPSMonitoring();
  }

  /**
   * Set up IPC event listeners for receiving frames
   */
  setupEventListeners() {
    // Listen for screen frame updates from main process
    ipcRenderer.on('screen-frame', (event, frameData) => {
      if (!this.isPaused) {
        this.displayFrame(frameData);
      }
    });

    // Handle pause button
    document.getElementById('pauseBtn').addEventListener('click', () => {
      this.togglePause();
    });

    // Handle close button
    document.getElementById('closeBtn').addEventListener('click', () => {
      this.closeViewer();
    });
  }

  /**
   * Display a captured frame on the canvas
   */
  displayFrame(frameData) {
    const now = Date.now();
    
    // Calculate FPS
    if (this.lastFrameTime) {
      const fps = 1000 / (now - this.lastFrameTime);
      this.fpsHistory.push(fps);
      
      // Keep only last 30 frames for average calculation
      if (this.fpsHistory.length > 30) {
        this.fpsHistory.shift();
      }
    }
    
    this.lastFrameTime = now;
    this.frameCount++;

    // Convert base64 data URL to image
    const img = new Image();
    img.onload = () => {
      // Clear canvas
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Draw the image scaled to fit canvas
      const scale = Math.min(
        this.canvas.width / img.width,
        this.canvas.height / img.height
      );
      
      const width = img.width * scale;
      const height = img.height * scale;
      
      const x = (this.canvas.width - width) / 2;
      const y = (this.canvas.height - height) / 2;
      
      this.ctx.drawImage(img, x, y, width, height);
      
      // Hide loading indicator
      document.getElementById('loadingIndicator').style.display = 'none';
    };
    
    img.src = frameData;
  }

  /**
   * Toggle pause/resume
   */
  togglePause() {
    this.isPaused = !this.isPaused;
    
    const btn = document.getElementById('pauseBtn');
    btn.textContent = this.isPaused ? 'Resume' : 'Pause';
    
    console.log(`[ScreenViewerRenderer] ${this.isPaused ? 'Paused' : 'Resumed'}`);
  }

  /**
   * Close the viewer window
   */
  closeViewer() {
    // Send message to main process to hide the overlay
    ipcRenderer.send('hide-screen-viewer');
    
    console.log('[ScreenViewerRenderer] Closing viewer');
  }

  /**
   * Start monitoring FPS and updating status bar
   */
  startFPSMonitoring() {
    setInterval(() => {
      this.updateStatusBar();
    }, 500); // Update every 500ms
  }

  /**
   * Update the status bar with current stats
   */
  updateStatusBar() {
    // Calculate average FPS from history
    const avgFPS = this.fpsHistory.length > 0 
      ? this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length 
      : 0;
    
    document.getElementById('fpsDisplay').textContent = `FPS: ${avgFPS.toFixed(1)}`;
    document.getElementById('frameCount').textContent = `Frames: ${this.frameCount}`;
    
    if (this.lastFrameTime) {
      const timeSinceLastFrame = Date.now() - this.lastFrameTime;
      document.getElementById('lastUpdate').textContent = 
        `Last update: ${timeSinceLastFrame}ms ago`;
    }
  }

  /**
   * Resize canvas to match container
   */
  resizeCanvas() {
    const container = document.querySelector('.viewer-container');
    this.canvas.width = container.clientWidth;
    this.canvas.height = container.clientHeight;
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const viewer = new ScreenViewerRenderer();
  
  // Handle window resize
  window.addEventListener('resize', () => {
    viewer.resizeCanvas();
  });
  
  // Initial resize
  viewer.resizeCanvas();
  
  console.log('[ScreenViewerRenderer] Initialized');
});