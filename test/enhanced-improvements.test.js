const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

// Create temporary directory for test data
const testDir = path.join(os.tmpdir(), "opensky-test-" + Date.now());

test("Spatial Memory - record and retrieve control locations", () => {
  const { SpatialMemory } = require("../app/controls/spatial-memory");
  const spatialMemory = new SpatialMemory(testDir);
  
  const windowId = "test-window-123";
  const controlName = "Send Button";
  const role = "button";
  const bounds = { x: 100, y: 200, width: 50, height: 30 };
  
  spatialMemory.recordControl(windowId, controlName, role, bounds);
  
  const results = spatialMemory.findControls(windowId, "Send");
  assert.equal(results.length, 1);
  assert.equal(results[0].name, "Send Button");
  assert.equal(results[0].role, "button");
  assert.deepEqual(results[0].bounds, bounds);
});

test("Spatial Memory - improve confidence with multiple hits", () => {
  const { SpatialMemory } = require("../app/controls/spatial-memory");
  const spatialMemory = new SpatialMemory(testDir + "-2");
  
  const windowId = "test-window-456";
  const controlName = "Submit";
  const role = "button";
  const bounds = { x: 150, y: 250, width: 60, height: 35 };
  
  // Record multiple times
  spatialMemory.recordControl(windowId, controlName, role, bounds);
  spatialMemory.recordControl(windowId, controlName, role, bounds);
  spatialMemory.recordControl(windowId, controlName, role, bounds);
  
  const results = spatialMemory.findControls(windowId, "Submit");
  assert.equal(results.length, 1);
  // Confidence should be higher due to multiple hits
  assert.ok(results[0].confidence > 0.7);
});

test("Spatial Memory - handle partial name matches", () => {
  const { SpatialMemory } = require("../app/controls/spatial-memory");
  const spatialMemory = new SpatialMemory(testDir + "-3");
  
  const windowId = "test-window-789";
  
  spatialMemory.recordControl(windowId, "OK Button", "button", { x: 10, y: 20, width: 30, height: 25 });
  spatialMemory.recordControl(windowId, "Cancel Button", "button", { x: 50, y: 60, width: 40, height: 30 });
  
  const results = spatialMemory.findControls(windowId, "Button");
  assert.equal(results.length, 2);
});

test("Spatial Memory - persist memory across instances", () => {
  const { SpatialMemory } = require("../app/controls/spatial-memory");
  
  const windowId = "persistent-test";
  const controlName = "Test Control";
  const role = "button";
  const bounds = { x: 100, y: 100, width: 50, height: 50 };
  
  // Create first instance and record
  const memory1 = new SpatialMemory(testDir + "-4");
  memory1.recordControl(windowId, controlName, role, bounds);
  
  // Create second instance and verify persistence
  const memory2 = new SpatialMemory(testDir + "-4");
  const results = memory2.findControls(windowId, "Test");
  assert.equal(results.length, 1);
  assert.equal(results[0].name, "Test Control");
});

test("Tool Memory - record successful tool usage", () => {
  const { ToolMemory } = require("../app/controls/tool-memory");
  const toolMemory = new ToolMemory(testDir + "-5");
  
  const context = { windowId: "test-123", controls: [{ name: "Send", role: "button" }] };
  const result = { success: true, elementsFound: 5 };
  
  toolMemory.recordSuccess("click_control", context, result);
  
  const suggestions = toolMemory.getSuggestions("click_control", context);
  assert.ok(suggestions.length > 0);
});

test("Tool Memory - learn from failures", () => {
  const { ToolMemory } = require("../app/controls/tool-memory");
  const toolMemory = new ToolMemory(testDir + "-6");
  
  const context = { windowId: "test-456", controls: [{ name: "Invalid", role: "button" }] };
  const error = { message: "Element not found", code: "NOT_FOUND" };
  
  toolMemory.recordFailure("click_control", context, error);
  
  const suggestions = toolMemory.getSuggestions("click_control", context);
  const avoidanceSuggestion = suggestions.find(s => s.type === "avoidance");
  assert.ok(avoidanceSuggestion);
});

test("Tool Memory - provide context hints", () => {
  const { ToolMemory } = require("../app/controls/tool-memory");
  const toolMemory = new ToolMemory(testDir + "-7");
  
  toolMemory.addHint("set_value", "Always capture window state before setting values", 2);
  
  const context = { windowId: "test-789" };
  const suggestions = toolMemory.getSuggestions("set_value", context);
  const hintSuggestion = suggestions.find(s => s.type === "hint");
  assert.ok(hintSuggestion);
  assert.ok(hintSuggestion.message.includes("capture window state"));
});

test("Tool Memory - track workflow patterns", () => {
  const { ToolMemory } = require("../app/controls/tool-memory");
  const toolMemory = new ToolMemory(testDir + "-8");
  
  const steps = [
    { action: "capture", target: { role: "window", name: "OpenSky" } },
    { action: "set_value", target: { role: "edit", name: "Input Field" } },
    { action: "click", target: { role: "button", name: "Send" } }
  ];
  
  toolMemory.learnWorkflow("relay_message", steps, "success");
  toolMemory.learnWorkflow("relay_message", steps, "success");
  toolMemory.learnWorkflow("relay_message", steps, "failure");
  
  const suggestions = toolMemory.getWorkflowSuggestions("relay_message");
  assert.ok(suggestions.length > 0);
});

test("Enhanced Control Map - integrate spatial memory with control mapping", () => {
  const { EnhancedControlMap } = require("../app/controls/enhanced-map");
  const enhancedMap = new EnhancedControlMap(testDir + "-9");
  
  const snapshot = {
    window: "test-window-123",
    controls: [
      { id: "ctrl-1", name: "Send Button", role: "button", x: 100, y: 200, width: 50, height: 30 },
      { id: "ctrl-2", name: "Cancel Button", role: "button", x: 200, y: 250, width: 60, height: 35 }
    ]
  };
  
  const bounds = { x: 0, y: 0, width: 500, height: 400 };
  
  // First call records controls
  const items1 = enhancedMap.controlMap(snapshot, bounds);
  assert.equal(items1.length, 2);
  
  // Second call should have higher confidence from memory
  const items2 = enhancedMap.controlMap(snapshot, bounds);
  assert.equal(items2.length, 2);
  
  // Check that memory was updated
  const memoryData = enhancedMap.spatialMemory.memory.controls["test-window-123:Send Button"];
  assert.ok(memoryData);
  assert.equal(memoryData.hitCount, 2);
});

test("Enhanced Control Map - generate improved hints with memory confidence", () => {
  const { EnhancedControlMap } = require("../app/controls/enhanced-map");
  const enhancedMap = new EnhancedControlMap(testDir + "-10");
  
  // First, record some controls to build up memory confidence
  const windowId = "test-window-hints";
  enhancedMap.spatialMemory.recordControl(windowId, "Send", "button", { x: 100, y: 200, width: 50, height: 30 });
  enhancedMap.spatialMemory.recordControl(windowId, "Cancel", "button", { x: 200, y: 250, width: 60, height: 35 });
  
  const items = [
    { name: "Send", role: "button", left: 100, top: 200, w: 50, h: 30, x: 125, y: 215, target: { window: windowId, control: { id: "ctrl-1" } } },
    { name: "Cancel", role: "button", left: 200, top: 250, w: 60, h: 35, x: 230, y: 267, target: { window: windowId, control: { id: "ctrl-2" } } }
  ];
  
  const refs = new Map();
  const hints = enhancedMap.generateHints(items, refs);
  
  assert.ok(hints.length > 0);
  // Should include memory confidence information when controls are known
  assert.ok(hints.includes("Spatial memory confidence") || hints.includes("confidence"));
});

test("Enhanced Control Map - sort controls by memory confidence", () => {
  const { EnhancedControlMap } = require("../app/controls/enhanced-map");
  const enhancedMap = new EnhancedControlMap(testDir + "-11");
  
  const items = [
    { name: "Low Confidence", role: "button", left: 100, top: 200, w: 50, h: 30, target: { window: "new-window", control: { id: "ctrl-new" } } },
    { name: "High Confidence", role: "button", left: 200, top: 250, w: 60, h: 35, target: { window: "known-window", control: { id: "ctrl-known" } } }
  ];
  
  // Record the known window control multiple times to build confidence
  enhancedMap.spatialMemory.recordControl("known-window", "High Confidence", "button", { x: 200, y: 250, width: 60, height: 35 });
  enhancedMap.spatialMemory.recordControl("known-window", "High Confidence", "button", { x: 200, y: 250, width: 60, height: 35 });
  
  const sorted = enhancedMap.sortByMemoryConfidence(items);
  assert.equal(sorted[0].name, "High Confidence");
  assert.ok(sorted[0].memoryConfidence > sorted[1].memoryConfidence);
});

test("Integration - work together for improved accuracy", () => {
  const { ToolMemory } = require("../app/controls/tool-memory");
  const { EnhancedControlMap } = require("../app/controls/enhanced-map");
  
  const testIntegrationDir = testDir + "-12";
  const toolMemory = new ToolMemory(testIntegrationDir);
  const enhancedMap = new EnhancedControlMap(testIntegrationDir);
  
  // Simulate a realistic interaction flow (using supported roles)
  const snapshot = {
    window: "opensky-main",
    controls: [
      { id: "btn-1", name: "Ask Opensky", role: "button", x: 50, y: 100, width: 300, height: 40 },
      { id: "btn-2", name: "Send", role: "button", x: 400, y: 100, width: 60, height: 40 }
    ]
  };
  
  const bounds = { x: 0, y: 0, width: 500, height: 200 };
  
  // Map controls (this records them in spatial memory)
  const items = enhancedMap.controlMap(snapshot, bounds);
  assert.equal(items.length, 2);
  
  // Record successful interaction
  const context = { windowId: "opensky-main", foundControls: items.map(i => i.name) };
  toolMemory.recordSuccess("set_value", context, { success: true });
  
  // Next time, should get improved suggestions
  const suggestions = toolMemory.getSuggestions("set_value", context);
  assert.ok(suggestions.length > 0);
  
  // Spatial memory (via enhancedMap) should have recorded the controls
  const sendControl = enhancedMap.spatialMemory.findControls("opensky-main", "Send");
  assert.equal(sendControl.length, 1);
  assert.ok(sendControl[0].confidence >= 0.5);
});

// Clean up after all tests
test.after(() => {
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true });
  }
});

console.log("All enhanced improvement tests completed!");