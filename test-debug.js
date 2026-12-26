
const { DebugLogger } = require('./app/debug-logger');
const path = require('path');

// Test with a temporary directory
const testDataDir = path.join(process.cwd(), 'test-debug-output');

console.log('Testing DebugLogger...');
console.log('Test data directory:', testDataDir);

// Create test directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync(testDataDir)) {
    fs.mkdirSync(testDataDir, { recursive: true });
}

const logger = new DebugLogger(testDataDir);
console.log('Logger created');
console.log('Log file path:', logger.logFile);

// Enable logging
logger.enable();
console.log('Logging enabled');

// Log some test messages
logger.log('Test message 1', { test: 'data1' });
logger.log('Test message 2');
logger.log('Test message 3', { test: 'data3' });

// Flush to ensure it's written
logger.flush();

console.log('Logs flushed');

// Check if file was created
const logFile = logger.logFile;
if (fs.existsSync(logFile)) {
    const content = fs.readFileSync(logFile, 'utf8');
    console.log('\n✅ Log file created successfully!');
    console.log('Content:');
    console.log(content);
} else {
    console.log('\n❌ Log file was NOT created');
}
