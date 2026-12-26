// Comprehensive Test Script for Skydive Parity Features
// Tests screen capture, viewer overlay, audio recording, and debug logging

const { app } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

console.log('=== OpenSky Skydive Parity Feature Test Suite ===\n');

app.whenReady().then(async () => {
  console.log('[TEST] Electron app ready\n');
  
  const results = {
    passed: 0,
    failed: 0,
    skipped: 0,
    tests: []
  };

  // Test 1: Debug Logger
  console.log('[TEST 1] Debug Logger...');
  try {
    const debugLogPath = path.join(process.env.APPDATA || process.env.HOME, 'OpenSky', 'opensky-debug.log');
    
    if (fs.existsSync(debugLogPath)) {
      const size = fs.statSync(debugLogPath).size;
      const content = fs.readFileSync(debugLogPath, 'utf8');
      const lines = content.trim().split('\n').length;
      
      results.tests.push({
        name: 'Debug Logger',
        status: 'PASS',
        details: `Log exists (${size} bytes, ${lines} entries)`
      });
      results.passed++;
    } else {
      results.tests.push({
        name: 'Debug Logger',
        status: 'FAIL',
        details: 'Log file not found'
      });
      results.failed++;
    }
  } catch (error) {
    results.tests.push({
      name: 'Debug Logger',
      status: 'FAIL',
      details: error.message
    });
    results.failed++;
  }

  // Test 2: Screen Capture Module
  console.log('[TEST 2] Screen Capture Module...');
  try {
    const { ScreenCapture } = require('../app/screen-capture');
    
    const available = await ScreenCapture.isAvailable();
    
    if (available) {
      results.tests.push({
        name: 'Screen Capture',
        status: 'PASS',
        details: 'Screen capture is available on this system'
      });
      results.passed++;
      
      // Try capturing a single frame
      const capture = new ScreenCapture(process.env.APPDATA || process.env.HOME);
      const frameData = await capture.captureFrame();
      
      if (frameData && frameData.length > 0) {
        results.tests.push({
          name: 'Screen Frame Capture',
          status: 'PASS',
          details: `Captured frame (${frameData.length} bytes base64)`
        });
        results.passed++;
      } else {
        results.tests.push({
          name: 'Screen Frame Capture',
          status: 'FAIL',
          details: 'No frame data returned'
        });
        results.failed++;
      }
    } else {
      results.tests.push({
        name: 'Screen Capture',
        status: 'SKIP',
        details: 'Screen capture not available (VM/remote desktop?)'
      });
      results.skipped++;
    }
  } catch (error) {
    results.tests.push({
      name: 'Screen Capture',
      status: 'FAIL',
      details: error.message
    });
    results.failed++;
  }

  // Test 3: Screen Viewer Overlay
  console.log('[TEST 3] Screen Viewer Overlay...');
  try {
    const { getScreenViewer } = require('../app/screen-viewer');
    
    const viewer = getScreenViewer();
    
    if (viewer && typeof viewer.show === 'function') {
      results.tests.push({
        name: 'Screen Viewer',
        status: 'PASS',
        details: 'Screen viewer module loaded and ready'
      });
      results.passed++;
      
      // Note: Actually showing the overlay would require GUI interaction
      // We're just verifying the module loads correctly
    } else {
      results.tests.push({
        name: 'Screen Viewer',
        status: 'FAIL',
        details: 'Screen viewer not properly initialized'
      });
      results.failed++;
    }
  } catch (error) {
    results.tests.push({
      name: 'Screen Viewer',
      status: 'FAIL',
      details: error.message
    });
    results.failed++;
  }

  // Test 4: Audio Recorder
  console.log('[TEST 4] Audio Recorder...');
  try {
    const { getAudioRecorder } = require('../app/audio-recorder');
    
    const recorder = getAudioRecorder();
    
    if (recorder && typeof recorder.start === 'function') {
      results.tests.push({
        name: 'Audio Recorder',
        status: 'PASS',
        details: 'Audio recorder module loaded (placeholder implementation)'
      });
      results.passed++;
      
      // Check availability
      const available = await recorder.constructor.isAvailable();
      
      if (available) {
        results.tests.push({
          name: 'Audio Recording Available',
          status: 'PASS',
          details: 'Audio recording appears to be available'
        });
        results.passed++;
      } else {
        results.tests.push({
          name: 'Audio Recording Available',
          status: 'SKIP',
          details: 'Audio recording not available or placeholder only'
        });
        results.skipped++;
      }
    } else {
      results.tests.push({
        name: 'Audio Recorder',
        status: 'FAIL',
        details: 'Audio recorder not properly initialized'
      });
      results.failed++;
    }
  } catch (error) {
    results.tests.push({
      name: 'Audio Recorder',
      status: 'FAIL',
      details: error.message
    });
    results.failed++;
  }

  // Test 5: IPC Handlers Registration
  console.log('[TEST 5] IPC Handlers...');
  try {
    const mainContent = fs.readFileSync(path.join(__dirname, '../app/main.js'), 'utf8');
    
    const handlers = [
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
    
    let registered = 0;
    for (const handler of handlers) {
      if (mainContent.includes(`handle("${handler}"`)) {
        registered++;
      }
    }
    
    results.tests.push({
      name: 'IPC Handlers',
      status: registered === handlers.length ? 'PASS' : 'PARTIAL',
      details: `${registered}/${handlers.length} handlers found in main.js`
    });
    
    if (registered === handlers.length) {
      results.passed++;
    } else {
      results.failed++;
    }
  } catch (error) {
    results.tests.push({
      name: 'IPC Handlers',
      status: 'FAIL',
      details: error.message
    });
    results.failed++;
  }

  // Print Summary
  console.log('\n=== Test Results Summary ===\n');
  
  for (const test of results.tests) {
    const icon = test.status === 'PASS' ? '✅' : 
                 test.status === 'FAIL' ? '❌' : 
                 test.status === 'SKIP' ? '⚠️' : '🔄';
    
    console.log(`${icon} ${test.name}: ${test.details}`);
  }
  
  console.log(`\nTotal: ${results.tests.length} tests`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}`);
  console.log(`Skipped: ${results.skipped}`);
  
  const successRate = ((results.passed / (results.passed + results.failed)) * 100).toFixed(1);
  console.log(`Success Rate: ${successRate}%`);
  
  console.log('\n=== Beta Readiness Assessment ===\n');
  
  if (results.failed === 0) {
    console.log('✅ All tests passed - ready for beta testing!');
  } else if (results.failed <= 2) {
    console.log('⚠️ Minor issues detected - needs attention before beta');
  } else {
    console.log('❌ Multiple failures - not ready for beta testing');
  }
  
  app.exit(results.failed > 0 ? 1 : 0);
  
}).catch(error => {
  console.error('[TEST] Fatal error:', error);
  app.exit(1);
});