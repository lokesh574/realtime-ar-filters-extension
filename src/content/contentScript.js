const videoElement = document.createElement('video');
const canvasElement = document.createElement('canvas');
const context = canvasElement.getContext('2d');

async function setupCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: true
    });
    videoElement.srcObject = stream;
    await videoElement.play();
}

function drawFrame() {
    context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
    // Here you would apply filters and effects
    requestAnimationFrame(drawFrame);
}

async function init() {
    document.body.appendChild(canvasElement);
    canvasElement.width = window.innerWidth;
    canvasElement.height = window.innerHeight;
    await setupCamera();
    drawFrame();
}

init();