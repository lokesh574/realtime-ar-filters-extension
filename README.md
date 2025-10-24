# Realtime AR Filters Extension

This Chrome extension applies real-time AR filters to your webcam feed using MediaPipe face detection. The extension provides interactive face-based filters like glasses, masks, and hats that respond to your facial movements.

## Features

- ✅ **Real-time face detection** using MediaPipe Face Mesh
- 🎭 **Interactive AR filters** (glasses, mask, hat)
- 📷 **Smart camera permission handling**
- 🖥️ **Popup and full-page camera interfaces**
- 🔧 **Robust error handling and fallback systems**

## Fixed Issues

This version addresses several critical problems:

1. **Camera Permission Issues** - Added proper camera permissions to manifest.json
2. **Face Detection Not Working** - Implemented proper MediaPipe integration
3. **Filter Application Broken** - Created real face-based filter system
4. **Module Loading Errors** - Fixed web accessible resources and imports
5. **Error Handling** - Added comprehensive permission and error management

## Setup Instructions

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select this folder
4. The extension icon should appear in your toolbar

### 2. Grant Camera Permissions

The extension needs camera access to work:
- Click the extension icon or camera page
- When prompted, click "Allow" for camera access
- If you accidentally denied access, click the camera icon in the address bar to change permissions

## Usage

### Option 1: Popup Interface
1. Click the extension icon in the Chrome toolbar
2. Allow camera access when prompted
3. Select a filter from the dropdown menu
4. Your webcam will show with the selected filter applied

### Option 2: Full Camera Page
1. Click the extension icon
2. Click "Open Camera Tab" for a full-screen experience
3. Use the filter dropdown to switch between different effects

### Available Filters
- **None** - No filter applied
- **Glasses** - Virtual blue glasses on your eyes
- **Mask** - Red face mask covering nose and mouth area
- **Hat** - Green virtual hat on your head

## Troubleshooting

### Camera Permission Issues

If you see "Camera access denied":
1. Click the camera icon in the browser address bar
2. Select "Allow" for camera access
3. Refresh the page

### Face Detection Not Working

If filters aren't following your face:
1. Ensure good lighting on your face
2. Look directly at the camera
3. Check browser console (F12) for error messages
4. Fallback simple filters will work if face detection fails

### Testing the Extension

Open the camera page and run in browser console:
```javascript
// Test all extension functionality
testExtensionFunctionality()

// Test camera access specifically  
testCameraAccess()
```

### Common Solutions

**"No camera found"**: Connect a camera device and refresh

**"Camera in use"**: Close other applications using the camera (Zoom, Teams, etc.)

**"MediaPipe loading failed"**: Check internet connection for CDN access

**Extension not loading**: Ensure Developer Mode is enabled in chrome://extensions/

## Technical Details

### Architecture
- **Manifest V3** Chrome extension
- **MediaPipe Face Mesh** for face detection via CDN
- **Real-time canvas rendering** for filter overlay
- **ES6 modules** with proper import/export

### Key Files
- `manifest.json` - Extension configuration and permissions
- `src/camera/camera.js` - Main camera and filter logic
- `src/content/filters/faceMesh.js` - Face detection implementation
- `src/util/cameraPermissions.js` - Permission management
- `src/mediapipe/loader.js` - MediaPipe model loading

### Browser Support
- Chrome 88+ (Manifest V3 support)
- Edge 88+ (Chromium-based)
- Camera and MediaStream API required

## Development

### File Structure
```
realtime-ar-filters-extension/
├── manifest.json              # Extension configuration
├── src/
│   ├── camera/               # Camera interface
│   ├── content/filters/      # Filter implementations
│   ├── mediapipe/           # MediaPipe integration
│   ├── popup/               # Extension popup
│   ├── util/                # Utility functions
└── test/                     # Testing utilities
```

### Adding New Filters

To add a new filter:
1. Add option to filter dropdown in HTML files
2. Implement filter logic in `FaceMeshFilter.applyFilter()`
3. Use MediaPipe landmarks to position filter elements

### Testing Changes
1. Make your changes
2. Go to `chrome://extensions/`
3. Click refresh icon on your extension
4. Test functionality with the built-in test functions

## License

MIT License - Feel free to modify and distribute.