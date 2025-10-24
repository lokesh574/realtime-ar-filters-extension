// MediaPipe loader for Chrome extension
class MediaPipeLoader {
    constructor() {
        this.faceMeshModel = null;
        this.handsModel = null;
        this.isLoaded = false;
    }

    async loadFaceMesh() {
        if (this.faceMeshModel) return this.faceMeshModel;

        try {
            // Load MediaPipe Face Mesh from CDN
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js';
            document.head.appendChild(script);

            await new Promise((resolve, reject) => {
                script.onload = resolve;
                script.onerror = reject;
            });

            // Wait for FaceMesh to be available
            await this.waitForGlobal('FaceMesh');

            this.faceMeshModel = new window.FaceMesh({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                }
            });

            // Import and use config
            let config = null;
            try {
                const configModule = await import('./config.js');
                config = configModule.default;
            } catch (configError) {
                console.warn('Could not load MediaPipe config, using defaults:', configError);
                config = {
                    faceMesh: {
                        maxNumFaces: 1,
                        refineLandmarks: true,
                        minDetectionConfidence: 0.5,
                        minTrackingConfidence: 0.5
                    }
                };
            }

            // Configure the model
            this.faceMeshModel.setOptions(config.faceMesh);

            return this.faceMeshModel;
        } catch (error) {
            console.error('Failed to load MediaPipe Face Mesh:', error);
            throw error;
        }
    }

    async loadHands() {
        if (this.handsModel) return this.handsModel;

        try {
            // Load MediaPipe Hands from CDN
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
            document.head.appendChild(script);

            await new Promise((resolve, reject) => {
                script.onload = resolve;
                script.onerror = reject;
            });

            // Wait for Hands to be available
            await this.waitForGlobal('Hands');

            this.handsModel = new window.Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            // Import and use config
            let config = null;
            try {
                const configModule = await import('./config.js');
                config = configModule.default;
            } catch (configError) {
                console.warn('Could not load MediaPipe config, using defaults:', configError);
                config = {
                    hands: {
                        maxNumHands: 2,
                        modelComplexity: 1,
                        minDetectionConfidence: 0.5,
                        minTrackingConfidence: 0.5
                    }
                };
            }

            // Configure the model
            this.handsModel.setOptions(config.hands);

            return this.handsModel;
        } catch (error) {
            console.error('Failed to load MediaPipe Hands:', error);
            throw error;
        }
    }

    waitForGlobal(globalName, timeout = 10000) {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();

            function check() {
                if (window[globalName]) {
                    resolve();
                } else if (Date.now() - startTime > timeout) {
                    reject(new Error(`Timeout waiting for ${globalName}`));
                } else {
                    setTimeout(check, 100);
                }
            }

            check();
        });
    }

    async loadAll() {
        try {
            await Promise.all([
                this.loadFaceMesh(),
                this.loadHands()
            ]);
            this.isLoaded = true;
            console.log('All MediaPipe models loaded successfully');
            return { faceMeshModel: this.faceMeshModel, handsModel: this.handsModel };
        } catch (error) {
            console.error('Failed to load MediaPipe models:', error);
            throw error;
        }
    }
}

// Create singleton instance
const mediaLoader = new MediaPipeLoader();

export { mediaLoader as loadMediaPipeModels };