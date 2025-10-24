const videoElement = document.createElement('video');
const canvasElement = document.createElement('canvas');
const ctx = canvasElement.getContext('2d');

async function setupCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: true
    });
    videoElement.srcObject = stream;
    await videoElement.play();
}

async function loadHandsModel() {
    const hands = await handpose.load();
    return hands;
}

async function detectHands(hands) {
    const predictions = await hands.estimateHands(videoElement);
    return predictions;
}

function drawHands(predictions) {
    ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    predictions.forEach(prediction => {
        const landmarks = prediction.landmarks;
        for (let i = 0; i < landmarks.length; i++) {
            const [x, y] = landmarks[i];
            ctx.fillStyle = 'red';
            ctx.fillRect(x, y, 5, 5);
        }
    });
}

async function main() {
    await setupCamera();
    const hands = await loadHandsModel();
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;
    document.body.appendChild(canvasElement);

    setInterval(async () => {
        const predictions = await detectHands(hands);
        drawHands(predictions);
    }, 100);
}

main();