// Debug logging for Opensky enhancements
// Tracks screen capture, spatial memory, and control detection

const fs = require("node:fs");
const path = require("node:path");

class DebugLogger {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.logFile = path.join(dataDir, "opensky-debug.log");
    this.enabled = false;
    this.buffer = [];
    this.maxBufferSize = 1000;
  }

  enable() {
    this.enabled = true;
    this.log("Debug logging enabled");
    // Flush immediately so we can see it's working
    this.flush();
  }

  disable() {
    this.enabled = false;
    this.flush();
    this.log("Debug logging disabled");
  }

  log(message, data = null) {
    if (!this.enabled) return;
    
    const timestamp = new Date().toISOString();
    const entry = {
      timestamp,
      message,
      data: data ? JSON.stringify(data) : undefined
    };
    
    this.buffer.push(entry);
    
    // Flush more aggressively - every 5 entries instead of 50
    if (this.buffer.length >= 5) {
      this.flush();
    }
  }

  flush() {
    if (this.buffer.length === 0) return;
    
    try {
      const lines = this.buffer.map(entry => 
        `${entry.timestamp} | ${entry.message}${entry.data ? ' | ' + entry.data : ''}`
      ).join('\n');
      
      fs.appendFileSync(this.logFile, lines + '\n');
      this.buffer = [];
    } catch (e) {
      console.error("Failed to write debug log:", e.message);
    }
  }

  // Screen capture debugging
  logScreenCapture(success, details = {}) {
    this.log(`Screen capture: ${success ? 'SUCCESS' : 'FAILED'}`, details);
  }

  // Spatial memory debugging
  logMemoryOperation(operation, windowId, controlName, result) {
    this.log(`Memory ${operation}: ${windowId}:${controlName}`, result);
  }

  // Control detection debugging
  logControlDetection(windowId, foundCount, totalControls) {
    this.log(`Control detection: ${windowId} - found ${foundCount}/${totalControls}`);
  }

  // Error tracking
  logError(context, error) {
    this.log(`ERROR in ${context}`, {
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 3).join(' ')
    });
  }
}

module.exports = { DebugLogger };