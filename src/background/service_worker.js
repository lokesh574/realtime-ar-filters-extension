self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
});

self.addEventListener('message', (event) => {
    console.log('Message received from the client:', event.data);
    // Handle messages from the content script or popup
});

// Note: Removed empty fetch event handler to prevent navigation overhead
// If you need to intercept network requests in the future, add the fetch handler back
// with proper event.respondWith() logic