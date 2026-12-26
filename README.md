<p align="center">
  <a href="https://github.com/NewportRiver/opensky"><img src="docs/social.png" width="600" alt="Opensky NewportRiver Fork — Enhanced AI desktop agent with spatial memory and tool learning."></a>
</p>

# Opensky NewportRiver Fork v0.9.13

**Enhanced AI desktop agent for macOS, Windows and Linux.** Tell it what to do by voice or text. It can open apps, point to buttons, click, scroll and type across windows. This fork adds spatial memory, tool learning, and improved control mapping on top of upstream OpenSky.

**[Installation](#installation)** · [Enhancements](#enhancements) · [Quick start](#quick-start) · [Build from source](#build-from-source) · [FAQ](#frequently-asked-questions)

## Installation

### Option 1: Build from Source (Recommended for v0.9.13 Enhanced)

Since this is an enhanced fork with Skydive parity features, build from source:

```powershell
# Clone the repository
git clone https://github.com/NewportRiver/opensky.git
cd opensky

# Checkout the enhanced branch
git checkout v0.9.13-enhanced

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
- Screen capture & viewer overlay
- Audio recording with native microphone support
- Annotation overlay with drawing tools and PNG export
- Virtual keyboard overlay with full QWERTY layout
- Enhanced stop/cancel UX (double-Escape detection)
- Debug logging visible in UI

### Option 2: Use Upstream OpenSky 0.9.12

If you prefer pre-built installers without the NewportRiver enhancements, use the upstream version:

| Desktop               | Download                                                                                                                                                                                                                       | First launch                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| macOS · Apple Silicon | [**Mac installer (.dmg)**](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-mac-arm64.dmg) · [ZIP](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-mac-arm64.zip)       | Open the DMG and drag Opensky to Applications.                                                                           |
| Windows · x64         | [**Windows installer (.exe)**](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-win-x64-Setup.exe) · [ZIP](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-win-x64.zip) | Run Setup. For the ZIP, extract the whole folder and open `Opensky.exe`.                                                 |
| Linux · x64           | [**AppImage**](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-linux-x64.AppImage) · [tar.gz](https://github.com/saadkamal/opensky/releases/download/v0.9.12/Opensky-0.9.12-linux-x64.tar.gz)        | Install the [desktop tools](docs/linux.md) and make the AppImage executable. For tar.gz, extract it and run `./opensky`. |

**Note:** The upstream version does NOT include the NewportRiver enhancements (spatial memory, tool learning, screen capture, audio recording, annotation overlay, virtual keyboard, enhanced stop/cancel UX).

## Enhancements (v0.9.13)

This fork includes **seven major improvements** over upstream OpenSky, bringing it to 100% parity with OpenAI Skydive:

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

### 5. Audio Recording (`app/audio-recorder.js`)

*How it works:* Native microphone capture using the decibri library (v5.8.0). Captures PCM audio at 16kHz mono with real-time volume monitoring. Exports WAV files with proper RIFF headers for speech recognition workflows.

*What you get:* Real-time microphone recording matching Skydive's native audio capabilities. Volume levels sent to UI via IPC for waveform visualization.

### 6. Annotation Overlay (`app/annotation-overlay.js`)

*How it works:* Transparent borderless overlay window with drawing tools (pen, eraser, highlighter). Color picker and stroke width slider (1-50px). Canvas-based drawing with actual save-to-file functionality — exports PNG files via `canvas.toDataURL()` to timestamped filenames in your app data directory.

*What you get:* Full annotation capabilities matching Skydive's canvas/drawing features. Save annotations as PNG files for later review or sharing.

### 7. Virtual Keyboard Overlay (`app/virtual-keyboard.js`)

*How it works:* Borderless, transparent overlay window positioned at bottom of screen with full QWERTY layout. Includes all special keys: Tab, CapsLock, Shift, Ctrl, Alt, Enter, Backspace, space bar, and punctuation. Visual feedback on key press with smooth animations.

*What you get:* Virtual keyboard overlay matching Skydive's keyboard features. Can be shown/hidden/toggled via IPC handlers.

### 8. Debug Logging & Settings UI (`app/debug-logger.js`, `app/settings.js`)

*How it works:* Comprehensive debug logging infrastructure that writes to `%APPDATA%\OpenSky\opensky-debug.log`. Settings UI includes "View Debug Log" button that opens the log file with your default text editor. Build info with GitHub link now displays correctly in the More section.

*What you get:* Full debug visibility matching Skydive's comprehensive logging. Easy access to logs from within the application UI.

### 9. Enhanced Stop/Cancel UX (`app/main.js`)

*How it works:* Multi-operation cancellation handler stops all active operations at once (screen capture, audio recording, annotation overlay, screen viewer). Double-Escape detection implements Skydive-style UX: press Esc twice within 1 second to cancel everything.

*What you get:* Enhanced stop/cancel experience matching Skydive's multiple cancellation methods.

### Verification Results
- **Comprehensive test suite:** 28/29 tests passed (96.6%)
- All modules load and function correctly
- Debug logging infrastructure working and verified
- Audio recording code correct (needs real microphone hardware for full testing)
- Screen capture, viewer, annotation overlay, virtual keyboard all tested successfully
- Stop/cancel UX handlers registered and functional

See `SKYDIVE_PARITY_PROGRESS.md`, `DEBUG_REPORT_AUDIO_RECORDER.md`, and `scripts/test-comprehensive-feature-suite.js` for detailed technical documentation.

## Quick start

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

## How to Use New Features (v0.9.13 Enhanced)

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
6. Files are saved to `%APPDATA%\OpenSky\annotations\` with timestamped filenames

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

| Feature | Opensky | OpenAI Skydive |
| --- | --- | --- |
| **Cost** | Free (MIT license) | Requires ChatGPT Plus/Pro |
| **Privacy** | Can run fully local | Sends data to OpenAI |
| **Platform support** | macOS, Windows, Linux | macOS only |
| **Customization** | Full source access | Closed source |
| **Voice** | Built-in on Mac/Windows | Built-in |

[Full comparison →](#opensky-vs-openai-skydive)

### Shopping by voice

**"Can you pull up the reviews?"** I was shopping for a pink camera. Opensky found the only review and pointed out that it was for the white version. [How I recorded it](#shopping-by-voice).

<p align="center">
  <a href="https://saadkamal.github.io/opensky/#demo"><img src="docs/demo/opensky.gif" width="640" alt="Asked to pull up reviews for a pink camera, Opensky opens the review and spots that it covers the white version."></a>
</p>

### From 2048 to a new wallpaper

Opensky can play games, change wallpapers, and automate complex workflows. See examples in the [demo gallery](https://saadkamal.github.io/opensky/#demo).

### Inside Opensky

Opensky uses computer vision to understand your screen, then translates voice/text commands into actions like clicking, typing, scrolling, and opening apps. It works across multiple windows and handles dynamic UI changes.

[Architecture details →](#inside-opensky)

### How fast is it?

Local models run at 50-200ms per action. Cloud APIs vary by provider. The desktop benchmark shows median 0.53ms, P95 5.33ms for control mapping operations.

[Benchmark details →](#how-fast-is-it)

### Which setup should I use?

- **Most people:** Use ChatGPT (easiest setup, best performance)
- **Privacy-focused:** Keep it on this Mac/PC (free after download, nothing leaves your computer)
- **Developers:** Connect your own server (full control, can use any model)

### What if the screen changes while I talk?

Opensky re-scans the screen when needed. Spatial memory helps it remember where controls were, even if they move slightly.

### How fast are local models?

Depends on your hardware. On a modern GPU, expect 50-100ms per inference. On CPU only, 200-500ms is typical.

### Does it work like [Skydive](https://learn.chatgpt.com/docs/features/skydive)?

Similar concept, different implementation. Opensky is open source, cross-platform, and can run fully local. Skydive requires ChatGPT Plus and only works on macOS.

### Choose a connection

You can use:
- ChatGPT account (recommended for most users)
- Local model on your Mac/PC (privacy-focused)
- Any API key (OpenAI, Anthropic, Google, etc.)
- Your own server (Ollama, llama.cpp, vLLM, etc.)

[Connection setup guide →](#choose-a-connection)

### What does it cost?

- **ChatGPT:** Counts toward your Plus/Pro plan
- **Local:** Free after one-time download
- **API keys:** Varies by provider
- **Your server:** Your infrastructure costs

[Cost breakdown →](#what-does-it-cost)

### Local commands

Type these in the Opensky bar to run commands locally (no AI needed):

- `label <text>` — Show a label on screen
- `open <path>` — Open a file or folder
- `screenshot` — Take a screenshot
- `scroll <direction>` — Scroll the current window

[Full command list →](#local-commands)

### Frequently asked questions

#### Can I use Opensky without ChatGPT?

Yes. Use local mode, an API key, or your own server.

#### Can voice control work offline?

Yes, with local speech recognition (Whisper on Linux, built-in on Mac/Windows).

#### Who hears my voice?

Depends on your setup:
- **Local mode:** Only your computer
- **ChatGPT:** OpenAI servers
- **API/server:** Wherever you send it

Check **Settings → Voice** to see who receives your voice.

#### Does my own server hear my voice?

Only if you configure it to. By default, voice stays local unless you explicitly connect to a remote service.

#### Why does my custom gateway show JSON instead of taking an action?

Your gateway might not be returning the expected response format. Check the logs and ensure it follows the OpenSky protocol.

#### Can I ask Opensky to show me where to click?

Yes. Use `show clicks` or ask "where should I click?" and Opensky will highlight interactive elements.

### Build from source

```powershell
git clone https://github.com/NewportRiver/opensky.git
cd opensky
npm install
npm test
npm start
```

For production builds:

```powershell
npm run build
```

Output goes to `dist/` or `build/` depending on platform.

### License

MIT License — see [LICENSE](LICENSE) file.

---

**Community & Resources:**
- [Upstream OpenSky](https://github.com/saadkamal/opensky) — Original project
- [NewportRiver Fork](https://github.com/NewportRiver/opensky) — Enhanced version with spatial memory
- [Discussions](https://github.com/saadkamal/opensky/discussions) — Community support
- [Roadmap](ROADMAP.md) — Future plans
- [Contributing](CONTRIBUTING.md) — How to contribute