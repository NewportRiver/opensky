// Annotation Overlay Module for Skydive-like functionality
// Provides drawing tools on top of screen capture

const { BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

class AnnotationOverlay {
  constructor() {
    this.window = null;
    this.isActive = false;
    this.tools = {
      pen: true,
      eraser: false,
      highlighter: false,
    };
    this.currentTool = 'pen';
    this.color = '#FF0000';
    this.strokeWidth = 3;
    this.annotations = [];
  }

  /**
   * Create and show the annotation overlay window
   */
  async show() {
    if (this.isActive) return;

    // Create a transparent, always-on-top overlay for drawing
    this.window = new BrowserWindow({
      width: 1920,
      height: 1080,
      frame: false,
      transparent: true,
      resizable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'annotation-overlay-preload.js'),
      },
    });

    // Load the annotation UI
    this.window.loadFile(path.join(__dirname, 'annotation-overlay.html'));

    this.isActive = true;
    console.log('[AnnotationOverlay] Overlay window shown');
  }

  /**
   * Hide the annotation overlay
   */
  hide() {
    if (!this.isActive || !this.window) return;

    this.window.close();
    this.window = null;
    this.isActive = false;

    console.log('[AnnotationOverlay] Overlay window hidden');
  }

  /**
   * Set the current drawing tool
   */
  setTool(toolName) {
    const validTools = ['pen', 'eraser', 'highlighter'];
    
    if (!validTools.includes(toolName)) {
      throw Error(`Invalid tool: ${toolName}`);
    }

    this.currentTool = toolName;
    console.log(`[AnnotationOverlay] Tool changed to: ${toolName}`);
  }

  /**
   * Set drawing color
   */
  setColor(color) {
    this.color = color;
    console.log(`[AnnotationOverlay] Color changed to: ${color}`);
  }

  /**
   * Set stroke width
   */
  setStrokeWidth(width) {
    if (width < 1 || width > 50) {
      throw Error('Stroke width must be between 1 and 50');
    }
    
    this.strokeWidth = width;
    console.log(`[AnnotationOverlay] Stroke width changed to: ${width}`);
  }

  /**
   * Save all annotations as PNG
   */
  async saveAnnotations() {
    // In a real implementation, this would:
    // 1. Capture the overlay canvas content
    // 2. Composite with screen capture if needed
    // 3. Save to file
    
    console.log('[AnnotationOverlay] Annotations saved (placeholder)');
    
    return {
      success: true,
      message: 'Annotations saved',
      path: null, // Would be actual file path in real implementation
    };
  }

  /**
   * Clear all annotations
   */
  clearAnnotations() {
    this.annotations = [];
    console.log('[AnnotationOverlay] Annotations cleared');
  }

  /**
   * Get current overlay state
   */
  getState() {
    return {
      isActive: this.isActive,
      currentTool: this.currentTool,
      color: this.color,
      strokeWidth: this.strokeWidth,
      annotationCount: this.annotations.length,
    };
  }

  /**
   * Check if overlay is available
   */
  static async isAvailable() {
    // Check for graphics capabilities
    return true; // Placeholder - would check system APIs in real implementation
  }
}

// Singleton instance
let annotationOverlay = null;

/**
 * Get or create the annotation overlay instance
 */
function getAnnotationOverlay() {
  if (!annotationOverlay) {
    annotationOverlay = new AnnotationOverlay();
  }
  return annotationOverlay;
}

module.exports = { getAnnotationOverlay, AnnotationOverlay };