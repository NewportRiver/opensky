// Tool use improvement memory - learns from past interactions to improve accuracy

const fs = require("node:fs");
const path = require("node:path");

class ToolMemory {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.memoryFile = path.join(dataDir, "tool-memory.json");
    this.memory = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.memoryFile)) {
        const data = JSON.parse(fs.readFileSync(this.memoryFile, "utf8"));
        return {
          successes: data.successes || {},
          failures: data.failures || {},
          patterns: data.patterns || {},
          contextHints: data.contextHints || {},
        };
      }
    } catch (e) {
      console.error("Failed to load tool memory:", e.message);
    }
    return { successes: {}, failures: {}, patterns: {}, contextHints: {} };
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
      console.error("Failed to save tool memory:", e.message);
    }
  }

  // Record successful tool usage
  recordSuccess(toolName, context, result) {
    const key = `${toolName}:${this.hashContext(context)}`;
    if (!this.memory.successes[key]) {
      this.memory.successes[key] = [];
    }
    this.memory.successes[key].push({
      context: this.sanitizeContext(context),
      result: this.sanitizeResult(result),
      timestamp: Date.now(),
    });

    // Keep only last 50 successes per tool/context combo
    if (this.memory.successes[key].length > 50) {
      this.memory.successes[key] =
        this.memory.successes[key].slice(-50);
    }
    this.save();
  }

  // Record failed tool usage for learning
  recordFailure(toolName, context, error) {
    const key = `${toolName}:${this.hashContext(context)}`;
    if (!this.memory.failures[key]) {
      this.memory.failures[key] = [];
    }
    this.memory.failures[key].push({
      context: this.sanitizeContext(context),
      error: this.sanitizeError(error),
      timestamp: Date.now(),
    });

    // Keep only last 30 failures per tool/context combo
    if (this.memory.failures[key].length > 30) {
      this.memory.failures[key] =
        this.memory.failures[key].slice(-30);
    }
    this.save();
  }

  // Get improvement suggestions based on history
  getSuggestions(toolName, context) {
    const successes = this.memory.successes[`${toolName}:${this.hashContext(context)}`] || [];
    const failures = this.memory.failures[`${toolName}:${this.hashContext(context)}`] || [];

    const suggestions = [];

    // Analyze successful patterns (need at least 1 success)
    if (successes.length > 0) {
      const recentSuccesses = successes.slice(-10);
      const commonElements = this.findCommonElements(recentSuccesses);
      if (commonElements.length > 0) {
        suggestions.push({
          type: "pattern",
          message: `Based on ${successes.length} successful uses, prefer these elements: ${commonElements.join(", ")}`,
          confidence: Math.min(0.9, successes.length / 20),
        });
      } else {
        // Even without common elements, provide basic success info
        suggestions.push({
          type: "pattern",
          message: `Tool used successfully ${successes.length} time(s)`,
          confidence: Math.min(0.7, successes.length / 15),
        });
      }
    }

    // Analyze failure patterns to avoid (need at least 1 failure for avoidance)
    if (failures.length > 0) {
      const recentFailures = failures.slice(-5);
      const errorPatterns = this.extractErrorPatterns(recentFailures);
      
      // Always provide avoidance info when there are failures
      suggestions.push({
        type: "avoidance",
        message: `Avoid patterns that caused errors (${failures.length} failure(s)): ${errorPatterns.length > 0 ? errorPatterns.join(", ") : "review recent errors"}`,
        confidence: Math.min(0.8, failures.length / 10),
      });
    }

    // Context-specific hints
    const hints = this.memory.contextHints[toolName] || [];
    const relevantHints = hints.filter((h) => this.matchContext(h, context));
    if (relevantHints.length > 0) {
      suggestions.push({
        type: "hint",
        message: `Context hints: ${relevantHints.map(h => h.text).join("; ")}`,
        confidence: 0.6,
      });
    }

    return suggestions;
  }

  // Add context-specific hint
  addHint(toolName, text, priority = 1) {
    if (!this.memory.contextHints[toolName]) {
      this.memory.contextHints[toolName] = [];
    }
    this.memory.contextHints[toolName].push({
      text,
      priority,
      timestamp: Date.now(),
    });

    // Keep only top 20 hints by priority
    this.memory.contextHints[toolName] =
      this.memory.contextHints[toolName]
        .sort((a, b) => b.priority - a.priority || b.timestamp - a.timestamp)
        .slice(0, 20);
    this.save();
  }

  // Learn from workflow patterns
  learnWorkflow(workflowName, steps, outcome) {
    if (!this.memory.patterns[workflowName]) {
      this.memory.patterns[workflowName] = [];
    }
    this.memory.patterns[workflowName].push({
      steps: this.sanitizeSteps(steps),
      outcome,
      timestamp: Date.now(),
    });

    // Keep only last 25 workflow executions
    if (this.memory.patterns[workflowName].length > 25) {
      this.memory.patterns[workflowName] =
        this.memory.patterns[workflowName].slice(-25);
    }
    this.save();
  }

  // Get workflow improvement suggestions
  getWorkflowSuggestions(workflowName) {
    const executions = this.memory.patterns[workflowName] || [];
    if (executions.length < 3) return [];

    const successful = executions.filter(e => e.outcome === "success");
    const failed = executions.filter(e => e.outcome === "failure");

    const suggestions = [];

    // Find common successful step patterns
    if (successful.length >= 2) {
      const commonSteps = this.findCommonSteps(successful.map(e => e.steps));
      if (commonSteps.length > 0) {
        suggestions.push({
          type: "optimization",
          message: `Optimized step sequence based on ${successful.length} successes`,
          steps: commonSteps,
        });
      }
    }

    // Identify failure points to avoid
    if (failed.length >= 1) {
      const failurePoints = this.extractFailurePoints(failed.map(e => e.steps));
      if (failurePoints.length > 0) {
        suggestions.push({
          type: "fix",
          message: `Avoid these steps that led to failures`,
          avoidSteps: failurePoints,
        });
      }
    }

    return suggestions;
  }

  // Helper methods
  hashContext(context) {
    const str = JSON.stringify(context);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  sanitizeContext(context) {
    // Remove sensitive data, keep structure
    const sanitized = { ...context };
    delete sanitized.credentials;
    delete sanitized.tokens;
    return sanitized;
  }

  sanitizeResult(result) {
    // Keep only essential result info
    return {
      success: result.success !== false,
      elementsFound: result.elementsFound || 0,
      timestamp: Date.now(),
    };
  }

  sanitizeError(error) {
    return {
      message: error.message || "Unknown error",
      code: error.code || "UNKNOWN",
      timestamp: Date.now(),
    };
  }

  sanitizeSteps(steps) {
    return steps.map(step => ({
      action: step.action,
      target: step.target ? this.sanitizeTarget(step.target) : null,
    }));
  }

  sanitizeTarget(target) {
    // Keep only non-sensitive target info
    return {
      role: target.role,
      nameHash: this.hashString(target.name || ""),
    };
  }

  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  findCommonElements(items) {
    // Find elements that appear frequently across items
    const counts = {};
    items.forEach(item => {
      const elements = this.extractElements(item);
      elements.forEach(el => {
        counts[el] = (counts[el] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .filter(([_, count]) => count >= items.length * 0.5)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([el]) => el);
  }

  extractElements(item) {
    // Extract element identifiers from an item
    const elements = [];
    if (item.context && item.context.controls) {
      item.context.controls.forEach(c => {
        if (c.name) elements.push(c.name);
      });
    }
    return elements;
  }

  extractErrorPatterns(failures) {
    // Extract common error patterns
    const patterns = {};
    failures.forEach(f => {
      const pattern = this.extractPatternFromError(f.error);
      patterns[pattern] = (patterns[pattern] || 0) + 1;
    });

    return Object.entries(patterns)
      .filter(([_, count]) => count >= 2)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([pattern]) => pattern);
  }

  extractPatternFromError(error) {
    // Simplify error to identify pattern
    if (error.code === "STALE_ELEMENT") return "stale_element";
    if (error.code === "OVERLAY_MODE") return "overlay_mode";
    if (error.message.includes("Invalid")) return "invalid_input";
    return "unknown_error";
  }

  findCommonSteps(stepSequences) {
    // Find common step patterns across sequences
    const stepCounts = {};
    stepSequences.forEach(steps => {
      steps.forEach((step, idx) => {
        const key = `${idx}:${step.action}`;
        stepCounts[key] = (stepCounts[key] || 0) + 1;
      });
    });

    return Object.entries(stepCounts)
      .filter(([_, count]) => count >= stepSequences.length * 0.6)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([key]) => key);
  }

  extractFailurePoints(failedSequences) {
    // Identify steps that commonly lead to failures
    const failureSteps = {};
    failedSequences.forEach(steps => {
      steps.forEach((step, idx) => {
        const key = `${idx}:${step.action}`;
        failureSteps[key] = (failureSteps[key] || 0) + 1;
      });
    });

    return Object.entries(failureSteps)
      .filter(([_, count]) => count >= 2)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([key]) => key);
  }

  matchContext(hint, context) {
    // Simple context matching - can be enhanced
    return true;
  }
}

module.exports = { ToolMemory };