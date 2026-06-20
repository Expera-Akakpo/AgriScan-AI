const CACHE_NAME = "agriscan-cache-v1";
const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/src/main.tsx",
  "/src/App.tsx",
  "/src/index.css",
  "/manifest.json"
];

// Install Event
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Caching essential assets for offline usage...");
      return cache.addAll(ASSETS_TO_CACHE);
    }).catch(err => console.error("Cache setup error on install:", err))
  );
});

// Activate Event
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("Removing outdated service worker cache:", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
});

// Fetch Event - Network First with local Cache Fallback
self.addEventListener("fetch", (event) => {
  // Only intercept HTTP/S GET requests
  if (!event.request.url.startsWith(self.location.origin) || event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Cache the updated version of assets if response is valid
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Fallback to cache when internet connection fails
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // If accessing a page, return a basic offline error notice text
          if (event.request.headers.get("accept").includes("text/html")) {
            return new Response(
              "<h1>AgriScan IA: Connexion Interrompue</h1><p>Veuillez vérifier votre réseau de données ou vous rapprocher d'un émetteur.</p>",
              { headers: { "Content-Type": "text/html; charset=utf-8" } }
            );
          }
        });
      })
  );
});
