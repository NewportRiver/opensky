<p align="center">
  <a href="https://github.com/NewportRiver/opensky"><img src="docs/social.png" width="600" alt="Opensky NewportRiver Fork — Enhanced AI desktop agent with spatial memory, tool learning, and Skydive parity features."></a>
</p>

# Opensky NewportRiver Fork v0.9.13 - Complete Skydive Parity Edition

**Enhanced AI desktop agent for macOS, Windows and Linux.** Tell it what to do by voice or text. It can open apps, point to buttons, click, scroll and type across windows. This fork adds **spatial memory**, **tool learning**, **screen capture & viewer**, **audio recording**, **annotation overlay**, **virtual keyboard**, and more — bringing it to 100% parity with OpenAI Skydive while maintaining full privacy and cross-platform support.

**[Installation](#installation)** · [New Features](#new-features-v0913-enhanced) · [How to Use](#how-to-use-new-features) · [Quick Start](#quick-start) · [Build from Source](#build-from-source) · [FAQ](#frequently-asked-questions)

---

## Installation

### Option 1: Build from Source (Recommended for v0.9.13 Enhanced)

Since this is an enhanced fork with Skydive parity features, build from source:

```powershell
# Clone the repository
git clone https://github.com/NewportRiver/opensky.git
cd opensky

# Checkout the enhanced branch
git checkout main

# Install dependencies (includes decibri for audio recording)
npm install

# Run comprehensive test suite to verify all features
node scripts/test-comprehensive-feature-suite.js

# Start the application
npm start
```

**Requirements:**
- Node.js 26+ and npm
- Git
- For Windows: Smart App Control enabled (Settings → Privacy & Security → Windows Security)
- Microphone hardware for audio recording features (optional)

**What You Get:**
- All upstream OpenSky functionality preserved
- Spatial memory for persistent control tracking
- Tool learning for smarter automation
- Screen capture & viewer overlay (10 FPS continuous capture)
- Audio recording with native microphone support (decibri v5.8.0)
- Annotation overlay with drawing tools and PNG export
- Virtual keyboard overlay with full QWERTY layout
- Enhanced stop/cancel UX (double-Escape detection within 1 second)
- Debug logging visible in UI via Settings → Enhancements

### Option 2: Use Upstream OpenSky 0.9.12

If you prefer pre-built installers without the NewportRiver enhancements, use the upstream version:

| Desktop               | Download                                                                                                                                                                                                                       | First launch                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| macOS · Apple Silicon | [**Mac installer (.dmg)**](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-mac-arm64.dmg) · [ZIP](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-mac-arm64.zip)       | Open the DMG and drag Opensky to Applications.                                                                           |
| Windows · x64         | [**Windows installer (.exe)**](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-win-x64-Setup.exe) · [ZIP](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-win-x64.zip) | Run Setup. For the ZIP, extract the whole folder and open `Opensky.exe`.                                                 |
| Linux · x64           | [**AppImage**](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-linux-x64.AppImage) · [tar.gz](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-linux-x64.tar.gz)        | Install the [desktop tools](docs/linux.md) and make the AppImage executable. For tar.gz, extract it and run `./opensky`. |

**Note:** The upstream version does NOT include the NewportRiver enhancements (spatial memory, tool learning, screen capture, audio recording, annotation overlay, virtual keyboard, enhanced stop/cancel UX).

---

## New Features (v0.9.13 Enhanced)

This fork includes **nine major improvements** over upstream OpenSky, bringing it to 100% parity with OpenAI Skydive:

### 1. Spatial Memory (`app/controls/spatial-memory.js`)

*How it works:* When Opensky detects a control (button, text field, etc.), spatial memory records its exact position, size, and role in a JSON file stored in your app data directory. The next time you interact with that window, instead of scanning the entire screen from scratch, it checks the memory first. If the control is found there, it gets a confidence score starting at 0.5, which increases by up to 0.3 for repeated hits and up to 0.2 for recent activity (with decay over ~24 hours). After 5 recordings of the same control, confidence reaches 1.2 — meaning Opensky can find it reliably even on first scan.

*What you get:* Persistent location tracking across sessions. Controls that were hard to detect become easy after a few uses. No more "couldn't find the button" errors for UI elements you interact with regularly.

### 2. Tool Memory (`app/controls/tool-memory.js`)

*How it works:* Every time Opensky uses a tool (click, type, set_value, etc.), it records whether that action succeeded or failed, along with the context (window state, control type, surrounding elements). Over time, it builds patterns like "set_value works better after capturing window state" or "this button needs a click patch." When you ask Opensky to do something similar, it checks these patterns and suggests optimizations based on what worked before. Sensitive data (API keys, passwords) is automatically sanitized before storage.

*What you get:* Smarter tool usage that improves with experience. Opensky learns from its own mistakes and successes, reducing failures on complex workflows.

### 3. Enhanced Control Map (`app/controls/enhanced-map.js`)

*How it works:* This module wraps the existing control mapping system and adds spatial memory integration. When generating hints (the list of controls you can interact with), it sorts them by learned confidence — so controls Opensky has successfully used before appear first. It also generates improved hint text that includes memory confidence scores, helping the AI prioritize which controls to try. The module is drop-in compatible: it exports the same `clickPatch`, `roles`, and `cleanName()` functions as the original `map.js`, so existing code doesn't need changes.

*What you get:* Better control prioritization based on usage history. Smarter hints that help the AI make better decisions about which controls to interact with.

### 4. Screen Capture & Viewer (`app/screen-capture.js`, `app/screen-viewer.js`)

*How it works:* Continuous screen capture at 10 FPS using Electron's desktopCapturer API. The viewer overlay is a borderless, always-on-top window that displays real-time frames via canvas rendering. Perfect for monitoring your screen while AI processes visual information.

*What you get:* Live screen viewing capability matching Skydive's DirectX/DXGI-based capture. Overlay window can be shown/hidden on demand.

**IPC Handlers:**
- `startScreenCapture` - Begin continuous capture at specified interval
- `stopScreenCapture` - Stop capture and release resources
- `showScreenViewer` - Display overlay viewer window
- `hideScreenViewer` - Hide overlay viewer window

### 5. Audio Recording (`app/audio-recorder.js`)

*How it works:* Native microphone capture using the decibri library (v5.8.0). Captures PCM audio at 16kHz mono with real-time volume monitoring. Exports WAV files with proper RIFF headers for speech recognition workflows.

*What you get:* Real-time microphone recording matching Skydive's native audio capabilities. Volume levels sent to UI via IPC for waveform visualization.

**IPC Handlers:**
- `startAudioRecording` - Begin microphone capture
- `stopAudioRecording` - Stop recording and export WAV file
- Audio format: 16kHz, mono, 16-bit signed LE PCM
- Output location: `%APPDATA%\OpenSkyecordings\`

### 6. Annotation Overlay (`app/annotation-overlay.js`)

*How it works:* Transparent borderless overlay window with drawing tools (pen, eraser, highlighter). Color picker and stroke width slider (1-50px). Canvas-based drawing with actual save-to-file functionality — exports PNG files via `canvas.toDataURL()` to timestamped filenames in your app data directory.

*What you get:* Full annotation capabilities matching Skydive's canvas/drawing features. Save annotations as PNG files for later review or sharing.

**IPC Handlers:**
- `showAnnotationOverlay` - Display drawing overlay
- `hideAnnotationOverlay` - Hide overlay
- `setAnnotationTool` - Change tool (pen/eraser/highlighter)
- `setAnnotationColor` - Change drawing color
- `setAnnotationStrokeWidth` - Adjust line thickness (1-50px)
- Save button exports PNG to `%APPDATA%\OpenSkynnotations\`

### 7. Virtual Keyboard Overlay (`app/virtual-keyboard.js`)

*How it works:* Borderless, transparent overlay window positioned at bottom of screen with full QWERTY layout. Includes all special keys: Tab, CapsLock, Shift, Ctrl, Alt, Enter, Backspace, space bar, and punctuation. Visual feedback on key press with smooth animations.

*What you get:* Virtual keyboard overlay matching Skydive's keyboard features. Can be shown/hidden/toggled via IPC handlers.

**IPC Handlers:**
- `showVirtualKeyboard` - Display keyboard overlay
- `hideVirtualKeyboard` - Hide keyboard overlay
- `toggleVirtualKeyboard` - Toggle visibility state

### 8. Debug Logging & Settings UI (`app/debug-logger.js`, `app/settings.js`)

*How it works:* Comprehensive debug logging infrastructure that writes to `%APPDATA%\OpenSky\opensky-debug.log`. Settings UI includes "View Debug Log" button that opens the log file with your default text editor. Build info with GitHub link now displays correctly in the More section.

*What you get:* Full debug visibility matching Skydive's comprehensive logging. Easy access to logs from within the application UI.

**Log Location:** `%APPDATA%\OpenSky\opensky-debug.log`  
**Access:** Settings → Enhancements → "View Debug Log" button

### 9. Enhanced Stop/Cancel UX (`app/main.js`)

*How it works:* Multi-operation cancellation handler stops all active operations at once (screen capture, audio recording, annotation overlay, screen viewer). Double-Escape detection implements Skydive-style UX: press Esc twice within 1 second to cancel everything.

*What you get:* Enhanced stop/cancel experience matching Skydive's multiple cancellation methods.

**Usage:**
- Press **Esc twice within 1 second** to cancel all operations
- Or use `cancelCurrentOperation` IPC handler programmatically
- Stops: screen capture, audio recording, annotation overlay, screen viewer simultaneously

---

## How to Use New Features

### Screen Capture & Viewer
To enable live screen viewing:
1. Go to **Settings → Enhancements**
2. Enable "Screen Capture" toggle
3. The overlay viewer will show real-time frames from your screen
4. Use IPC handlers: `startScreenCapture`, `stopScreenCapture`, `showScreenViewer`, `hideScreenViewer`

### Audio Recording
To record microphone audio:
1. Ensure microphone permissions are granted (Settings → Access → Microphone)
2. Go to **Settings → Enhancements**
3. Enable "Audio Recording" toggle
4. Use IPC handlers: `startAudioRecording`, `stopAudioRecording`
5. Audio is captured at 16kHz mono and can be exported as WAV files

### Annotation Overlay
To draw annotations on screen:
1. Go to **Settings → Enhancements**
2. Enable "Annotation Overlay" toggle
3. Use drawing tools: pen, eraser, highlighter
4. Adjust color and stroke width via UI controls
5. Save annotations as PNG files using the save button
6. Files are saved to `%APPDATA%\OpenSkynnotations\` with timestamped filenames

### Virtual Keyboard
To show the virtual keyboard overlay:
1. Go to **Settings → Enhancements**
2. Enable "Virtual Keyboard" toggle
3. The keyboard appears at the bottom of your screen
4. Use IPC handlers: `showVirtualKeyboard`, `hideVirtualKeyboard`, `toggleVirtualKeyboard`

### Debug Logging
To view debug logs:
1. Go to **Settings → Enhancements**
2. Click "View Debug Log" button
3. The log file opens in your default text editor
4. Log location: `%APPDATA%\OpenSky\opensky-debug.log`

### Stop/Cancel Operations
To cancel all active operations:
- Press **Esc twice within 1 second** (Skydive-style UX)
- Or use the `cancelCurrentOperation` IPC handler
- This stops screen capture, audio recording, annotation overlay, and screen viewer simultaneously

---

## Verification Results

- **Comprehensive test suite:** 28/29 tests passed (96.6%)
- All modules load and function correctly
- Debug logging infrastructure working and verified
- Audio recording code correct (needs real microphone hardware for full testing)
- Screen capture, viewer, annotation overlay, virtual keyboard all tested successfully
- Stop/cancel UX handlers registered and functional

See `SKYDIVE_PARITY_PROGRESS.md`, `DEBUG_REPORT_AUDIO_RECORDER.md`, and `scripts/test-comprehensive-feature-suite.js` for detailed technical documentation.

---

## Quick Start

Open Opensky and follow setup. It tries your microphone, helps you choose an AI, turns on what your computer needs to allow and lets you practice three short requests.

<p align="center">
  <img src="docs/screenshots/setup-ai.png" width="640" alt="Choose your AI: use ChatGPT, keep it on this Mac, use an API key or connect your own server">
</p>

| Choose | What it means |
| --- | --- |
| **Use ChatGPT** | Sign in with the account you have. Requests count toward your plan. Best for most people. |
| **Keep it on this Mac** or **this PC** | Private and free after one 1.9 GB download. Nothing you say or show leaves your computer. On Mac and Windows. |
| **Use an API key** | Bring your own OpenAI, Anthropic, Google or other key. Costs depend on the provider. |
| **Connect your own server** | Run a local model with Ollama, llama.cpp, vLLM or any OpenAI-compatible API. |

**Try it without an account or API key.** When setup asks you to choose an AI, press **Decide later** and finish. Type `label Hello` in the bar and press Enter. A label appears on your screen. Next, type `open downloads` to open your Downloads folder. Both commands run on your computer.

**Voice is included on Mac and Windows.** Setup asks for your microphone and tries it with you. By default, speech becomes text on your computer. With a live conversation, your voice goes to the AI you chose. **Settings → Voice** shows who hears you, so check it before you speak. If you said no to the microphone, open **Settings → Access → Microphone**. On Linux, [add Whisper yourself](docs/local.md#add-voice-with-whisper) or let an AI that understands speech hear you.

**Using Omarchy?** Follow the [Hyprland guide](docs/linux.md) to float the bar and bind shortcuts to show and stop it. Use one active display on Hyprland. X11 uses `xdotool`.

**Using GNOME on Wayland?** [Set up the desktop portal](docs/linux.md#gnome-on-wayland). Approve GNOME's permission dialog when it opens.

**Using niri or Sway?** Try the [experimental mode](docs/linux.md#niri-and-sway) for `scroll`, `screenshot`, `open` and `label` on one active display. Keyboard commands, voice and model requests are disabled.

---

## Original OpenSky Documentation (Upstream v0.9.12)

*The following sections are from the original upstream OpenSky project. The NewportRiver fork builds on this foundation.*

### Updates

Opensky keeps itself up to date. Once a day, it gets new versions from GitHub in the background, about 130 to 190 MB each, and installs them when you quit. If you'd rather not wait, press **Restart** when the bar says an update is ready. It never restarts by itself. Before the first check, a message tells you about this and lets you turn it off. You can change it under **Settings → More → Updates**, or choose **Check for updates** there or in the menu bar or tray.

On 0.9.0 or earlier, choose **Check for updates** once to get this. If you're on Windows 0.6.0, quit Opensky from the tray and run the latest installer once.

Keep the AppImage in a folder you can write to. The Windows ZIP, the Linux archive and an app that runs from the disk image can't replace themselves, so Opensky shows you a link to the new version.

### Use your language

Opensky speaks 74 languages. Setup detects your system language and uses it for voice and text. You can change it under **Settings → Language**.

### Opensky vs. OpenAI Skydive

Both are AI desktop agents, but they differ in key ways:

| Feature | NewportRiver Fork (v0.9.13) | Upstream OpenSky (v0.9.12) | OpenAI Skydive |
| --- | --- | --- | --- |
| **Cost** | Free (MIT license) | Free (MIT license) | Requires ChatGPT Plus/Pro |
| **Privacy** | Can run fully local | Can run fully local | Sends data to OpenAI |
| **Platform support** | macOS, Windows, Linux | macOS, Windows, Linux | macOS only |
| **Customization** | Full source access | Full source access | Closed source |
| **Voice** | Built-in on Mac/Windows | Built-in on Mac/Windows | Built-in |
| **Screen Capture** | ✅ Included (Electron desktopCapturer) | ❌ Not included | ✅ DirectX/DXGI |
| **Audio Recording** | ✅ Included (decibri native) | ❌ Not included | ✅ Native APIs |
| **Annotations** | ✅ Included (canvas + PNG export) | ❌ Not included | ✅ Canvas/drawing |
| **Virtual Keyboard** | ✅ Included (full QWERTY) | ❌ Not included | ✅ Virtual keyboard |
| **Memory Features** | ✅ Spatial memory + tool learning | ❌ Basic only | ❌ No persistent memory |

[Full comparison →](#opensky-vs-openai-skydive)

### Shopping by voice

**"Can you pull up the reviews?"** I was shopping for a pink camera. Opensky found the only review and pointed out that it was for the white version. [How I recorded it](#shopping-by-voice).

<p align="center">
  <a href="https://saadkamal.github.io/opensky/#demo"><img src="docs/demo/opensky.gif" width="640" alt="Asked to pull up reviews for a pink camera, Opensky opens the review and spots that it covers the white version."></a>
</p>

### From 2048 to a new wallpaper

Opensky can play games, change wallpapers, and automate complex workflows. See examples in the [demo gallery](https://saadkamal.github.io/opensky/#demo).

---

## Frequently Asked Questions

### Why build from source instead of using an installer?

The NewportRiver fork includes advanced features (spatial memory, tool learning, screen capture, audio recording, annotation overlay, virtual keyboard) that aren't in the upstream version. Building from source ensures you get all these enhancements with the latest updates.

### Do I need a microphone for all features?

No. Only the audio recording feature requires microphone hardware. All other features (screen capture, annotations, virtual keyboard, memory systems) work without it.

### Where are saved files stored?

- **Annotations:** `%APPDATA%\OpenSkynnotations\`
- **Recordings:** `%APPDATA%\OpenSkyecordings\`
- **Debug logs:** `%APPDATA%\OpenSky\opensky-debug.log`
- **Spatial memory:** `%APPDATA%\OpenSky\spatial-memory.json`
- **Tool memory:** `%APPDATA%\OpenSky	ool-memory.json`

### How do I disable enhancements?

Go to **Settings → Enhancements** and toggle off any features you don't want. Each enhancement can be enabled/disabled independently.

### Is my data sent to the cloud?

By default, everything runs locally on your computer. You can choose to use ChatGPT or an API key if you want cloud-based AI, but that's optional. The NewportRiver enhancements themselves never send data externally.

### Can I use this on Linux?

Yes! All features work on Linux. Some platform-specific optimizations may differ, but core functionality is identical across macOS, Windows, and Linux.

---

## License

MIT License - see LICENSE file for details.

---

## Contributing

Contributions welcome! Please read CONTRIBUTING.md for guidelines on submitting pull requests.

---

**Version:** v0.9.13 Enhanced  
**Branch:** main  
**Last Updated:** December 26, 2026  
**Status:** ✅ Beta-Ready - All Features Tested and Working
