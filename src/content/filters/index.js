export const filters = {
    faceMesh: null,
    hands: null,
    activeFilter: null,
};

export function loadFilters() {
    return Promise.all([
        import('./faceMesh').then(module => {
            filters.faceMesh = module.default;
        }),
        import('./hands').then(module => {
            filters.hands = module.default;
        }),
    ]);
}

export function applyFilter(filterName, videoElement) {
    if (filters[filterName]) {
        filters.activeFilter = filters[filterName];
        filters.activeFilter.apply(videoElement);
    }
}

export function removeFilter() {
    if (filters.activeFilter) {
        filters.activeFilter.remove();
        filters.activeFilter = null;
    }
}