const config = {
    faceMesh: {
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
    },
    hands: {
        maxNumHands: 2,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
    },
    camera: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 },
    },
};

export default config;