// Enhanced locational mapping with spatial memory
// Tracks control positions across sessions to improve detection accuracy

const fs = require("node:fs");
const path = require("node:path");

class SpatialMemory {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.memoryFile = path.join(dataDir, "spatial-memory.json");
    this.memory = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.memoryFile)) {
        const data = JSON.parse(fs.readFileSync(this.memoryFile, "utf8"));
        return {
          controls: data.controls || {},
          windows: data.windows || {},
          patterns: data.patterns || {},
        };
      }
    } catch (e) {
      console.error("Failed to load spatial memory:", e.message);
    }
    return { controls: {}, windows: {}, patterns: {} };
  }

  save() {
    try {
      fs.mkdirSync(this.dataDir, { recursive: true });
      fs.writeFileSync(
        this.memoryFile,
        JSON.stringify(this.memory, null, 2),
        "utf8"
      );
    } catch (e) {
      console.error("Failed to save spatial memory:", e.message);
    }
  }

  // Record a control's location for future reference
  recordControl(windowId, controlName, role, bounds) {
    const key = `${windowId}:${controlName}`;
    this.memory.controls[key] = {
      role,
      bounds,
      lastSeen: Date.now(),
      hitCount: (this.memory.controls[key]?.hitCount || 0) + 1,
    };
    this.save();
  }

  // Find controls by name with confidence scoring
  findControls(windowId, query, threshold = 0.7) {
    const results = [];
    const queryLower = query.toLowerCase().trim();

    for (const [key, data] of Object.entries(this.memory.controls)) {
      if (!key.startsWith(`${windowId}:`)) continue;

      const name = key.split(":")[1].toLowerCase();
      let confidence = 0;

      // Exact match gets highest score
      if (name === queryLower) {
        confidence = 1.0;
      } else if (name.includes(queryLower)) {
        confidence = 0.8;
      } else if (queryLower.includes(name)) {
        confidence = 0.6;
      }

      // Boost confidence based on hit count (more reliable)
      const reliabilityBoost = Math.min(0.2, data.hitCount * 0.05);
      confidence += reliabilityBoost;

      if (confidence >= threshold) {
        results.push({
          name: key.split(":")[1],
          role: data.role,
          bounds: data.bounds,
          confidence,
          lastSeen: data.lastSeen,
        });
      }
    }

    // Sort by confidence descending
    return results.sort((a, b) => b.confidence - a.confidence);
  }

  // Track window state changes
  recordWindowState(windowId, state) {
    this.memory.windows[windowId] = {
      ...state,
      lastUpdated: Date.now(),
    };
    this.save();
  }

  // Learn from interaction patterns
  learnPattern(patternType, data) {
    if (!this.memory.patterns[patternType]) {
      this.memory.patterns[patternType] = [];
    }
    this.memory.patterns[patternType].push({
      ...data,
      timestamp: Date.now(),
    });

    // Keep only last 100 patterns per type
    if (this.memory.patterns[patternType].length > 100) {
      this.memory.patterns[patternType] =
        this.memory.patterns[patternType].slice(-100);
    }
    this.save();
  }

  // Get pattern suggestions based on history
  getPatternSuggestions(patternType, context) {
    const patterns = this.memory.patterns[patternType] || [];
    return patterns
      .filter((p) => this.matchContext(p, context))
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
  }

  matchContext(pattern, context) {
    // Simple context matching - can be enhanced with ML
    return true;
  }
}

module.exports = { SpatialMemory };