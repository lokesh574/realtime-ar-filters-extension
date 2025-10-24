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

self.addEventListener('fetch', (event) => {
    // Handle fetch events if necessary
});