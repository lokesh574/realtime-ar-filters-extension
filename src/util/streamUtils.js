export const startWebcamStream = async (videoElement) => {
    const constraints = {
        video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 }
        }
    };

    try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        videoElement.srcObject = stream;
        return stream;
    } catch (error) {
        console.error('Error accessing webcam: ', error);
        throw error;
    }
};

export const stopWebcamStream = (stream) => {
    const tracks = stream.getTracks();
    tracks.forEach(track => track.stop());
};

export const captureFrame = (videoElement, canvasElement) => {
    const context = canvasElement.getContext('2d');
    context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
    return canvasElement.toDataURL('image/png');
};