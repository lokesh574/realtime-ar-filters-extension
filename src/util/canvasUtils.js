function drawImageOnCanvas(videoElement, canvasElement) {
    const context = canvasElement.getContext('2d');
    context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
}

function clearCanvas(canvasElement) {
    const context = canvasElement.getContext('2d');
    context.clearRect(0, 0, canvasElement.width, canvasElement.height);
}

function applyFilterToCanvas(canvasElement, filterFunction) {
    const context = canvasElement.getContext('2d');
    const imageData = context.getImageData(0, 0, canvasElement.width, canvasElement.height);
    const filteredData = filterFunction(imageData);
    context.putImageData(filteredData, 0, 0);
}

export { drawImageOnCanvas, clearCanvas, applyFilterToCanvas };