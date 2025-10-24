export function optimizeFrameRate(videoElement, targetFrameRate) {
    const originalRequestAnimationFrame = window.requestAnimationFrame;
    let lastFrameTime = 0;

    function frameHandler(timestamp) {
        if (timestamp - lastFrameTime >= 1000 / targetFrameRate) {
            lastFrameTime = timestamp;
            videoElement.play();
        }
        originalRequestAnimationFrame(frameHandler);
    }

    originalRequestAnimationFrame(frameHandler);
}

export function reduceCPUUsage(callback, interval) {
    let lastExecutionTime = 0;

    return function(...args) {
        const currentTime = performance.now();
        if (currentTime - lastExecutionTime >= interval) {
            lastExecutionTime = currentTime;
            callback.apply(this, args);
        }
    };
}