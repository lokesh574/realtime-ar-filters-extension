// This file contains the JavaScript logic for the options page, handling user settings and preferences.

document.addEventListener('DOMContentLoaded', () => {
    const saveButton = document.getElementById('save-settings');
    const resetButton = document.getElementById('reset-settings');
    const filterSelect = document.getElementById('filter-select');

    // Load saved settings
    chrome.storage.sync.get(['selectedFilter'], (data) => {
        if (data.selectedFilter) {
            filterSelect.value = data.selectedFilter;
        }
    });

    // Save settings
    saveButton.addEventListener('click', () => {
        const selectedFilter = filterSelect.value;
        chrome.storage.sync.set({ selectedFilter }, () => {
            alert('Settings saved!');
        });
    });

    // Reset settings to default
    resetButton.addEventListener('click', () => {
        filterSelect.value = 'default'; // Assuming 'default' is a valid option
        chrome.storage.sync.set({ selectedFilter: 'default' }, () => {
            alert('Settings reset to default!');
        });
    });
});