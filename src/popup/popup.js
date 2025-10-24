const videoElement = document.getElementById('webcam');
const filterSelect = document.getElementById('filter-select');
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');
const startCameraBtn = document.getElementById('start-camera');

let mediaStream = null;
let currentFilter = null;
let faceDetectionEngine = null;
let isProcessing = false;
let frameCount = 0;
let fpsStartTime = Date.now();

// Load and initialize lightweight face detection (CSP-safe)
async function initializeFaceDetection() {
    try {
        console.log('🔧 Loading CSP-safe face detection...');

        // Load the lightweight face detection module (no external dependencies)
        const module = await import('../util/lightweightFaceDetection.js');
        faceDetectionEngine = new module.default();

        // Initialize the engine (uses browser APIs or simulation)
        const success = await faceDetectionEngine.initialize();
        if (!success) {
            throw new Error('Failed to initialize face detection');
        }

        // Set up results callback for real-time processing
        faceDetectionEngine.onResults(onFaceDetectionResults);

        console.log('✅ CSP-safe face detection ready');
        return true;

    } catch (error) {
        console.error('❌ Failed to initialize face detection:', error);
        return false;
    }
}

// Handle face detection results - called continuously for each frame
function onFaceDetectionResults(results) {
    if (!isProcessing) return;

    // Performance monitoring
    const frameStart = performance.now();

    // Clear canvas for new frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply selected filter if face is detected
    const selectedFilter = filterSelect.value;
    if (results.faces && results.faces.length > 0 && selectedFilter !== 'none') {
        // Only log occasionally to avoid spam
        if (frameCount % 60 === 0) { // Every ~2 seconds at 30fps
            console.log(`📊 Face detected! Method: ${results.method} | Processing ${results.faces.length} face(s)`);
        }

        for (const landmarks of results.faces) {
            // Apply the selected AR filter based on face landmarks
            applyARFilter(selectedFilter, landmarks);
        }

        // Show detection method info (small text at bottom)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '10px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Detection: ${results.method}`, 5, canvas.height - 5);

    } else if (selectedFilter !== 'none') {
        // Show message when no face detected
        ctx.fillStyle = '#FF6B6B';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('👤 Please look at the camera', canvas.width / 2, canvas.height / 2);

        if (results.method === 'motion-tracking') {
            ctx.fillText('Move your head to help detection', canvas.width / 2, canvas.height / 2 + 20);
        } else {
            ctx.fillText('Move closer for better detection', canvas.width / 2, canvas.height / 2 + 20);
        }

        // Show detection method info
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '10px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Detection: ${results.method}`, 5, canvas.height - 5);
    }

    // Performance logging and FPS counter
    frameCount++;
    const frameTime = performance.now() - frameStart;

    // Calculate and log FPS every second
    const now = Date.now();
    if (now - fpsStartTime >= 1000) {
        const fps = frameCount;
        console.log(`📈 Real-time tracking: ${fps} FPS | Frame time: ${frameTime.toFixed(2)}ms | Method: ${results.method}`);
        frameCount = 0;
        fpsStartTime = now;
    }
}

// Apply AR filters based on face landmarks - REAL-TIME TRACKING
function applyARFilter(filterType, landmarks) {
    switch (filterType) {
        case 'glasses':
            drawGlasses(landmarks);
            break;
        case 'mask':
            drawMask(landmarks);
            break;
        case 'hat':
            drawHat(landmarks);
            break;
    }
}

// Draw glasses filter that follows eye movement
function drawGlasses(landmarks) {
    // MediaPipe landmark indices for eyes
    const leftEye = landmarks[33];   // Left eye center
    const rightEye = landmarks[362]; // Right eye center
    const leftEyeOuter = landmarks[130];
    const rightEyeOuter = landmarks[359];

    // Calculate positions and scale based on face size
    const leftX = leftEye.x * canvas.width;
    const leftY = leftEye.y * canvas.height;
    const rightX = rightEye.x * canvas.width;
    const rightY = rightEye.y * canvas.height;

    // Calculate glasses frame size based on eye distance
    const eyeDistance = Math.sqrt(Math.pow(rightX - leftX, 2) + Math.pow(rightY - leftY, 2));
    const lensRadius = eyeDistance * 0.25;

    // Glasses style
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(100, 149, 237, 0.3)'; // Cornflower blue tint

    // Left lens
    ctx.beginPath();
    ctx.ellipse(leftX, leftY, lensRadius, lensRadius * 0.8, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Right lens
    ctx.beginPath();
    ctx.ellipse(rightX, rightY, lensRadius, lensRadius * 0.8, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Bridge between glasses
    ctx.beginPath();
    ctx.moveTo(leftX + lensRadius * 0.7, leftY);
    ctx.lineTo(rightX - lensRadius * 0.7, rightY);
    ctx.stroke();

    // Temples (arms of glasses)
    const templeLength = eyeDistance * 0.5;
    ctx.beginPath();
    ctx.moveTo(leftX - lensRadius, leftY);
    ctx.lineTo(leftX - lensRadius - templeLength, leftY - 10);
    ctx.moveTo(rightX + lensRadius, rightY);
    ctx.lineTo(rightX + lensRadius + templeLength, rightY - 10);
    ctx.stroke();
}

// Draw face mask that follows mouth and nose
function drawMask(landmarks) {
    // Key landmarks for mask positioning
    const noseTip = landmarks[1];
    const noseBase = landmarks[2];
    const leftCheek = landmarks[116];
    const rightCheek = landmarks[345];
    const upperLip = landmarks[13];
    const lowerLip = landmarks[14];
    const chin = landmarks[175];

    // Calculate mask dimensions
    const centerX = (leftCheek.x + rightCheek.x) * canvas.width / 2;
    const centerY = (noseTip.y + chin.y) * canvas.height / 2;
    const maskWidth = Math.abs(rightCheek.x - leftCheek.x) * canvas.width * 0.8;
    const maskHeight = Math.abs(chin.y - noseBase.y) * canvas.height * 0.7;

    // Draw medical mask
    ctx.fillStyle = 'rgba(135, 206, 235, 0.8)'; // Light blue medical mask
    ctx.strokeStyle = '#4682B4';
    ctx.lineWidth = 2;

    // Main mask body (rounded rectangle)
    const radius = maskWidth * 0.1;
    ctx.beginPath();

    // Create rounded rectangle manually for compatibility
    const x = centerX - maskWidth / 2;
    const y = centerY - maskHeight / 2;
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + maskWidth - radius, y);
    ctx.quadraticCurveTo(x + maskWidth, y, x + maskWidth, y + radius);
    ctx.lineTo(x + maskWidth, y + maskHeight - radius);
    ctx.quadraticCurveTo(x + maskWidth, y + maskHeight, x + maskWidth - radius, y + maskHeight);
    ctx.lineTo(x + radius, y + maskHeight);
    ctx.quadraticCurveTo(x, y + maskHeight, x, y + maskHeight - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    // Mask pleats (horizontal lines)
    ctx.strokeStyle = 'rgba(70, 130, 180, 0.6)';
    ctx.lineWidth = 1;
    const pleatCount = 3;
    for (let i = 1; i <= pleatCount; i++) {
        const y = centerY - maskHeight / 2 + (maskHeight * i / (pleatCount + 1));
        ctx.beginPath();
        ctx.moveTo(centerX - maskWidth / 2 + 20, y);
        ctx.lineTo(centerX + maskWidth / 2 - 20, y);
        ctx.stroke();
    }
}

// Draw hat that follows head movement
function drawHat(landmarks) {
    // Forehead landmarks for hat positioning
    const forehead = landmarks[10];
    const leftForehead = landmarks[21];
    const rightForehead = landmarks[251];
    const topHead = landmarks[10]; // Approximate top of head

    // Calculate hat position and size
    const hatCenterX = forehead.x * canvas.width;
    const hatCenterY = forehead.y * canvas.height - 80; // Position above forehead
    const hatWidth = Math.abs(rightForehead.x - leftForehead.x) * canvas.width * 1.2;
    const hatHeight = 60;

    // Draw party hat
    ctx.fillStyle = 'rgba(255, 69, 0, 0.8)'; // Orange red hat
    ctx.strokeStyle = '#DC143C';
    ctx.lineWidth = 3;

    // Hat cone (triangle)
    ctx.beginPath();
    ctx.moveTo(hatCenterX, hatCenterY - hatHeight);
    ctx.lineTo(hatCenterX - hatWidth / 2, hatCenterY);
    ctx.lineTo(hatCenterX + hatWidth / 2, hatCenterY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hat brim (ellipse at base)
    ctx.fillStyle = 'rgba(220, 20, 60, 0.8)';
    ctx.beginPath();
    ctx.ellipse(hatCenterX, hatCenterY, hatWidth / 2, 15, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Hat decoration (pom-pom at top)
    ctx.fillStyle = '#FFD700'; // Gold pom-pom
    ctx.beginPath();
    ctx.arc(hatCenterX, hatCenterY - hatHeight, 8, 0, 2 * Math.PI);
    ctx.fill();
}

async function initCamera() {
    try {
        // Check if getUserMedia is available
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('getUserMedia is not supported in this browser');
        }

        console.log('Requesting camera access...');

        // Request camera access with optimized constraints for face detection
        const constraints = {
            video: {
                width: { ideal: 640, max: 640 },
                height: { ideal: 480, max: 480 },
                facingMode: 'user',
                frameRate: { ideal: 30 } // Target 30 FPS for smooth tracking
            },
            audio: false
        };

        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

        if (videoElement) {
            videoElement.srcObject = mediaStream;

            // Wait for video metadata to load
            await new Promise((resolve) => {
                videoElement.onloadedmetadata = resolve;
            });

            // Set canvas size to match video
            canvas.width = videoElement.videoWidth;
            canvas.height = videoElement.videoHeight;

            await videoElement.play();
            console.log('Camera initialized successfully');

            // Start face detection pipeline
            await startFaceDetectionPipeline();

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

// Start the face detection pipeline
async function startFaceDetectionPipeline() {
    try {
        console.log('🚀 Starting face detection pipeline...');

        // Initialize face detection engine
        const success = await initializeFaceDetection();
        if (!success) {
            throw new Error('Failed to initialize face detection');
        }

        // Start real-time detection
        isProcessing = true;
        await faceDetectionEngine.startDetection(videoElement, canvas);

        console.log('✅ Face detection pipeline active - real-time tracking started');
        return true;

    } catch (error) {
        console.error('❌ Failed to start face detection pipeline:', error);
        // Fallback to simple mode without face detection
        console.log('🔄 Falling back to simple camera mode');
        showSimpleCameraFeed();
        return false;
    }
}

// Fallback: Simple camera feed without face detection
function showSimpleCameraFeed() {
    function drawVideoFrame() {
        if (videoElement && !videoElement.paused && !videoElement.ended) {
            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

            // Draw simple overlay if filter selected
            const selectedFilter = filterSelect.value;
            if (selectedFilter !== 'none') {
                drawSimpleFilter(selectedFilter);
            }

            requestAnimationFrame(drawVideoFrame);
        }
    }
    drawVideoFrame();
}

// Simple fallback filters (static positioning)
function drawSimpleFilter(filterType) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    switch (filterType) {
        case 'glasses':
            ctx.fillStyle = 'rgba(0, 0, 255, 0.5)';
            ctx.fillRect(centerX - 100, centerY - 30, 200, 60);
            break;
        case 'mask':
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.fillRect(centerX - 80, centerY, 160, 80);
            break;
        case 'hat':
            ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
            ctx.fillRect(centerX - 60, centerY - 120, 120, 60);
            break;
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

// Handle filter selection changes
function onFilterChange() {
    const selectedFilter = filterSelect.value;
    console.log('Filter changed to:', selectedFilter);

    // Filter application happens automatically in onFaceMeshResults()
    // No need to restart anything - just change the filter type
}

// Initialize camera when popup loads
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🎥 Popup loaded, initializing real-time face tracking...');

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

    // Add filter change handler
    if (filterSelect) {
        filterSelect.addEventListener('change', onFilterChange);
    }

    // Auto-initialize camera with a small delay
    setTimeout(() => {
        initCamera();
    }, 100);
});

// Clean up resources when popup closes
window.addEventListener('beforeunload', () => {
    console.log('🧹 Cleaning up resources...');

    // Stop face processing
    isProcessing = false;

    // Clean up face detection engine
    if (faceDetectionEngine) {
        faceDetectionEngine.close();
        faceDetectionEngine = null;
    }

    // Stop media stream
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => {
            track.stop();
            console.log('🛑 Stopped track:', track.kind);
        });
        mediaStream = null;
    }
});