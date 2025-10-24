// Real-time Face Tracking Test Script for Chrome Extension
// Run this in the browser console when testing the popup

// Test real-time tracking performance
function testRealTimeTracking() {
    console.log('🧪 Testing Real-Time Face Tracking Performance...');

    const results = {
        mediaPipeLoaded: false,
        cameraActive: false,
        faceDetectionActive: false,
        filterRendering: false,
        averageFPS: 0,
        frameTimeMS: 0
    };

    // Check MediaPipe loading
    if (typeof window.FaceMesh !== 'undefined' && typeof window.Camera !== 'undefined') {
        console.log('✅ MediaPipe FaceMesh and Camera loaded');
        results.mediaPipeLoaded = true;
    } else {
        console.log('❌ MediaPipe not loaded');
    }

    // Check camera status
    const video = document.getElementById('webcam');
    if (video && video.srcObject && video.videoWidth > 0) {
        console.log('✅ Camera active:', video.videoWidth + 'x' + video.videoHeight);
        results.cameraActive = true;
    } else {
        console.log('❌ Camera not active');
    }

    // Check if processing is active
    if (window.isProcessing) {
        console.log('✅ Face processing active');
        results.faceDetectionActive = true;
    } else {
        console.log('❌ Face processing not active');
    }

    // Monitor FPS for 5 seconds
    let frameCounter = 0;
    let startTime = performance.now();
    let lastFrameTime = startTime;
    const frameTimes = [];

    const canvas = document.getElementById('overlay');
    if (canvas) {
        const observer = new MutationObserver(() => {
            frameCounter++;
            const now = performance.now();
            frameTimes.push(now - lastFrameTime);
            lastFrameTime = now;
        });

        // Monitor canvas changes (indicates rendering)
        observer.observe(canvas, { attributes: true, subtree: true });

        setTimeout(() => {
            observer.disconnect();
            const totalTime = (performance.now() - startTime) / 1000;
            const fps = frameCounter / totalTime;
            const avgFrameTime = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;

            results.averageFPS = fps;
            results.frameTimeMS = avgFrameTime;
            results.filterRendering = frameCounter > 0;

            console.log('\n📊 PERFORMANCE RESULTS:');
            console.log('━'.repeat(40));
            console.log(`FPS: ${fps.toFixed(1)} (target: 30+)`);
            console.log(`Avg Frame Time: ${avgFrameTime.toFixed(2)}ms (target: <33ms)`);
            console.log(`Frames Rendered: ${frameCounter} in ${totalTime.toFixed(1)}s`);

            // Performance assessment
            if (fps >= 25 && avgFrameTime < 40) {
                console.log('🎉 EXCELLENT: Real-time tracking is smooth!');
            } else if (fps >= 15 && avgFrameTime < 66) {
                console.log('✅ GOOD: Tracking is acceptable');
            } else if (fps >= 10) {
                console.log('⚠️ FAIR: Tracking is choppy but functional');
            } else {
                console.log('❌ POOR: Tracking is too slow');
            }

            console.log('\n🔧 COMPONENT STATUS:');
            console.log('━'.repeat(40));
            Object.entries(results).forEach(([key, value]) => {
                const status = (typeof value === 'boolean') ? (value ? '✅' : '❌') : value.toFixed(1);
                console.log(`${key}: ${status}`);
            });

        }, 5000);

        console.log('⏱️ Monitoring performance for 5 seconds...');
    }

    return results;
}

// Test face landmark detection accuracy
function testFaceLandmarkAccuracy() {
    console.log('🎯 Testing Face Landmark Detection...');

    // Monitor landmark data
    const originalOnResults = window.onFaceMeshResults;
    if (originalOnResults) {
        let landmarkSamples = [];

        window.onFaceMeshResults = function (results) {
            // Call original function
            originalOnResults(results);

            // Collect landmark data
            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                const landmarks = results.multiFaceLandmarks[0];
                landmarkSamples.push({
                    landmarkCount: landmarks.length,
                    eyeDistance: calculateEyeDistance(landmarks),
                    timestamp: Date.now()
                });

                // Analyze after 30 samples
                if (landmarkSamples.length >= 30) {
                    analyzeLandmarkData(landmarkSamples);
                    landmarkSamples = [];
                    window.onFaceMeshResults = originalOnResults; // Restore
                }
            }
        };

        console.log('📊 Collecting landmark samples... (30 frames)');
    }
}

function calculateEyeDistance(landmarks) {
    const leftEye = landmarks[33];
    const rightEye = landmarks[362];
    return Math.sqrt(
        Math.pow(rightEye.x - leftEye.x, 2) +
        Math.pow(rightEye.y - leftEye.y, 2)
    );
}

function analyzeLandmarkData(samples) {
    const eyeDistances = samples.map(s => s.eyeDistance);
    const avgDistance = eyeDistances.reduce((a, b) => a + b, 0) / eyeDistances.length;
    const variance = eyeDistances.reduce((acc, dist) => acc + Math.pow(dist - avgDistance, 2), 0) / eyeDistances.length;
    const stability = Math.sqrt(variance);

    console.log('\n👁️ LANDMARK ANALYSIS:');
    console.log('━'.repeat(40));
    console.log(`Landmarks per frame: ${samples[0].landmarkCount}`);
    console.log(`Eye distance stability: ${stability.toFixed(4)} (lower = better)`);
    console.log(`Detection consistency: ${samples.length}/30 frames`);

    if (stability < 0.01) {
        console.log('🎯 EXCELLENT: Very stable tracking');
    } else if (stability < 0.02) {
        console.log('✅ GOOD: Stable tracking');
    } else if (stability < 0.05) {
        console.log('⚠️ FAIR: Somewhat stable');
    } else {
        console.log('❌ POOR: Unstable tracking');
    }
}

// Test filter responsiveness
function testFilterResponsiveness() {
    console.log('🎭 Testing Filter Responsiveness...');

    const filterSelect = document.getElementById('filter-select');
    if (!filterSelect) {
        console.log('❌ Filter selector not found');
        return;
    }

    const filters = ['glasses', 'mask', 'hat', 'none'];
    let currentIndex = 0;

    const switchFilter = () => {
        filterSelect.value = filters[currentIndex];
        filterSelect.dispatchEvent(new Event('change'));
        console.log(`🔄 Switched to: ${filters[currentIndex]}`);

        currentIndex = (currentIndex + 1) % filters.length;

        if (currentIndex === 0) {
            console.log('✅ Filter switching test complete');
        } else {
            setTimeout(switchFilter, 2000);
        }
    };

    switchFilter();
}

// Export test functions
window.testRealTimeTracking = testRealTimeTracking;
window.testFaceLandmarkAccuracy = testFaceLandmarkAccuracy;
window.testFilterResponsiveness = testFilterResponsiveness;

console.log('🔧 Real-time tracking test functions loaded:');
console.log('  testRealTimeTracking() - Check FPS and performance');
console.log('  testFaceLandmarkAccuracy() - Test face detection stability');
console.log('  testFilterResponsiveness() - Test filter switching');
console.log('\n💡 TIP: Open popup, allow camera, then run testRealTimeTracking()');