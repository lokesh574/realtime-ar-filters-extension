export function applyColorFilter(imageData, filterType) {
    const data = imageData.data;
    const length = data.length;

    for (let i = 0; i < length; i += 4) {
        switch (filterType) {
            case 'grayscale':
                const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                data[i] = avg;     // Red
                data[i + 1] = avg; // Green
                data[i + 2] = avg; // Blue
                break;
            case 'sepia':
                const tr = 0.393 * data[i] + 0.769 * data[i + 1] + 0.189 * data[i + 2];
                const tg = 0.349 * data[i] + 0.686 * data[i + 1] + 0.168 * data[i + 2];
                const tb = 0.272 * data[i] + 0.534 * data[i + 1] + 0.131 * data[i + 2];
                data[i] = Math.min(255, tr);   // Red
                data[i + 1] = Math.min(255, tg); // Green
                data[i + 2] = Math.min(255, tb); // Blue
                break;
            case 'invert':
                data[i] = 255 - data[i];     // Red
                data[i + 1] = 255 - data[i + 1]; // Green
                data[i + 2] = 255 - data[i + 2]; // Blue
                break;
            // Add more filters as needed
        }
    }

    return imageData;
}