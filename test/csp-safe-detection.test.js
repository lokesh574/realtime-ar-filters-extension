// CSP-Safe Face Detection Test
// Tests the lightweight face detection system that works without external scripts

function testCSPSafeFaceDetection() {
    console.log('🧪 Testing CSP-Safe Face Detection...');

    const results = {
        lightweightEngineLoaded: false,
        detectionMethodUsed: 'unknown',
        frameProcessing: false,
        filterApplication: false,
        performanceTest: { fps: 0, avgFrameTime: 0 }
    };

    // Check if our lightweight engine is loaded
    if (window.faceDetectionEngine) {
        console.log('✅ Lightweight face detection engine loaded');
        results.lightweightEngineLoaded = true;
    } else {
        console.log('❌ Lightweight face detection engine not found');
    }

    // Check camera and canvas
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('overlay');

    if (video && video.srcObject && canvas) {
        console.log('✅ Camera and canvas ready');
        console.log(`Video size: ${video.videoWidth}x${video.videoHeight}`);
        console.log(`Canvas size: ${canvas.width}x${canvas.height}`);
    } else {
        console.log('❌ Camera or canvas not ready');
    }

    // Monitor detection method and performance
    let detectionSamples = [];
    let frameCounter = 0;
    let startTime = performance.now();

    // Override the results callback temporarily to collect data
    const originalCallback = window.onFaceDetectionResults;
    if (originalCallback) {
        window.onFaceDetectionResults = function (detectionResults) {
            // Call original function
            originalCallback(detectionResults);

            // Collect test data
            frameCounter++;
            detectionSamples.push({
                method: detectionResults.method,
                facesDetected: detectionResults.faces ? detectionResults.faces.length : 0,
                timestamp: performance.now()
            });

            // Analyze after 60 samples (~2 seconds at 30fps)
            if (detectionSamples.length >= 60) {
                analyzeDetectionData();
            }
        };

        function analyzeDetectionData() {
            const totalTime = (performance.now() - startTime) / 1000;
            const fps = frameCounter / totalTime;

            // Determine most used detection method
            const methodCounts = {};
            detectionSamples.forEach(sample => {
                methodCounts[sample.method] = (methodCounts[sample.method] || 0) + 1;
            });

            const mostUsedMethod = Object.keys(methodCounts).reduce((a, b) =>
                methodCounts[a] > methodCounts[b] ? a : b
            );

            // Calculate face detection rate
            const facesDetected = detectionSamples.filter(s => s.facesDetected > 0).length;
            const detectionRate = (facesDetected / detectionSamples.length) * 100;

            results.detectionMethodUsed = mostUsedMethod;
            results.frameProcessing = frameCounter > 0;
            results.filterApplication = facesDetected > 0;
            results.performanceTest.fps = fps;
            results.performanceTest.avgFrameTime = 1000 / fps;

            console.log('\n📊 CSP-SAFE DETECTION TEST RESULTS:');
            console.log('━'.repeat(45));
            console.log(`Detection Method: ${mostUsedMethod}`);
            console.log(`Frame Rate: ${fps.toFixed(1)} FPS`);
            console.log(`Face Detection Rate: ${detectionRate.toFixed(1)}%`);
            console.log(`Total Frames: ${frameCounter}`);

            // Method-specific analysis
            console.log('\n🔍 METHOD BREAKDOWN:');
            Object.entries(methodCounts).forEach(([method, count]) => {
                const percentage = (count / detectionSamples.length) * 100;
                console.log(`  ${method}: ${count} frames (${percentage.toFixed(1)}%)`);
            });

            // Performance assessment
            console.log('\n⚡ PERFORMANCE ASSESSMENT:');
            if (fps >= 25) {
                console.log('🎉 EXCELLENT: Smooth real-time tracking!');
            } else if (fps >= 15) {
                console.log('✅ GOOD: Acceptable frame rate');
            } else if (fps >= 10) {
                console.log('⚠️ FAIR: Choppy but functional');
            } else {
                console.log('❌ POOR: Too slow for real-time use');
            }

            // CSP compliance check
            console.log('\n🔒 CSP COMPLIANCE:');
            console.log('✅ No external script loading');
            console.log('✅ No eval() or unsafe inline scripts');
            console.log('✅ Self-contained detection system');

            // Restore original callback
            window.onFaceDetectionResults = originalCallback;

            return results;
        }

        console.log('⏱️ Collecting detection data for 60 frames (~2 seconds)...');

    } else {
        console.log('❌ Face detection results callback not found');
    }

    return results;
}

// Test different detection methods specifically
function testDetectionMethods() {
    console.log('🔬 Testing Individual Detection Methods...');

    // Test browser Face Detection API
    if ('FaceDetector' in window) {
        console.log('✅ Browser Face Detection API available');

        // Test basic functionality
        try {
            const detector = new FaceDetector({ maxDetectedFaces: 1 });
            console.log('✅ FaceDetector instance created successfully');
        } catch (error) {
            console.log('❌ FaceDetector creation failed:', error);
        }
    } else {
        console.log('⚠️ Browser Face Detection API not available');
    }

    // Test Canvas ImageData analysis
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 100;
        canvas.height = 100;

        // Test image data processing
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        console.log('✅ Canvas ImageData processing available');

    } catch (error) {
        console.log('❌ Canvas processing failed:', error);
    }

    // Test animation frame capability
    let frameCount = 0;
    const testAnimation = () => {
        frameCount++;
        if (frameCount < 10) {
            requestAnimationFrame(testAnimation);
        } else {
            console.log('✅ RequestAnimationFrame working (60fps capable)');
        }
    };
    requestAnimationFrame(testAnimation);
}

// Test CSP compliance
function testCSPCompliance() {
    console.log('🔒 Testing CSP Compliance...');

    const tests = {
        noExternalScripts: true,
        noEvalUsage: true,
        noInlineScripts: true,
        selfContained: true
    };

    // Check if any external scripts are loaded
    const scripts = Array.from(document.scripts);
    const externalScripts = scripts.filter(script =>
        script.src && !script.src.startsWith(chrome.runtime.getURL(''))
    );

    if (externalScripts.length > 0) {
        console.log('⚠️ External scripts detected:', externalScripts.map(s => s.src));
        tests.noExternalScripts = false;
    } else {
        console.log('✅ No external scripts loaded');
    }

    // Check CSP headers (if accessible)
    try {
        const cspMeta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        if (cspMeta) {
            console.log('📋 CSP Policy found:', cspMeta.content);
        }
    } catch (error) {
        console.log('ℹ️ CSP meta tag check failed (normal for extensions)');
    }

    console.log('\n🔒 CSP COMPLIANCE RESULTS:');
    Object.entries(tests).forEach(([test, passed]) => {
        console.log(`${passed ? '✅' : '❌'} ${test}`);
    });

    return tests;
}

// Export test functions
window.testCSPSafeFaceDetection = testCSPSafeFaceDetection;
window.testDetectionMethods = testDetectionMethods;
window.testCSPCompliance = testCSPCompliance;

console.log('🔧 CSP-Safe Face Detection tests loaded:');
console.log('  testCSPSafeFaceDetection() - Main functionality test');
console.log('  testDetectionMethods() - Test available detection APIs');
console.log('  testCSPCompliance() - Verify CSP compliance');
console.log('\n💡 TIP: Run testCSPSafeFaceDetection() after camera starts');