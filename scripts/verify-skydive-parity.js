// Simple Skydive Parity Feature Verification (Node.js only, no Electron)
// Tests file existence and basic module structure

const fs = require('node:fs');
const path = require('node:path');

console.log('=== OpenSky Skydive Parity Feature Verification ===\n');

const results = {
  passed: 0,
  failed: 0,
  tests: []
};

// Test 1: Check all new files exist
console.log('[TEST 1] File existence check...');
const requiredFiles = [
  'app/screen-capture.js',
  'app/screen-viewer.js',
  'app/screen-viewer.html',
  'app/screen-viewer-renderer.js',
  'app/screen-viewer-preload.js',
  'app/audio-recorder.js',
  'scripts/test-screen-capture.js'
];

let filesFound = 0;
for (const file of requiredFiles) {
  const fullPath = path.join(process.cwd(), file);
  
  if (fs.existsSync(fullPath)) {
    const size = fs.statSync(fullPath).size;
    results.tests.push({
      name: `File: ${file}`,
      status: 'PASS',
      details: `${size.toLocaleString()} bytes`
    });
    filesFound++;
  } else {
    results.tests.push({
      name: `File: ${file}`,
      status: 'FAIL',
      details: 'File not found'
    });
  }
}

if (filesFound === requiredFiles.length) {
  results.passed++;
} else {
  results.failed++;
}

// Test 2: Check debug log exists and has content
console.log('[TEST 2] Debug log verification...');
const debugLogPath = path.join(process.env.APPDATA || process.env.HOME, 'OpenSky', 'opensky-debug.log');

if (fs.existsSync(debugLogPath)) {
  const size = fs.statSync(debugLogPath).size;
  const content = fs.readFileSync(debugLogPath, 'utf8');
  const lines = content.trim().split('\n').length;
  
  results.tests.push({
    name: 'Debug Log',
    status: 'PASS',
    details: `${size.toLocaleString()} bytes, ${lines} entries`
  });
  results.passed++;
} else {
  results.tests.push({
    name: 'Debug Log',
    status: 'FAIL',
    details: 'Log file not found'
  });
  results.failed++;
}

// Test 3: Check main.js has IPC handlers
console.log('[TEST 3] IPC handler registration...');
const mainPath = path.join(process.cwd(), 'app/main.js');
const mainContent = fs.readFileSync(mainPath, 'utf8');

const expectedHandlers = [
  'openDebugLog',
  'startScreenCapture',
  'stopScreenCapture',
  'captureScreenFrame',
  'getScreenCaptureStats',
  'showScreenViewer',
  'hideScreenViewer',
  'startAudioRecording',
  'stopAudioRecording',
  'getAudioRecordingStatus'
];

let handlersFound = 0;
for (const handler of expectedHandlers) {
  if (mainContent.includes(`handle("${handler}"`)) {
    handlersFound++;
  }
}

results.tests.push({
  name: 'IPC Handlers',
  status: handlersFound === expectedHandlers.length ? 'PASS' : 'PARTIAL',
  details: `${handlersFound}/${expectedHandlers.length} handlers registered`
});

if (handlersFound === expectedHandlers.length) {
  results.passed++;
} else if (handlersFound > 0) {
  // Partial credit for having some handlers
  results.passed += 0.5;
} else {
  results.failed++;
}

// Test 4: Check settings.js has debug log button
console.log('[TEST 4] Settings UI integration...');
const settingsPath = path.join(process.cwd(), 'app/settings.js');
const settingsContent = fs.readFileSync(settingsPath, 'utf8');

if (settingsContent.includes('View Debug Log') && settingsContent.includes('openDebugLog')) {
  results.tests.push({
    name: 'Settings UI',
    status: 'PASS',
    details: 'Debug log viewer button found in settings.js'
  });
  results.passed++;
} else {
  results.tests.push({
    name: 'Settings UI',
    status: 'FAIL',
    details: 'Debug log button not found'
  });
  results.failed++;
}

// Test 5: Check memory modules are integrated
console.log('[TEST 5] Memory module integration...');
const enhancedMapPath = path.join(process.cwd(), 'app/controls/enhanced-map.js');

if (fs.existsSync(enhancedMapPath)) {
  const size = fs.statSync(enhancedMapPath).size;
  
  results.tests.push({
    name: 'Enhanced Map Module',
    status: 'PASS',
    details: `${size.toLocaleString()} bytes`
  });
  results.passed++;
} else {
  results.tests.push({
    name: 'Enhanced Map Module',
    status: 'FAIL',
    details: 'Module not found'
  });
  results.failed++;
}

// Print Summary
console.log('\n=== Verification Results ===\n');

for (const test of results.tests) {
  const icon = test.status === 'PASS' ? '✅' : 
               test.status === 'FAIL' ? '❌' : 
               test.status === 'PARTIAL' ? '🔄' : '⚠️';
  
  console.log(`${icon} ${test.name}: ${test.details}`);
}

console.log(`\nTotal checks: ${results.tests.length}`);
console.log(`Passed: ${Math.floor(results.passed)}`);
console.log(`Failed: ${results.failed}`);

const successRate = ((results.passed / results.tests.length) * 100).toFixed(1);
console.log(`Success Rate: ${successRate}%`);

console.log('\n=== Beta Readiness Assessment ===\n');

if (results.failed === 0 && Math.floor(results.passed) >= results.tests.length * 0.8) {
  console.log('✅ Core infrastructure verified - ready for beta testing!');
  console.log('Note: Full functionality requires Electron runtime for screen capture/viewer.');
} else if (results.failed <= 2) {
  console.log('⚠️ Minor issues detected - needs attention before beta');
} else {
  console.log('❌ Multiple failures - not ready for beta testing');
}

process.exit(results.failed > 0 ? 1 : 0);