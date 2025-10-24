const videoElement = document.getElementById('webcam');
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');
const filterSelect = document.getElementById('filter-select');
const startBtn = document.getElementById('start-camera');
const stopBtn = document.getElementById('stop-camera');

let mediaStream = null;

async function startCamera() {
    try {
        const constraints = {
            video: {
                width: { ideal: 640, max: 1280 },
                height: { ideal: 480, max: 720 },
                facingMode: 'user'
            },
            audio: false
        };

        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        videoElement.srcObject = mediaStream;

        videoElement.onloadedmetadata = () => {
            canvas.width = videoElement.videoWidth;
            canvas.height = videoElement.videoHeight;
            startBtn.textContent = 'Camera Started';
            startBtn.disabled = true;
            stopBtn.disabled = false;
        };

        await videoElement.play();
        startFilterLoop();

        // Remove any error messages
        const errorDiv = document.querySelector('.error');
        if (errorDiv) {
            errorDiv.remove();
        }

    } catch (error) {
        console.error('Camera error:', error);
        showError(error);
    }
}

function stopCamera() {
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

function showError(error) {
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

function startFilterLoop() {
    function applyFilter() {
        if (!mediaStream) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const filter = filterSelect.value;
        if (filter !== 'none') {
            // Simple filter examples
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

        requestAnimationFrame(applyFilter);
    }

    applyFilter();
}

// Event listeners
startBtn.addEventListener('click', startCamera);
stopBtn.addEventListener('click', stopCamera);

filterSelect.addEventListener('change', () => {
    console.log('Filter changed to:', filterSelect.value);
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    stopBtn.disabled = true;
});