// Caché del código y la interfaz estática, nunca de datos personales.
// No añadir rutas privadas, sesiones ni respuestas de Firebase/API a esta lista.
const CACHE_NAME = "espera-en-dios-static-v14";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./supabase-config.js",
  "./supabase-app.js",
  "./icons/icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("espera-en-dios-static-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Las navegaciones siempre consultan la red. Solo se usa el HTML estático
  // de demostración como alternativa offline; nunca se almacena la respuesta.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("./index.html"))
    );
    return;
  }

  // No interceptar ni almacenar API, datos de usuario o rutas desconocidas.
  const staticUrl = STATIC_ASSETS
    .map((asset) => new URL(asset, self.registration.scope).href)
    .find((assetUrl) => assetUrl === url.href);

  if (!staticUrl) return;

  // Los módulos de acceso y la configuración pública deben actualizarse
  // desde la red en cada visita; si no hay conexión, se usa la última copia.
  const networkFirst = url.pathname.endsWith("/supabase-app.js")
    || url.pathname.endsWith("/supabase-config.js");

  if (networkFirst) {
    event.respondWith(
      fetch(request).then((response) => {
        if (!response.ok) return response;
        return caches.open(CACHE_NAME)
          .then((cache) => cache.put(staticUrl, response.clone()))
          .catch(() => {})
          .then(() => response);
      }).catch(() => caches.match(staticUrl))
    );
    return;
  }

  event.respondWith(
    caches.match(staticUrl).then((cached) => cached || fetch(request))
  );
});
