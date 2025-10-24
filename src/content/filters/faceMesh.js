const videoElement = document.createElement('video');
const canvasElement = document.createElement('canvas');
const ctx = canvasElement.getContext('2d');

async function loadFaceMeshModel() {
    const { FaceMesh } = await import('@mediapipe/face_mesh');
    const faceMesh = new FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });
    return faceMesh;
}

async function detectFaceLandmarks(faceMesh, video) {
    const predictions = await faceMesh.estimateFaces({ input: video });
    return predictions;
}

function drawFaceMesh(predictions) {
    ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    predictions.forEach(prediction => {
        const keypoints = prediction.scaledMesh;
        for (let i = 0; i < keypoints.length; i++) {
            const [x, y] = keypoints[i];
            ctx.beginPath();
            ctx.arc(x, y, 1, 0, 2 * Math.PI);
            ctx.fillStyle = 'red';
            ctx.fill();
        }
    });
}

async function startFaceMesh(video) {
    const faceMesh = await loadFaceMeshModel();
    video.play();
    canvasElement.width = video.videoWidth;
    canvasElement.height = video.videoHeight;
    document.body.appendChild(canvasElement);

    const detect = async () => {
        const predictions = await detectFaceLandmarks(faceMesh, video);
        drawFaceMesh(predictions);
        requestAnimationFrame(detect);
    };

    detect();
}

export { startFaceMesh };