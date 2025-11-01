export function requestPosition(options = {
    enableHighAccuracy: true, timeout: 8000, maximumAge: 0}) {
    return new Promise((resolve, reject) => {
        if (!('geolocation' in navigator)) {
            reject(new Error('Геолокация не поддерживается браузером'));
            return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
}

export function buildOsmLink(lat, lon, zoom = 15) {
    const url = `https://www.openstreetmap.org/#map=${zoom}/${lat}/${lon}`;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Моя геолокация (OpenStreetMap)';
    return {url, element: a};
}

export function buildGeoPayload(mark, lat, lon) {
    return JSON.stringify({type: mark, lat, lon, ts: Date.now()});
}
