// Camera permissions utility for Chrome extension
class CameraPermissionManager {
    constructor() {
        this.permissionStatus = null;
        this.onPermissionChange = null;
    }

    async checkPermission() {
        try {
            // Check if the Permissions API is supported
            if ('permissions' in navigator) {
                const result = await navigator.permissions.query({ name: 'camera' });
                this.permissionStatus = result.state;

                // Listen for permission changes
                result.onchange = () => {
                    this.permissionStatus = result.state;
                    if (this.onPermissionChange) {
                        this.onPermissionChange(result.state);
                    }
                };

                return result.state;
            } else {
                // Fallback: try to access camera to determine permission
                return await this.testCameraAccess();
            }
        } catch (error) {
            console.error('Failed to check camera permission:', error);
            return 'prompt';
        }
    }

    async testCameraAccess() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' },
                audio: false
            });

            // Immediately stop the stream since we're just testing
            stream.getTracks().forEach(track => track.stop());
            return 'granted';
        } catch (error) {
            switch (error.name) {
                case 'NotAllowedError':
                    return 'denied';
                case 'NotFoundError':
                    return 'no-device';
                case 'NotReadableError':
                    return 'in-use';
                default:
                    return 'prompt';
            }
        }
    }

    async requestPermission() {
        try {
            console.log('Requesting camera permission...');

            const constraints = {
                video: {
                    width: { ideal: 640, max: 1280 },
                    height: { ideal: 480, max: 720 },
                    facingMode: 'user'
                },
                audio: false
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);

            // Permission granted, return the stream
            console.log('Camera permission granted');
            return { success: true, stream, error: null };

        } catch (error) {
            console.error('Camera permission denied or error:', error);

            let errorMessage = this.getErrorMessage(error);
            return { success: false, stream: null, error: errorMessage };
        }
    }

    getErrorMessage(error) {
        switch (error.name) {
            case 'NotAllowedError':
                return {
                    title: 'Camera Access Denied',
                    message: 'Please allow camera access and refresh the page. Click the camera icon in the address bar to change permissions.',
                    action: 'retry'
                };
            case 'NotFoundError':
                return {
                    title: 'No Camera Found',
                    message: 'Please connect a camera device and try again.',
                    action: 'retry'
                };
            case 'NotReadableError':
                return {
                    title: 'Camera In Use',
                    message: 'Camera is being used by another application. Please close other apps using the camera.',
                    action: 'retry'
                };
            case 'OverconstrainedError':
                return {
                    title: 'Camera Settings Issue',
                    message: 'Camera does not support the required settings. Trying with default settings...',
                    action: 'fallback'
                };
            case 'SecurityError':
                return {
                    title: 'Security Error',
                    message: 'Camera access blocked by browser security settings.',
                    action: 'instructions'
                };
            default:
                return {
                    title: 'Camera Error',
                    message: error.message || 'Unknown camera error occurred.',
                    action: 'retry'
                };
        }
    }

    async requestWithFallback() {
        // Try with ideal constraints first
        let result = await this.requestPermission();

        if (!result.success && result.error.action === 'fallback') {
            console.log('Trying fallback camera constraints...');

            // Try with minimal constraints
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false
                });

                return { success: true, stream, error: null };
            } catch (fallbackError) {
                console.error('Fallback camera request also failed:', fallbackError);
                return { success: false, stream: null, error: this.getErrorMessage(fallbackError) };
            }
        }

        return result;
    }

    createErrorElement(error) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'camera-error';
        errorDiv.innerHTML = `
            <div class="error-header">${error.title}</div>
            <div class="error-message">${error.message}</div>
            ${error.action === 'retry' ? '<button class="retry-btn">Try Again</button>' : ''}
            ${error.action === 'instructions' ? '<button class="instructions-btn">Show Instructions</button>' : ''}
        `;

        // Style the error element
        errorDiv.style.cssText = `
            background-color: #ffebee;
            border: 1px solid #ffcdd2;
            border-radius: 8px;
            padding: 16px;
            margin: 16px 0;
            color: #d32f2f;
            font-family: Arial, sans-serif;
        `;

        const headerStyle = `
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 8px;
        `;

        const messageStyle = `
            font-size: 14px;
            line-height: 1.4;
            margin-bottom: 12px;
        `;

        const buttonStyle = `
            background-color: #1976d2;
            color: white;
            border: none;
            border-radius: 4px;
            padding: 8px 16px;
            cursor: pointer;
            font-size: 14px;
            margin-right: 8px;
        `;

        errorDiv.querySelector('.error-header').style.cssText = headerStyle;
        errorDiv.querySelector('.error-message').style.cssText = messageStyle;

        const retryBtn = errorDiv.querySelector('.retry-btn');
        if (retryBtn) {
            retryBtn.style.cssText = buttonStyle;
        }

        const instructionsBtn = errorDiv.querySelector('.instructions-btn');
        if (instructionsBtn) {
            instructionsBtn.style.cssText = buttonStyle;
        }

        return errorDiv;
    }

    showPermissionInstructions() {
        const instructions = `
        To enable camera access:
        1. Click the camera icon in your browser's address bar
        2. Select "Allow" for camera access
        3. Refresh the page
        
        If you don't see the camera icon:
        1. Go to browser Settings > Privacy & Security > Site Settings
        2. Find "Camera" settings
        3. Add this site to allowed sites
        `;

        alert(instructions);
    }
}

export default CameraPermissionManager;