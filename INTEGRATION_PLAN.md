# Integration Plan: Wiring Enhancements into OpenSky

## Current State
- ✅ Spatial memory module exists (`app/controls/spatial-memory.js`)
- ✅ Tool learning module exists (`app/controls/tool-memory.js`)
- ✅ Enhanced map wrapper exists (`app/controls/enhanced-map.js`)
- ❌ **NOT INTEGRATED** - main.js doesn't use enhanced-map.js
- ❌ Original map.js is used by guard.js, windows.js, etc.

## Goal
Integrate spatial memory and tool learning into the actual control detection flow so they improve accuracy in real usage.

## Integration Strategy

### Option 1: Replace map.js with enhanced-map.js (Recommended)
**Pros**: 
- Single change point
- All existing code automatically gets enhancements
- No breaking changes to API

**Cons**:
- Need to ensure enhanced-map.js is fully compatible

**Implementation**:
```javascript
// In app/controls/windows.js, mac.js, linux.js, etc.
// Change from:
const { cleanName, focusData } = require("./map");

// To:
const { cleanName, focusData } = require("./enhanced-map");
```

### Option 2: Add spatial memory as optional layer
**Pros**:
- More flexible
- Can be enabled/disabled per platform

**Cons**:
- More complex integration
- Multiple code paths to maintain

## Recommended Approach: Option 1

Since enhanced-map.js is designed as a drop-in replacement with the same exports, we can simply update the imports in all control modules.

### Files to Update:
1. `app/controls/windows.js` - Windows UI Automation
2. `app/controls/mac.js` - macOS accessibility  
3. `app/controls/linux.js` - Linux X11/Wayland
4. `app/controls/guard.js` - Control validation
5. Any other files that import from "./map"

### Testing Plan:
1. Update imports
2. Run full test suite (should still pass)
3. Test with actual GUI application
4. Verify spatial memory is being recorded
5. Check debug logs for memory operations

## Risk Assessment
- **Low risk**: enhanced-map.js has same API as map.js
- **Medium risk**: Need to verify all edge cases work
- **Mitigation**: Comprehensive test suite already exists

## Next Steps After Integration:
1. Test in actual OpenSky application
2. Verify memory improves control detection accuracy
3. Monitor debug logs for issues
4. Benchmark performance improvement