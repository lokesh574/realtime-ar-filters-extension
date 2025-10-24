# Realtime AR Filters Extension

This Chrome extension allows users to apply real-time AR filters to their webcam feed during live streaming. Utilizing MediaPipe, the extension overlays various effects on the user's video, enhancing the streaming experience.

## Features

- Real-time face and hand tracking using MediaPipe.
- A variety of AR filters and effects that can be applied to the webcam feed.
- User-friendly popup interface for selecting and managing filters.
- Options page for configuring settings and preferences.

## Setup Instructions

1. **Clone the repository:**
   ```
   git clone <repository-url>
   cd realtime-ar-filters-extension
   ```

2. **Install dependencies:**
   Ensure you have Node.js installed, then run:
   ```
   npm install
   ```

3. **Load the extension in Chrome:**
   - Open Chrome and navigate to `chrome://extensions/`.
   - Enable "Developer mode" in the top right corner.
   - Click on "Load unpacked" and select the `realtime-ar-filters-extension` directory.

4. **Grant permissions:**
   The extension requires access to your camera. Make sure to allow camera permissions when prompted.

## Usage

- Click on the extension icon in the Chrome toolbar to open the popup interface.
- Select a filter from the dropdown menu to apply it to your webcam feed.
- Adjust settings in the options page to customize your experience.

## Development

To contribute to the project or make modifications:

- Use `npm run build` to compile the extension.
- Run tests using `npm test` to ensure everything works as expected.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.