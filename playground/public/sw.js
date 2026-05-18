const CACHE_NAME = "basketball-shot-v2";
const APP_SHELL = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/maskable-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches
            .keys()
            .then(cacheNames =>
                Promise.all(
                    cacheNames
                        .filter(cacheName => cacheName !== CACHE_NAME)
                        .map(cacheName => caches.delete(cacheName))
                )
            )
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") {
        return;
    }

    const requestUrl =
        new URL(event.request.url);

    const isSameOrigin =
        requestUrl.origin === self.location.origin;

    const isDocumentRequest =
        event.request.mode === "navigate"
        || event.request.destination === "document";

    if (isSameOrigin && isDocumentRequest) {
        event.respondWith(networkFirst(event.request));
        return;
    }

    event.respondWith(
        cacheFirst(event.request)
    );
});

function networkFirst(request) {
    return fetch(request)
        .then(response => {
            if (response.ok) {
                const responseToCache =
                    response.clone();

                caches
                    .open(CACHE_NAME)
                    .then(cache => cache.put(request, responseToCache));
            }

            return response;
        })
        .catch(() => caches.match(request).then(cachedResponse => {
            return cachedResponse ?? caches.match("./index.html");
        }));
}

function cacheFirst(request) {
    return caches.match(request).then(cachedResponse => {
        if (cachedResponse) {
            return cachedResponse;
        }

        return fetch(request).then(response => {
            const shouldCache =
                response.ok
                && new URL(request.url).origin === self.location.origin;

            if (shouldCache) {
                const responseToCache =
                    response.clone();

                caches
                    .open(CACHE_NAME)
                    .then(cache => cache.put(request, responseToCache));
            }

            return response;
        });
    });
}
