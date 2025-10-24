import { loadMediaPipeModels } from '../../mediapipe/loader.js';

class FaceMeshFilter {
    constructor() {
        this.faceMesh = null;
        this.isRunning = false;
        this.animationId = null;
        this.onResults = null;
    }

    async initialize() {
        try {
            console.log('Initializing Face Mesh filter...');
            const mediaLoader = await loadMediaPipeModels;
            this.faceMesh = await mediaLoader.loadFaceMesh();

            // Set up results callback
            this.faceMesh.onResults((results) => {
                if (this.onResults) {
                    this.onResults(results);
                }
            });

            console.log('Face Mesh filter initialized successfully');
            return true;
        } catch (error) {
            console.error('Failed to initialize Face Mesh filter:', error);
            return false;
        }
    }

    async startDetection(videoElement, canvas) {
        if (!this.faceMesh) {
            const initialized = await this.initialize();
            if (!initialized) {
                throw new Error('Failed to initialize Face Mesh');
            }
        }

        this.isRunning = true;
        const ctx = canvas.getContext('2d');

        // Set up results callback for drawing
        this.onResults = (results) => {
            if (!this.isRunning) return;

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (results.multiFaceLandmarks) {
                for (const landmarks of results.multiFaceLandmarks) {
                    this.drawLandmarks(ctx, landmarks, canvas.width, canvas.height);
                }
            }
        };

        // Start the detection loop
        const detect = async () => {
            if (!this.isRunning || videoElement.paused || videoElement.ended) {
                return;
            }

            try {
                await this.faceMesh.send({ image: videoElement });
            } catch (error) {
                console.error('Face detection error:', error);
            }

            if (this.isRunning) {
                this.animationId = requestAnimationFrame(detect);
            }
        };

        detect();
    }

    drawLandmarks(ctx, landmarks, canvasWidth, canvasHeight) {
        // Draw face mesh points
        ctx.fillStyle = '#00FF00';
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 1;

        // Draw key facial landmarks
        for (let i = 0; i < landmarks.length; i++) {
            const point = landmarks[i];
            const x = point.x * canvasWidth;
            const y = point.y * canvasHeight;

            // Draw small circles for landmarks
            ctx.beginPath();
            ctx.arc(x, y, 1, 0, 2 * Math.PI);
            ctx.fill();
        }

        // Draw face outline (connecting specific landmark points)
        this.drawFaceOutline(ctx, landmarks, canvasWidth, canvasHeight);
    }

    drawFaceOutline(ctx, landmarks, canvasWidth, canvasHeight) {
        // Face contour indices (MediaPipe face mesh)
        const faceOval = [
            10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
            397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
            172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
        ];

        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let i = 0; i < faceOval.length; i++) {
            const point = landmarks[faceOval[i]];
            const x = point.x * canvasWidth;
            const y = point.y * canvasHeight;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();
        ctx.stroke();
    }

    stopDetection() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.onResults = null;
    }

    // Apply specific filters based on face landmarks
    applyFilter(filterType, ctx, landmarks, canvasWidth, canvasHeight) {
        if (!landmarks || landmarks.length === 0) return;

        switch (filterType) {
            case 'glasses':
                this.drawGlasses(ctx, landmarks, canvasWidth, canvasHeight);
                break;
            case 'mask':
                this.drawMask(ctx, landmarks, canvasWidth, canvasHeight);
                break;
            case 'hat':
                this.drawHat(ctx, landmarks, canvasWidth, canvasHeight);
                break;
        }
    }

    drawGlasses(ctx, landmarks, canvasWidth, canvasHeight) {
        // Left eye center (approximate)
        const leftEye = landmarks[33];
        const rightEye = landmarks[362];

        const leftX = leftEye.x * canvasWidth;
        const leftY = leftEye.y * canvasHeight;
        const rightX = rightEye.x * canvasWidth;
        const rightY = rightEye.y * canvasHeight;

        // Draw glasses frame
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'rgba(0, 0, 255, 0.3)';

        // Left lens
        ctx.beginPath();
        ctx.ellipse(leftX, leftY, 30, 20, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Right lens
        ctx.beginPath();
        ctx.ellipse(rightX, rightY, 30, 20, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Bridge
        ctx.beginPath();
        ctx.moveTo(leftX + 30, leftY);
        ctx.lineTo(rightX - 30, rightY);
        ctx.stroke();
    }

    drawMask(ctx, landmarks, canvasWidth, canvasHeight) {
        // Get mouth and nose area landmarks
        const noseTip = landmarks[1];
        const mouthLeft = landmarks[61];
        const mouthRight = landmarks[291];
        const chin = landmarks[18];

        ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 2;

        // Draw mask area
        ctx.beginPath();
        ctx.ellipse(
            (mouthLeft.x + mouthRight.x) * canvasWidth / 2,
            (noseTip.y + chin.y) * canvasHeight / 2,
            Math.abs(mouthRight.x - mouthLeft.x) * canvasWidth / 2 + 20,
            Math.abs(chin.y - noseTip.y) * canvasHeight / 2 + 10,
            0, 0, 2 * Math.PI
        );
        ctx.fill();
        ctx.stroke();
    }

    drawHat(ctx, landmarks, canvasWidth, canvasHeight) {
        // Get forehead landmarks
        const forehead = landmarks[10];
        const leftForehead = landmarks[21];
        const rightForehead = landmarks[251];

        const centerX = forehead.x * canvasWidth;
        const centerY = forehead.y * canvasHeight - 60;
        const width = Math.abs(rightForehead.x - leftForehead.x) * canvasWidth + 40;

        ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
        ctx.strokeStyle = '#00AA00';
        ctx.lineWidth = 2;

        // Draw hat
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width / 2, 40, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Hat brim
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 20, width / 2 + 20, 10, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
    }
}

export default FaceMeshFilter;