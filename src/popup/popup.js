const videoElement = document.getElementById('webcam');
const filterSelect = document.getElementById('filter-select');
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');
const startCameraBtn = document.getElementById('start-camera');

let mediaStream = null;
let currentFilter = null;

async function initCamera() {
    try {
        // Check if getUserMedia is available
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('getUserMedia is not supported in this browser');
        }

        // Request camera access with specific constraints
        const constraints = {
            video: {
                width: { ideal: 360, max: 640 },
                height: { ideal: 270, max: 480 },
                facingMode: 'user'
            },
            audio: false
        };

        console.log('Requesting camera access...');
        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

        if (videoElement) {
            videoElement.srcObject = mediaStream;
            await videoElement.play();
            console.log('Camera initialized successfully');

            // Hide any previous error messages
            const existingError = document.querySelector('.error-message');
            if (existingError) {
                existingError.remove();
            }
        }
    } catch (error) {
        console.error('Error accessing webcam:', error);
        showError(getErrorMessage(error));
    }
}

function getErrorMessage(error) {
    console.log('Error name:', error.name);
    console.log('Error message:', error.message);

    switch (error.name) {
        case 'NotAllowedError':
            return 'Camera access was denied. Please click the camera icon in the address bar and allow camera access, then refresh the page.';
        case 'NotFoundError':
            return 'No camera found. Please connect a camera and try again.';
        case 'NotReadableError':
            return 'Camera is already in use by another application. Please close other applications using the camera.';
        case 'OverconstrainedError':
            return 'Camera does not support the required settings. Trying with default settings...';
        case 'SecurityError':
            return 'Camera access blocked due to security settings. Please check your browser permissions.';
        default:
            return `Camera error: ${error.message || 'Unknown error occurred'}. Please check your camera permissions and try again.`;
    }
}

function showError(message) {
    // Remove any existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    // Show the camera button for permission errors
    if (message.includes('denied') || message.includes('blocked')) {
        if (startCameraBtn) {
            startCameraBtn.style.display = 'block';
            startCameraBtn.textContent = 'Enable Camera Access';
        }
    }

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        color: #d32f2f;
        background-color: #ffebee;
        border: 1px solid #ffcdd2;
        border-radius: 4px;
        padding: 12px;
        margin: 10px 0;
        font-size: 12px;
        line-height: 1.4;
        text-align: left;
        max-width: 100%;
        box-sizing: border-box;
    `;

    document.getElementById('popup-container').appendChild(errorDiv);

    // Add retry button for certain errors
    if (message.includes('denied') || message.includes('blocked')) {
        const retryButton = document.createElement('button');
        retryButton.textContent = 'Try Again';
        retryButton.style.cssText = `
            margin-top: 8px;
            padding: 6px 12px;
            background-color: #1976d2;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
        `;
        retryButton.onclick = () => {
            errorDiv.remove();
            initCamera();
        };
        errorDiv.appendChild(retryButton);
    }
}

function applyFilter(filter) {
    if (currentFilter) {
        currentFilter.stop();
    }
    currentFilter = filter;
    if (currentFilter) {
        currentFilter.start(videoElement);
    }
}

videoElement.addEventListener('loadedmetadata', () => {
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
});

function renderFilter() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const selectedFilter = filterSelect.value;

    if (selectedFilter !== 'none') {
        // Example: Draw a placeholder rectangle for the filter
        ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.fillRect(100, 100, 200, 50);
    }

    requestAnimationFrame(renderFilter);
}

// Initialize camera when popup loads
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Popup loaded, initializing camera...');

    // Add camera button click handler
    if (startCameraBtn) {
        startCameraBtn.addEventListener('click', () => {
            startCameraBtn.style.display = 'none';
            initCamera();
        });
    }

    // Add open camera tab button handler
    const openCameraBtn = document.getElementById('open-camera');
    if (openCameraBtn) {
        openCameraBtn.addEventListener('click', () => {
            chrome.tabs.create({
                url: chrome.runtime.getURL('src/camera/camera.html')
            });
        });
    }

    // Try to initialize camera automatically (but don't worry if it fails)
    setTimeout(() => {
        initCamera();
    }, 100);

    // Start render loop
    renderFilter();
});

filterSelect.addEventListener('change', () => {
    const selectedFilter = filterSelect.value;
    console.log('Filter selected:', selectedFilter);
    // Apply filter logic here
});

// Clean up when popup closes
window.addEventListener('beforeunload', () => {
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
    }
});