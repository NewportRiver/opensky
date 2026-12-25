// Diagnostic script to check debug logger initialization
const fs = require('fs');
const path = require('path');

console.log('=== OpenSky Debug Logger Diagnostic ===\n');

// Check preferences file
const prefsPath = path.join(process.env.APPDATA || process.env.LOCALAPPDATA, 'Opensky', 'preferences.json');
console.log('Preferences path:', prefsPath);

if (fs.existsSync(prefsPath)) {
    const prefs = JSON.parse(fs.readFileSync(prefsPath, 'utf8'));
    console.log('\nCurrent preferences:');
    console.log(JSON.stringify(prefs, null, 2));
    
    console.log('\nEnhancement flags:');
    console.log('  debugLogging:', prefs.debugLogging);
    console.log('  spatialMemory:', prefs.spatialMemory);
    console.log('  toolLearning:', prefs.toolLearning);
} else {
    console.log('❌ Preferences file not found at:', prefsPath);
}

// Check for debug log files
const userDataPaths = [
    path.join(process.env.APPDATA || '', 'Opensky'),
    path.join(process.env.APPDATA || '', 'OpenSky'),
];

console.log('\nChecking for debug logs in:');
for (const dir of userDataPaths) {
    console.log('  ', dir);
    
    if (fs.existsSync(dir)) {
        const logFile = path.join(dir, 'opensky-debug.log');
        
        if (fs.existsSync(logFile)) {
            const stats = fs.statSync(logFile);
            console.log('    ✅ FOUND:', logFile);
            console.log('       Size:', stats.size, 'bytes');
            console.log('       Modified:', stats.mtime.toISOString());
            
            const content = fs.readFileSync(logFile, 'utf8');
            const lines = content.split('\n').filter(l => l.trim());
            console.log('       Lines:', lines.length);
        } else {
            console.log('    ❌ No opensky-debug.log here');
        }
    } else {
        console.log('    (Directory does not exist)');
    }
}

console.log('\n=== Analysis ===');
console.log('If preferences show debugLogging=true but no log file exists,');
console.log('then the initialization code in main.js is not executing properly.');