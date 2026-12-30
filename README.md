# Touchless Virtual Keyboard & Cursor - Chrome Extension

![Project showcase: Touchless Virtual Keyboard](docs/portfolio-cover.svg)


A Chrome extension that enables touchless computer interaction using webcam hand tracking. Control web pages with hand gestures - left hand for cursor movement, right hand for virtual keyboard typing.

## Features

- **Dual-hand tracking**: Real-time hand tracking using MediaPipe Tasks Vision
- **Cursor control**: Left hand controls an on-page cursor with smooth movement
- **Pinch-to-click**: Pinch gesture (thumb ↔ index) to click elements
- **Virtual keyboard**: Right hand types into input fields via on-screen keyboard
- **Glassmorphism UI**: Translucent keyboard overlay with hover effects
- **Browser-scoped**: Works entirely within the browser tab (no OS-level control)

## How It Differs from the Python Version

The original [jayesh-cmd/virtual-keyboard](https://github.com/jayesh-cmd/virtual-keyboard) project uses Python with `pynput` for OS-level mouse/keyboard control. This Chrome extension version:

- **Browser-scoped only**: Controls only the active web page, not the entire OS
- **No native binaries**: Pure JavaScript/TypeScript implementation
- **MediaPipe Tasks Vision**: Uses the web/WASM build instead of Python MediaPipe
- **Synthetic events**: Dispatches mouse/keyboard events to DOM elements instead of OS injection

## Installation

### Load Unpacked Extension

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chrome-extension` folder
6. The extension icon should appear in your toolbar

### Create Placeholder Icons (Required)

The extension expects icon files. Create simple placeholder icons:

```bash
# In the chrome-extension directory, create an icons folder
mkdir icons

# You can use any 16x16, 48x48, and 128x128 PNG images
# Or use the same image for all sizes as a placeholder
```

For testing, you can copy any PNG image to:
- `icons/icon16.png`
- `icons/icon48.png`
- `icons/icon128.png`
- `icons/icon-active.png` (for the active state)

## Usage

1. **Navigate to a web page** (e.g., open the included `test.html` file)
2. **Click the extension icon** in your Chrome toolbar
3. **Click "Activate"** in the popup
4. **Grant camera permission** when prompted
5. **Position your hands** in front of the camera:
   - **Left hand**: Move to control the cursor, pinch to click
   - **Right hand**: Hover over keyboard keys, pinch to type
6. **Click "Deactivate"** in the popup when done

## Hand Gestures

### Left Hand (Cursor Control)
- **Move hand**: Controls cursor position on the page
- **Pinch** (thumb ↔ index): Click the element under the cursor
- **Hold pinch + move**: Drag elements (text selection, window drag)

### Right Hand (Virtual Keyboard)
- **Move hand**: Position index finger over keys
- **Hover**: Keys highlight when your finger is over them
- **Pinch**: Type the highlighted key into the focused input

## Configuration

Adjust settings in the extension popup:

- **Pinch Sensitivity**: How close thumb and index need to be (0.02 - 0.10)
- **Cursor Smoothing**: Movement smoothness (0.1 - 0.8, lower = smoother)

## Testing

Open the included `test.html` file in Chrome to test all features:

- Text input typing
- Textarea typing
- Button clicking
- Link clicking
- Content editable typing

## Known Limitations

### Browser-Scoped Only
- Does not control OS-level mouse/keyboard
- Only works within the active browser tab
- Cannot type into other applications

### Site Restrictions
- **Cross-origin iframes**: Cannot control elements in iframes from different domains
- **Sandboxed editors**: Google Docs and similar iframe-based editors won't work
- **Strict CSP**: Sites with restrictive Content Security Policies may block injected UI
- **Camera permissions**: Some sites may block camera access

### Performance
- Requires decent CPU/GPU for real-time hand tracking
- May impact page performance on lower-end devices
- Camera resolution affects tracking accuracy

## Architecture

```
chrome-extension/
├── manifest.json           # MV3 extension manifest
├── background.js           # Service worker for state management
├── popup.html              # Extension popup UI
├── popup.js                # Popup logic
├── content.js              # Content script (runs on page load)
├── content.css             # Content script styles
├── inject.js               # Main injection script
├── hand-tracker.js         # MediaPipe hand tracking module
├── cursor-control.js       # Cursor control with smoothing
├── virtual-keyboard.js     # Virtual keyboard rendering
├── mock-hand-tracker.js    # Mock for testing without webcam
├── test.html               # Test page
├── icons/                  # Extension icons (create these)
└── README.md              # This file
```

## Manual Test Checklist

- [ ] Extension loads without errors in `chrome://extensions/`
- [ ] Clicking extension icon opens popup
- [ ] "Activate" button prompts for camera permission
- [ ] Camera permission granted successfully
- [ ] Status indicator shows "Initializing..." then hand detection
- [ ] Left hand movement moves the on-page cursor
- [ ] Left hand pinch clicks a button on test page
- [ ] Right hand hover highlights keyboard keys
- [ ] Right hand pinch types into input field
- [ ] "Deactivate" button removes all overlays
- [ ] Camera stream stops when deactivated
- [ ] No memory leaks after multiple activate/deactivate cycles

## Troubleshooting

### Extension won't load
- Check `chrome://extensions/` for error messages
- Ensure all files are present in the folder
- Verify `manifest.json` is valid JSON

### Camera permission denied
- Check browser settings for camera permissions
- Ensure no other app is using the camera
- Try reloadingthe page after granting permission

### Hands not detected
- Improve lighting conditions
- Ensure hands are clearly visible in camera frame
- Check browser console for errors

### Cursor/keyboard not working
- Verify the page has focus
- Check that elements are not in iframes
- Try on the included `test.html` page first

### Extension icon missing
- Ensure icons folder exists with PNG files
- Reload the extension in `chrome://extensions/`

## Development

### Mock Mode for Testing

The `mock-hand-tracker.js` file provides a simulated hand tracker for testing without a webcam. To use it:

1. Modify `inject.js` to use `MockHandTracker` instead of `HandTracker`
2. The mock generates simulated hand movements
3. Useful for unit testing and development

### Adding New Features

Key modules are separated for easy modification:
- `hand-tracker.js`: Hand detection logic
- `cursor-control.js`: Mouse/cursor behavior
- `virtual-keyboard.js`: Keyboard rendering and typing

## Dependencies

- MediaPipe Tasks Vision (loaded from CDN)
- Chrome Extension APIs (Manifest V3)
- No external npm packages required

## Security Considerations

- Camera access requires user permission
- Content Security Policy restricts external scripts
- Only active tab is controlled
- No data is sent to external servers
- All processing is local

## License

Inspired by [jayesh-cmd/virtual-keyboard](https://github.com/jayesh-cmd/virtual-keyboard).

## Future Enhancements

- Right-click gesture support
- Scroll gesture
- Shift/Caps lock layers
- Symbol keyboard layer
- Visual typed text preview
- Calibration wizard for pinch threshold
- Support for more input types (select, date, etc.)
