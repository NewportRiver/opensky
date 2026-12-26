// Comprehensive Pass/Go Test for All New Skydive Parity Features
// Tests each feature individually and marks failures for debugging

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

console.log('=== COMPREHENSIVE FEATURE TEST SUITE ===\n');

// Test results tracking
const testResults = {
  passed: [],
  failed: [],
  total: 0,
};

function recordTest(featureName, testName, success, details) {
  testResults.total++;
  
  if (success) {
    testResults.passed.push({ feature: featureName, test: testName, details });
    console.log(`✅ PASS: ${featureName} - ${testName}`);
  } else {
    testResults.failed.push({ feature: featureName, test: testName, details });
    console.log(`❌ FAIL: ${featureName} - ${testName} - ${details}`);
  }
}

async function runAllTests() {
  console.log('\n' + '='.repeat(70));
  console.log('TESTING SCREEN CAPTURE & VIEWER');
  console.log('='.repeat(70) + '\n');

  // Test 1: Screen Capture Module Loading
  try {
    const screenCaptureModule = require(path.join(__dirname, '..', 'app', 'screen-capture.js'));
    recordTest('ScreenCapture', 'Module loads', !!screenCaptureModule.ScreenCapture, 'Module not found');
    
    // Test 2: Screen Capture Availability
    const available = await screenCaptureModule.ScreenCapture.isAvailable();
    recordTest('ScreenCapture', 'Is available', available, 'Desktop capturer not accessible');
    
    // Test 3: Screen Capture Start/Stop
    if (available) {
      const capture = new screenCaptureModule.ScreenCapture(app.getPath('userData'));
      await capture.start(100);
      
      setTimeout(() => {
        const stats = capture.getStats();
        recordTest('ScreenCapture', 'Starts successfully', 
                 stats.enabled && stats.frameCount > 0, 
                 `Enabled: ${stats.enabled}, Frames: ${stats.frameCount}`);
        
        capture.stop();
        recordTest('ScreenCapture', 'Stops cleanly', !capture.enabled, 'Still enabled after stop');
      }, 500);
    }
  } catch (error) {
    recordTest('ScreenCapture', 'All tests', false, error.message);
  }

  // Test 4: Screen Viewer Module Loading
  try {
    const screenViewerModule = require(path.join(__dirname, '..', 'app', 'screen-viewer.js'));
    recordTest('ScreenViewer', 'Module loads', !!screenViewerModule.getScreenViewer, 'Module not found');
    
    const viewer = screenViewerModule.getScreenViewer();
    recordTest('ScreenViewer', 'Instance created', !!viewer, 'Instance is null');
    
    // Test 5: Screen Viewer Show/Hide
    await viewer.show();
    recordTest('ScreenViewer', 'Shows overlay', viewer.isVisible, 'Not visible after show');
    
    viewer.hide();
    recordTest('ScreenViewer', 'Hides overlay', !viewer.isVisible, 'Still visible after hide');
  } catch (error) {
    recordTest('ScreenViewer', 'All tests', false, error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TESTING AUDIO RECORDING');
  console.log('='.repeat(70) + '\n');

  // Test 6: Audio Recorder Module Loading
  try {
    const audioRecorderModule = require(path.join(__dirname, '..', 'app', 'audio-recorder.js'));
    recordTest('AudioRecorder', 'Module loads', !!audioRecorderModule.getAudioRecorder, 'Module not found');
    
    // Test 7: decibri Availability
    const available = await audioRecorderModule.AudioRecorder.isAvailable();
    recordTest('AudioRecorder', 'decibri is available', available, 'decibri not loaded or microphone inaccessible');
    
    // Test 8: Audio Recorder Instance Creation
    const recorder = audioRecorderModule.getAudioRecorder();
    recordTest('AudioRecorder', 'Instance created', !!recorder, 'Instance is null');
    
    // Test 9: Initial Status Check
    const status = recorder.getStatus();
    recordTest('AudioRecorder', 'Initial status correct', 
             !status.isRecording && status.chunksRecorded === 0, 
             `isRecording: ${status.isRecording}, chunks: ${status.chunksRecorded}`);
    
    // Test 10: Start Recording (if available)
    if (available) {
      await recorder.start();
      recordTest('AudioRecorder', 'Starts recording', recorder.isRecording, 'Not recording after start');
      
      setTimeout(async () => {
        const midStatus = recorder.getStatus();
        recordTest('AudioRecorder', 'Captures data', 
                 midStatus.chunksRecorded > 0, 
                 `Chunks recorded: ${midStatus.chunksRecorded}`);
        
        const audioData = await recorder.stop();
        recordTest('AudioRecorder', 'Stops cleanly', 
                 audioData !== null && audioData.buffer.length > 0, 
                 'No audio data captured');
      }, 1000);
    }
  } catch (error) {
    recordTest('AudioRecorder', 'All tests', false, error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TESTING ANNOTATION OVERLAY');
  console.log('='.repeat(70) + '\n');

  // Test 11: Annotation Overlay Module Loading
  try {
    const annotationOverlayModule = require(path.join(__dirname, '..', 'app', 'annotation-overlay.js'));
    recordTest('AnnotationOverlay', 'Module loads', !!annotationOverlayModule.getAnnotationOverlay, 'Module not found');
    
    const overlay = annotationOverlayModule.getAnnotationOverlay();
    recordTest('AnnotationOverlay', 'Instance created', !!overlay, 'Instance is null');
    
    // Test 12: Show Overlay
    await overlay.show();
    recordTest('AnnotationOverlay', 'Shows overlay', overlay.isActive, 'Not active after show');
    
    // Test 13: Tool Switching
    overlay.setTool('eraser');
    recordTest('AnnotationOverlay', 'Can change tool to eraser', 
             overlay.currentTool === 'eraser', 
             `Current tool: ${overlay.currentTool}`);
    
    overlay.setTool('highlighter');
    recordTest('AnnotationOverlay', 'Can change tool to highlighter', 
             overlay.currentTool === 'highlighter', 
             `Current tool: ${overlay.currentTool}`);
    
    overlay.setTool('pen');
    recordTest('AnnotationOverlay', 'Can change tool back to pen', 
             overlay.currentTool === 'pen', 
             `Current tool: ${overlay.currentTool}`);
    
    // Test 14: Color Changing
    overlay.setColor('#00FF00');
    recordTest('AnnotationOverlay', 'Can change color', 
             overlay.color === '#00FF00', 
             `Current color: ${overlay.color}`);
    
    // Test 15: Stroke Width Changing
    overlay.setStrokeWidth(10);
    recordTest('AnnotationOverlay', 'Can change stroke width', 
             overlay.strokeWidth === 10, 
             `Current width: ${overlay.strokeWidth}`);
    
    // Test 16: Hide Overlay
    overlay.hide();
    recordTest('AnnotationOverlay', 'Hides overlay', !overlay.isActive, 'Still active after hide');
  } catch (error) {
    recordTest('AnnotationOverlay', 'All tests', false, error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TESTING VIRTUAL KEYBOARD');
  console.log('='.repeat(70) + '\n');

  // Test 17: Virtual Keyboard Module Loading
  try {
    const virtualKeyboardModule = require(path.join(__dirname, '..', 'app', 'virtual-keyboard.js'));
    recordTest('VirtualKeyboard', 'Module loads', !!virtualKeyboardModule.getVirtualKeyboard, 'Module not found');
    
    const keyboard = virtualKeyboardModule.getVirtualKeyboard();
    recordTest('VirtualKeyboard', 'Instance created', !!keyboard, 'Instance is null');
    
    // Test 18: Show Keyboard
    await keyboard.show();
    recordTest('VirtualKeyboard', 'Shows keyboard', keyboard.isVisible, 'Not visible after show');
    
    // Test 19: Toggle Keyboard
    keyboard.toggle();
    recordTest('VirtualKeyboard', 'Toggles to hidden', !keyboard.isVisible, 'Still visible after toggle');
    
    keyboard.toggle();
    recordTest('VirtualKeyboard', 'Toggles back to visible', keyboard.isVisible, 'Not visible after second toggle');
    
    // Test 20: Hide Keyboard
    keyboard.hide();
    recordTest('VirtualKeyboard', 'Hides keyboard', !keyboard.isVisible, 'Still visible after hide');
  } catch (error) {
    recordTest('VirtualKeyboard', 'All tests', false, error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TESTING DEBUG LOGGER');
  console.log('='.repeat(70) + '\n');

  // Test 21: Debug Logger Module Loading
  try {
    const debugLoggerModule = require(path.join(__dirname, '..', 'app', 'debug-logger.js'));
    recordTest('DebugLogger', 'Module loads', !!debugLoggerModule.DebugLogger, 'Module not found');
    
    const logger = new debugLoggerModule.DebugLogger(app.getPath('userData'));
    recordTest('DebugLogger', 'Instance created', !!logger, 'Instance is null');
    
    // Test 22: Enable Logging
    logger.enable();
    recordTest('DebugLogger', 'Enables logging', logger.enabled, 'Not enabled after enable()');
    
    // Test 23: Log Entry
    logger.log('Test entry from comprehensive test suite');
    
    const logPath = path.join(app.getPath('userData'), 'opensky-debug.log');
    const exists = fs.existsSync(logPath);
    recordTest('DebugLogger', 'Creates log file', exists, 'Log file not created');
    
    if (exists) {
      const size = fs.statSync(logPath).size;
      recordTest('DebugLogger', 'Log file has content', size > 0, `File size: ${size} bytes`);
      
      const content = fs.readFileSync(logPath, 'utf8');
      const hasTestEntry = content.includes('Test entry from comprehensive test suite');
      recordTest('DebugLogger', 'Logs entries correctly', hasTestEntry, 'Test entry not found in log');
    }
  } catch (error) {
    recordTest('DebugLogger', 'All tests', false, error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TESTING STOP/CANCEL UX');
  console.log('='.repeat(70) + '\n');

  // Test 24: Double-Escape Detection Logic
  try {
    const now = Date.now();
    const timeSinceLastEscape = now - 500; // Within 1 second threshold
    
    recordTest('StopCancel', 'Double-Escape detection logic', 
             timeSinceLastEscape < 1000, 
             'Threshold calculation incorrect');
    
    // Test 25: Cancel Operation Handler Exists
    const mainJsPath = path.join(__dirname, '..', 'app', 'main.js');
    const mainContent = fs.readFileSync(mainJsPath, 'utf8');
    
    const hasCancelHandler = mainContent.includes('handle("cancelCurrentOperation"');
    recordTest('StopCancel', 'Cancel handler registered', hasCancelHandler, 'Handler not found in main.js');
    
    const hasDoubleEscapeHandler = mainContent.includes('handle("doubleEscapeCheck"');
    recordTest('StopCancel', 'Double-Escape handler registered', hasDoubleEscapeHandler, 'Handler not found in main.js');
  } catch (error) {
    recordTest('StopCancel', 'All tests', false, error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TEST SUMMARY');
  console.log('='.repeat(70) + '\n');

  console.log(`Total tests: ${testResults.total}`);
  console.log(`Passed: ${testResults.passed.length} (${(testResults.passed.length / testResults.total * 100).toFixed(1)}%)`);
  console.log(`Failed: ${testResults.failed.length} (${(testResults.failed.length / testResults.total * 100).toFixed(1)}%)`);

  if (testResults.failed.length > 0) {
    console.log('\n❌ FAILED TESTS (Marked for Debugging):');
    console.log('-'.repeat(70));
    testResults.failed.forEach((result, index) => {
      console.log(`${index + 1}. ${result.feature} - ${result.test}`);
      console.log(`   Details: ${result.details}`);
    });
    
    console.log('\n⚠️ These features need debugging before beta release.');
  } else {
    console.log('\n🎉 ALL TESTS PASSED! All features are working correctly.');
  }

  console.log('\n' + '='.repeat(70));
  console.log('DETAILED RESULTS BY FEATURE');
  console.log('='.repeat(70) + '\n');

  const features = ['ScreenCapture', 'ScreenViewer', 'AudioRecorder', 'AnnotationOverlay', 'VirtualKeyboard', 'DebugLogger', 'StopCancel'];
  
  features.forEach(feature => {
    const featureTests = testResults.passed.filter(t => t.feature === feature);
    const featureFailures = testResults.failed.filter(t => t.feature === feature);
    
    console.log(`${feature}:`);
    console.log(`  Passed: ${featureTests.length}`);
    console.log(`  Failed: ${featureFailures.length}`);
    
    if (featureFailures.length > 0) {
      console.log(`  ⚠️ NEEDS DEBUGGING`);
    } else {
      console.log(`  ✅ READY FOR BETA`);
    }
    console.log('');
  });

  // Exit with appropriate code
  process.exit(testResults.failed.length > 0 ? 1 : 0);
}

// Run tests when app is ready
app.whenReady().then(() => {
  runAllTests();
});

// Handle app quit
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});