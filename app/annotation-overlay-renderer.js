// Annotation Overlay Renderer - handles drawing logic

const { ipcRenderer } = require('electron');

class AnnotationOverlayRenderer {
  constructor() {
    this.canvas = document.getElementById('canvasOverlay');
    this.ctx = this.canvas.getContext('2d');
    
    this.currentTool = 'pen';
    this.color = '#FF0000';
    this.strokeWidth = 3;
    
    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;
    
    this.setupEventListeners();
    this.resizeCanvas();
  }

  /**
   * Set up all event listeners
   */
  setupEventListeners() {
    // Tool selection buttons
    document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectTool(btn.dataset.tool);
      });
    });

    // Color picker
    document.getElementById('colorPicker').addEventListener('input', (e) => {
      this.setColor(e.target.value);
    });

    // Stroke width slider
    const strokeSlider = document.getElementById('strokeWidth');
    const strokeValue = document.getElementById('strokeValue');
    
    strokeSlider.addEventListener('input', (e) => {
      this.setStrokeWidth(parseInt(e.target.value));
      strokeValue.textContent = e.target.value;
    });

    // Clear button
    document.getElementById('clearBtn').addEventListener('click', () => {
      this.clearCanvas();
    });

    // Save button - now with actual file saving
    document.getElementById('saveBtn').addEventListener('click', async () => {
      await this.saveAnnotations();
    });

    // Close button
    document.getElementById('closeBtn').addEventListener('click', () => {
      this.closeOverlay();
    });

    // Drawing events on canvas
    this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
    this.canvas.addEventListener('mousemove', (e) => this.draw(e));
    this.canvas.addEventListener('mouseup', () => this.stopDrawing());
    this.canvas.addEventListener('mouseleave', () => this.stopDrawing());
  }

  /**
   * Select a drawing tool
   */
  selectTool(toolName) {
    // Update UI
    document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
      btn.classList.remove('active');
    });
    
    const selectedBtn = document.querySelector(`.tool-btn[data-tool="${toolName}"]`);
    if (selectedBtn) {
      selectedBtn.classList.add('active');
    }

    this.currentTool = toolName;
    this.updateStatus();
    
    console.log(`[AnnotationOverlayRenderer] Tool changed to: ${toolName}`);
  }

  /**
   * Set drawing color
   */
  setColor(color) {
    this.color = color;
    this.updateStatus();
  }

  /**
   * Set stroke width
   */
  setStrokeWidth(width) {
    this.strokeWidth = width;
    this.updateStatus();
  }

  /**
   * Start drawing
   */
  startDrawing(e) {
    this.isDrawing = true;
    this.lastX = e.offsetX;
    this.lastY = e.offsetY;
    
    // Draw initial point
    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
  }

  /**
   * Draw a line segment
   */
  draw(e) {
    if (!this.isDrawing) return;

    const x = e.offsetX;
    const y = e.offsetY;

    // Configure context based on tool
    if (this.currentTool === 'eraser') {
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = this.strokeWidth * 2;
      this.ctx.globalCompositeOperation = 'destination-out';
    } else if (this.currentTool === 'highlighter') {
      this.ctx.strokeStyle = this.color;
      this.ctx.lineWidth = this.strokeWidth * 3;
      this.ctx.globalAlpha = 0.5;
      this.ctx.globalCompositeOperation = 'source-over';
    } else { // pen
      this.ctx.strokeStyle = this.color;
      this.ctx.lineWidth = this.strokeWidth;
      this.ctx.globalAlpha = 1;
      this.ctx.globalCompositeOperation = 'source-over';
    }

    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    this.lastX = x;
    this.lastY = y;
  }

  /**
   * Stop drawing
   */
  stopDrawing() {
    this.isDrawing = false;
    this.ctx.closePath();
    
    // Reset composite operation
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.globalAlpha = 1;
  }

  /**
   * Clear all annotations
   */
  clearCanvas() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    console.log('[AnnotationOverlayRenderer] Canvas cleared');
  }

  /**
   * Save annotations to file using canvas.toDataURL()
   */
  async saveAnnotations() {
    try {
      // Convert canvas to PNG data URL
      const imageData = this.canvas.toDataURL('image/png');
      
      // Send to main process for saving
      const result = await window.annotationAPI.save({
        imageData: imageData,
        tool: this.currentTool,
        color: this.color,
        strokeWidth: this.strokeWidth,
        timestamp: Date.now(),
      });
      
      console.log('[AnnotationOverlayRenderer] Annotations saved successfully');
      
      // Show success message
      const status = document.getElementById('statusBar');
      status.textContent = '✅ Annotations saved!';
      
      setTimeout(() => {
        this.updateStatus();
      }, 2000);
      
    } catch (error) {
      console.error('[AnnotationOverlayRenderer] Save failed:', error);
      
      const status = document.getElementById('statusBar');
      status.textContent = '❌ Save failed: ' + error.message;
      
      setTimeout(() => {
        this.updateStatus();
      }, 3000);
    }
  }

  /**
   * Close the overlay window
   */
  closeOverlay() {
    window.annotationAPI.hideOverlay();
    console.log('[AnnotationOverlayRenderer] Closing overlay');
  }

  /**
   * Update status bar
   */
  updateStatus() {
    const statusBar = document.getElementById('statusBar');
    statusBar.textContent = `Tool: ${this.currentTool} | Color: ${this.color} | Width: ${this.strokeWidth}px`;
  }

  /**
   * Resize canvas to match window
   */
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const overlay = new AnnotationOverlayRenderer();
  
  // Handle window resize
  window.addEventListener('resize', () => {
    overlay.resizeCanvas();
  });
  
  console.log('[AnnotationOverlayRenderer] Initialized');
});