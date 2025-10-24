// Test script to verify Chrome extension functionality
// Run this in browser console when testing the extension

async function testExtensionFunctionality() {
    console.log('🧪 Starting Chrome Extension Tests...');

    const tests = {
        cameraPermissions: false,
        mediaStreamAPI: false,
        mediaPipeLoad: false,
        faceMeshInit: false,
        filterApplication: false
    };

    // Test 1: Camera Permissions API
    try {
        if ('permissions' in navigator) {
            const result = await navigator.permissions.query({ name: 'camera' });
            console.log('✅ Permissions API available. Camera status:', result.state);
            tests.cameraPermissions = true;
        } else {
            console.log('⚠️ Permissions API not available, will use fallback');
        }
    } catch (error) {
        console.log('❌ Camera permissions test failed:', error);
    }

    // Test 2: MediaStream API
    try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            console.log('✅ MediaStream API available');
            tests.mediaStreamAPI = true;
        } else {
            console.log('❌ MediaStream API not available');
        }
    } catch (error) {
        console.log('❌ MediaStream API test failed:', error);
    }

    // Test 3: MediaPipe Loading
    try {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js';

        const loadPromise = new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            setTimeout(() => reject(new Error('Timeout')), 10000);
        });

        document.head.appendChild(script);
        await loadPromise;
        console.log('✅ MediaPipe CDN accessible');
        tests.mediaPipeLoad = true;
    } catch (error) {
        console.log('❌ MediaPipe loading failed:', error);
    }

    // Test 4: Chrome Extension Context
    try {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
            console.log('✅ Chrome extension context available');
            console.log('Extension ID:', chrome.runtime.id);
        } else {
            console.log('⚠️ Not running in Chrome extension context');
        }
    } catch (error) {
        console.log('❌ Chrome extension context test failed:', error);
    }

    // Test 5: Canvas and WebGL
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

        if (ctx) {
            console.log('✅ 2D Canvas context available');
        }
        if (gl) {
            console.log('✅ WebGL context available');
        } else {
            console.log('⚠️ WebGL not available (may affect MediaPipe performance)');
        }
    } catch (error) {
        console.log('❌ Canvas/WebGL test failed:', error);
    }

    // Summary
    console.log('\n📊 Test Results Summary:');
    Object.entries(tests).forEach(([test, passed]) => {
        console.log(`${passed ? '✅' : '❌'} ${test}`);
    });

    const passedTests = Object.values(tests).filter(Boolean).length;
    const totalTests = Object.keys(tests).length;
    console.log(`\n📈 Overall Score: ${passedTests}/${totalTests} tests passed`);

    if (passedTests === totalTests) {
        console.log('🎉 All tests passed! Extension should work properly.');
    } else if (passedTests >= totalTests * 0.6) {
        console.log('⚠️ Most tests passed. Extension should work with some limitations.');
    } else {
        console.log('❌ Many tests failed. Extension may not work properly.');
    }

    return tests;
}

// Test camera access specifically
async function testCameraAccess() {
    console.log('📹 Testing camera access...');

    try {
        const constraints = {
            video: { facingMode: 'user' },
            audio: false
        };

        console.log('Requesting camera permission...');
        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        console.log('✅ Camera access granted!');
        console.log('Stream details:', {
            active: stream.active,
            trackCount: stream.getTracks().length,
            videoTracks: stream.getVideoTracks().length
        });

        // Clean up
        stream.getTracks().forEach(track => {
            track.stop();
            console.log('🛑 Stopped track:', track.kind);
        });

        return true;

    } catch (error) {
        console.log('❌ Camera access failed:', error);
        console.log('Error details:', {
            name: error.name,
            message: error.message
        });

        // Provide specific guidance
        switch (error.name) {
            case 'NotAllowedError':
                console.log('💡 Solution: Click camera icon in address bar and allow access');
                break;
            case 'NotFoundError':
                console.log('💡 Solution: Connect a camera device');
                break;
            case 'NotReadableError':
                console.log('💡 Solution: Close other apps using the camera');
                break;
        }

        return false;
    }
}

// Export functions for console use
window.testExtensionFunctionality = testExtensionFunctionality;
window.testCameraAccess = testCameraAccess;

console.log('🔧 Test functions loaded. Use:');
console.log('  testExtensionFunctionality() - Run all tests');
console.log('  testCameraAccess() - Test camera specifically');