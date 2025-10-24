const videoElement = document.getElementById('webcam');
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');
const filterSelect = document.getElementById('filter-select');
const startBtn = document.getElementById('start-camera');
const stopBtn = document.getElementById('stop-camera');

let mediaStream = null;
let faceMeshFilter = null;
let isFilterActive = false;
let permissionManager = null;

// Import the FaceMeshFilter class
async function loadFaceMeshFilter() {
    try {
        const module = await import('../content/filters/faceMesh.js');
        return new module.default();
    } catch (error) {
        console.error('Failed to load FaceMeshFilter:', error);
        return null;
    }
}

// Import the camera permission manager
async function loadPermissionManager() {
    try {
        const module = await import('../util/cameraPermissions.js');
        return new module.default();
    } catch (error) {
        console.error('Failed to load CameraPermissionManager:', error);
        return null;
    }
}

async function startCamera() {
    try {
        // Initialize permission manager if not already done
        if (!permissionManager) {
            permissionManager = await loadPermissionManager();
        }

        // Clear any existing errors
        clearErrors();

        console.log('Starting camera with permission manager...');
        startBtn.disabled = true;
        startBtn.textContent = 'Starting...';

        const result = await permissionManager.requestWithFallback();

        if (result.success) {
            mediaStream = result.stream;
            videoElement.srcObject = mediaStream;

            videoElement.onloadedmetadata = async () => {
                canvas.width = videoElement.videoWidth;
                canvas.height = videoElement.videoHeight;
                startBtn.textContent = 'Camera Started';
                startBtn.disabled = true;
                stopBtn.disabled = false;

                // Initialize face detection
                console.log('Initializing face detection...');
                faceMeshFilter = await loadFaceMeshFilter();
                if (faceMeshFilter) {
                    console.log('Face detection loaded successfully');
                    await startFilterLoop();
                } else {
                    console.warn('Face detection failed to load, using fallback filters');
                    startSimpleFilterLoop();
                }
            };

            await videoElement.play();
            console.log('Camera started successfully');

        } else {
            // Show error using the permission manager's error formatting
            showPermissionError(result.error);
            startBtn.disabled = false;
            startBtn.textContent = 'Start Camera';
        }

    } catch (error) {
        console.error('Unexpected camera error:', error);
        showError(error);
        startBtn.disabled = false;
        startBtn.textContent = 'Start Camera';
    }
}

function stopCamera() {
    // Stop face detection
    if (faceMeshFilter) {
        faceMeshFilter.stopDetection();
        isFilterActive = false;
    }

    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }

    videoElement.srcObject = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    startBtn.textContent = 'Start Camera';
    startBtn.disabled = false;
    stopBtn.disabled = true;
}

function clearErrors() {
    const existingErrors = document.querySelectorAll('.error, .camera-error');
    existingErrors.forEach(error => error.remove());
}

function showPermissionError(errorInfo) {
    clearErrors();

    if (permissionManager) {
        const errorElement = permissionManager.createErrorElement(errorInfo);

        // Add event listeners for error actions
        const retryBtn = errorElement.querySelector('.retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                clearErrors();
                startCamera();
            });
        }

        const instructionsBtn = errorElement.querySelector('.instructions-btn');
        if (instructionsBtn) {
            instructionsBtn.addEventListener('click', () => {
                permissionManager.showPermissionInstructions();
            });
        }

        document.body.insertBefore(errorElement, document.getElementById('camera-container'));
    }
}

function showError(error) {
    clearErrors();

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';

    let message = 'Camera access failed. ';
    switch (error.name) {
        case 'NotAllowedError':
            message += 'Please allow camera access and try again.';
            break;
        case 'NotFoundError':
            message += 'No camera device found.';
            break;
        case 'NotReadableError':
            message += 'Camera is being used by another application.';
            break;
        default:
            message += error.message || 'Unknown error occurred.';
    }

    errorDiv.textContent = message;
    document.body.insertBefore(errorDiv, document.getElementById('camera-container'));
}

async function startFilterLoop() {
    if (!faceMeshFilter) {
        console.error('FaceMeshFilter not available');
        startSimpleFilterLoop();
        return;
    }

    try {
        // Set up custom results callback for applying filters
        faceMeshFilter.onResults = (results) => {
            if (!mediaStream) return;

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const selectedFilter = filterSelect.value;

            if (results.multiFaceLandmarks && selectedFilter !== 'none') {
                for (const landmarks of results.multiFaceLandmarks) {
                    // Apply the selected filter
                    faceMeshFilter.applyFilter(selectedFilter, ctx, landmarks, canvas.width, canvas.height);

                    // Optionally draw face mesh for debugging (comment out for production)
                    // faceMeshFilter.drawLandmarks(ctx, landmarks, canvas.width, canvas.height);
                }
            }
        };

        // Start face detection
        await faceMeshFilter.startDetection(videoElement, canvas);
        isFilterActive = true;
        console.log('Face detection and filtering started successfully');

    } catch (error) {
        console.error('Failed to start face detection:', error);
        // Fallback to simple filters
        startSimpleFilterLoop();
    }
}

function startSimpleFilterLoop() {
    console.log('Using simple fallback filters');

    function applySimpleFilter() {
        if (!mediaStream) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const filter = filterSelect.value;
        if (filter !== 'none') {
            // Simple filter examples (fallback)
            switch (filter) {
                case 'glasses':
                    ctx.fillStyle = 'rgba(0, 0, 255, 0.3)';
                    ctx.fillRect(canvas.width * 0.2, canvas.height * 0.3, canvas.width * 0.6, canvas.height * 0.15);
                    break;
                case 'mask':
                    ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
                    ctx.fillRect(canvas.width * 0.25, canvas.height * 0.4, canvas.width * 0.5, canvas.height * 0.3);
                    break;
                case 'hat':
                    ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
                    ctx.fillRect(canvas.width * 0.3, canvas.height * 0.1, canvas.width * 0.4, canvas.height * 0.2);
                    break;
            }
        }

        requestAnimationFrame(applySimpleFilter);
    }

    applySimpleFilter();
}

// Event listeners
startBtn.addEventListener('click', startCamera);
stopBtn.addEventListener('click', stopCamera);

filterSelect.addEventListener('change', () => {
    console.log('Filter changed to:', filterSelect.value);

    // If face detection is active, the filter will be applied automatically
    // Otherwise, the simple filter loop will handle it
    if (isFilterActive && faceMeshFilter) {
        console.log('Face-based filter will be applied on next detection');
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    stopBtn.disabled = true;

    // Initialize permission manager
    console.log('Initializing camera permission manager...');
    permissionManager = await loadPermissionManager();

    if (permissionManager) {
        // Check current permission status
        const permissionStatus = await permissionManager.checkPermission();
        console.log('Current camera permission status:', permissionStatus);

        if (permissionStatus === 'granted') {
            console.log('Camera permission already granted');
        } else if (permissionStatus === 'denied') {
            console.log('Camera permission denied');
            showPermissionError({
                title: 'Camera Permission Denied',
                message: 'Camera access was previously denied. Please enable it in your browser settings.',
                action: 'instructions'
            });
        }
    }
});