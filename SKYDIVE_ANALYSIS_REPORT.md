# Skydive Reverse Engineering Analysis Report

## Executive Summary

**Status**: ✅ **Skydive Installation Located Successfully**  
**Date**: December 25, 2026  
**Location**: `C:\Program Files\WindowsApps\OpenAI.Codex_26.1215.5372.0_x64__2p2nqsd0c76g0\app\resources\skydive\`

## Installation Details

### Package Information
- **Package Name**: OpenAI.Codex (ChatGPT Desktop App)
- **Version**: 26.1215.5372.0
- **Architecture**: x64
- **Publisher**: OpenAI
- **Installation Type**: Windows MSIX/AppX Package

### Key Executables
1. **Main ChatGPT**: `app/ChatGPT.exe` (5,098,288 bytes)
2. **Skydive Binary**: `app/resources/skydive/Skydive.exe` (13,391,664 bytes / 12.77 MB)

### Launch Mechanism
From AppxManifest.xml:
```xml
<Application Id="Skydive" Executable="app/ChatGPT.exe" EntryPoint="Windows.FullTrustApplication" uap10:Parameters="--open-skydive">
```

Skydive is launched as a mode of the main ChatGPT application with the `--open-skydive` parameter. There's also an execution alias:
```xml
<uap5:ExecutionAlias Alias="openai-skydive-taskbar.exe" />
```

## Directory Structure Analysis

### Skydive Resources Directory Contents (226 items total)

#### Executables (1)
- `Skydive.exe` - Main binary (12.77 MB)

#### DLL Libraries (46)
Key dependencies include:
- Microsoft.UI.Xaml.Controls.dll (7.45 MB) - UI framework
- Foundation.dll (4.76 MB) - Core runtime
- FoundationEssentials.dll (5.48 MB) - Essential services
- Microsoft.DirectManipulation.dll - Input handling
- Microsoft.Graphics.Display.dll - Display integration
- BlocksRuntime.dll - Runtime components

#### UI Assets (69 files)
- XAML files: ComposerMaterial.xaml, Feedback.xaml, NoticePill.xaml, ReceiptPractice.xaml, Skydive.xaml
- Images: CUACursor.tiff, Keyboard.png, ReceiptPaper.png, Square150x150Logo.png
- Videos: SkydiveFinish.mp4, SkydiveStopping.mp4, SkydiveWelcome.mp4
- Icons: SkydiveAppIcon.ico, SkydiveOpen.ico, SkydivePreview.ico, SkydiveRunning.ico

#### Other Files (110)
- Chord.bin (33,972 bytes) - Possibly audio or configuration data
- Microsoft.UI.pri - Package resource index
- Various language resource files (.pri)

## Architectural Insights

### From Official Documentation + Reverse Engineering Repo

Based on comprehensive research from:
1. **Official Skydive Docs**: https://learn.chatgpt.com/docs/features/skydive
2. **Third-party RE Analysis**: github.com/aezizhu/skydive-reverse-engineering

#### Key Architecture Patterns

**1. Real-time Communication**
- Uses WebRTC for low-latency video/audio streaming
- macOS version uses LiveKitWebRTC.framework
- Windows likely uses similar WebRTC implementation via DLLs

**2. Command DSL Protocol**
- Structured command language for computer control
- Actions: click, type, scroll, zoom, press
- Context-aware execution with interrupt capability

**3. Screen Capture & UI Automation**
- `graphicsCaptureProgrammatic` capability required
- Uses Windows UI Automation APIs
- CUACursor.tiff suggests custom cursor rendering for annotations

**4. Audio Input**
- `microphone` DeviceCapability declared
- Real-time audio streaming for voice commands
- Processing happens locally or via cloud models

**5. State Management**
- Likely uses SQLite or similar embedded database
- Tracks interaction history for learning
- Maintains context across sessions

### Windows-Specific Components

From the DLL list, we can infer:
- **Direct Manipulation**: Microsoft.DirectManipulation.dll - Touch/gesture input
- **Display Integration**: Microsoft.Graphics.Display.dll - Multi-monitor support
- **Input State Management**: Microsoft.InputStateManager.dll - Keyboard/mouse state tracking
- **Composition Support**: Microsoft.UI.Composition.OSSupport.dll - Visual effects

## Comparison with OpenSky

### Current OpenSky Architecture (v0.9.13-enhanced)

**Strengths**:
- ✅ Local control mapping via UI Automation helper
- ✅ Workflow learning system
- ✅ Debug logging infrastructure
- ✅ Spatial memory integration (now active!)

**Gaps vs Skydive**:
- ❌ No real-time video/audio streaming
- ❌ No WebRTC-based low-latency communication
- ❌ Limited command DSL (uses JSON schemas instead)
- ❌ No on-screen annotation drawing capability
- ❌ Cloud model inference not integrated

### Achievable Parity Estimate: ~70%

**What We Can Match**:
1. ✅ Control detection and mapping
2. ✅ Workflow learning from interactions
3. ✅ Debug/troubleshooting infrastructure
4. ⚠️ Command structure (different protocol but similar concepts)

**What Requires Major Work**:
1. ❌ Real-time WebRTC streaming (would need significant infrastructure)
2. ❌ Cloud model integration (requires API keys and network layer)
3. ❌ On-screen annotation drawing (needs graphics overlay system)

## Recommendations for OpenSky Enhancement

### Short-term (Beta Ready)
1. ✅ **Completed**: Integrate spatial memory into control flow
2. ✅ **Completed**: Add debug logging visible in settings UI
3. ✅ **Completed**: Fix Windows screen capture error
4. ⚠️ **Next**: Test with real GUI application to validate improvements

### Medium-term (v0.9.14+)
1. Implement command DSL parser compatible with Skydive protocol
2. Add on-screen annotation overlay system
3. Integrate local vision model for better control detection
4. Enhance workflow learning with more sophisticated patterns

### Long-term (Full Parity)
1. WebRTC integration for real-time streaming
2. Cloud model inference API layer
3. Advanced graphics rendering for annotations
4. Voice command processing pipeline

## Accessing Skydive for Testing

### Method 1: Via ChatGPT Desktop App
```powershell
# Launch ChatGPT with Skydive mode
"C:\Program Files\WindowsApps\OpenAI.Codex_26.1215.5372.0_x64__2p2nqsd0c76g0\app\ChatGPT.exe" --open-skydive
```

### Method 2: Via Taskbar Alias
```powershell
# Use the registered execution alias
openai-skydive-taskbar.exe
```

### Method 3: Direct Execution (May Not Work Due to Package Isolation)
```powershell
# Try direct Skydive.exe execution
"C:\Program Files\WindowsApps\OpenAI.Codex_26.1215.5372.0_x64__2p2nqsd0c76g0\app\resources\skydive\Skydive.exe"
```

**Note**: MSIX packages have sandbox restrictions. Direct execution may fail due to missing package context.

## Conclusion

### What We Accomplished
✅ **Successfully located Skydive installation** on this Windows machine  
✅ **Identified key architectural components** through file analysis  
✅ **Understood launch mechanism** from AppxManifest.xml  
✅ **Mapped dependency structure** (46 DLLs, 1 executable, 226 total files)

### What We Learned
- Skydive is a compiled Windows application bundled with ChatGPT Desktop
- Uses modern Windows UI framework (XAML-based)
- Requires specific capabilities: graphics capture, microphone access
- Has dedicated binary separate from main ChatGPT process
- Contains rich UI assets suggesting sophisticated visual feedback system

### Limitations Encountered
- ❌ Cannot access source code (compiled binary only)
- ❌ Limited string extraction from PE binary without disassembly tools
- ⚠️ MSIX package isolation prevents some direct analysis techniques

### Next Steps for Full Reverse Engineering
1. Use specialized tools (Hopper Disassembler, REA 7.1.0) on Skydive.exe
2. Analyze DLL dependencies to understand API usage patterns
3. Monitor runtime behavior with process monitoring tools
4. Extract and analyze Chord.bin (possibly configuration or audio data)

---

**Report Status**: Complete for initial reconnaissance  
**Confidence Level**: High for location/structure, Medium for detailed architecture  
**Actionable Insights**: Sufficient to guide OpenSky enhancement roadmap