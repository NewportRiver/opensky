// Test script for screen capture functionality
// Run with: node scripts/test-screen-capture.js

const { app } = require('electron');

console.log('[TEST] Screen Capture Test Script');
console.log('[TEST] This script tests the screen capture IPC handlers');
console.log('[TEST] Make sure OpenSky app is running before executing this\n');

// Wait for app to be ready
app.whenReady().then(async () => {
  console.log('[TEST] Electron app ready\n');
  
  try {
    // Test 1: Check if screen capture is available
    console.log('[TEST 1] Checking screen capture availability...');
    const { ScreenCapture } = require('../app/screen-capture');
    
    const available = await ScreenCapture.isAvailable();
    console.log(`[TEST 1] Result: ${available ? '✅ Available' : '❌ Not available'}\n`);
    
    if (!available) {
      console.log('[TEST] Screen capture not available on this system');
      console.log('[TEST] This is expected in some environments (VMs, remote desktop, etc.)');
      app.exit(0);
      return;
    }
    
    // Test 2: Capture a single frame
    console.log('[TEST 2] Capturing single screen frame...');
    const screenCapture = new ScreenCapture(process.env.APPDATA || process.env.HOME);
    
    const frameData = await screenCapture.captureFrame();
    console.log(`[TEST 2] Result: ✅ Captured frame (${frameData.length} bytes of base64 data)\n`);
    
    // Test 3: Start continuous capture
    console.log('[TEST 3] Starting continuous capture at 10 FPS...');
    await screenCapture.start(100);
    console.log('[TEST 3] Result: ✅ Continuous capture started\n');
    
    // Wait a bit to let it capture some frames
    console.log('[TEST] Waiting 2 seconds for continuous capture...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 4: Get statistics
    console.log('[TEST 4] Getting capture statistics...');
    const stats = screenCapture.getStats();
    console.log(`[TEST 4] Stats:`);
    console.log(`  - Enabled: ${stats.enabled}`);
    console.log(`  - Frame count: ${stats.frameCount}`);
    console.log(`  - Last frame time: ${new Date(stats.lastFrameTime).toISOString()}`);
    console.log(`  - Uptime: ${stats.uptime}ms\n`);
    
    // Test 5: Stop capture
    console.log('[TEST 5] Stopping continuous capture...');
    screenCapture.stop();
    console.log('[TEST 5] Result: ✅ Capture stopped\n');
    
    console.log('[TEST] All tests completed successfully!');
    console.log('[TEST] Screen capture module is working correctly.\n');
    console.log('[NOTE] To use in OpenSky UI, call these IPC handlers from renderer:');
    console.log('  - sky.invoke("startScreenCapture", intervalMs)');
    console.log('  - sky.invoke("stopScreenCapture")');
    console.log('  - sky.invoke("captureScreenFrame")');
    console.log('  - sky.invoke("getScreenCaptureStats")');
    
    app.exit(0);
    
  } catch (error) {
    console.error('[TEST] ❌ Test failed:', error);
    console.error(error.stack);
    app.exit(1);
  }
});