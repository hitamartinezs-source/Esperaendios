// Caché del código y la interfaz estática, nunca de datos personales.
// No añadir rutas privadas, sesiones ni respuestas de Firebase/API a esta lista.
const CACHE_NAME = "espera-en-dios-static-v117";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./supabase-config.js",
  "./supabase-app.js",
  "./icons/icon.svg",
  "./assets/mascota-espera.svg",
  "./assets/mascota-principio.svg",
  "./assets/semillita-huevo.jpg",
  "./assets/potro-bebe.jpg",
  "./assets/guardian-camino-nino.jpg",
  "./assets/leon-recien-nacido.jpg",
  "./assets/ornitorrinco-bebe.jpg",
  "./assets/dragon-nino.jpg",
  "./assets/oveja-rebano-recien-nacido.jpg",
  "./assets/mensajero-dios-nino.jpg",
  "./assets/lucero-huevo.jpg",
  "./assets/esperin-nino.jpg",
  "./assets/dragon-adolescente.jpg",
  "./assets/dragon-adulto.jpg",
  "./assets/dragon-anciano.jpg",
  "./assets/dragon-bebe.jpg",
  "./assets/dragon-huevo.jpg",
  "./assets/dragon-joven.jpg",
  "./assets/dragon-recien-nacido.jpg",
  "./assets/esperin-adolescente.jpg",
  "./assets/esperin-adulto.jpg",
  "./assets/esperin-anciano.jpg",
  "./assets/esperin-bebe.jpg",
  "./assets/esperin-huevo.jpg",
  "./assets/esperin-joven.jpg",
  "./assets/esperin-recien-nacido.jpg",
  "./assets/guardian-camino-adolescente.jpg",
  "./assets/guardian-camino-adulto.jpg",
  "./assets/guardian-camino-anciano.jpg",
  "./assets/guardian-camino-bebe.jpg",
  "./assets/guardian-camino-huevo.jpg",
  "./assets/guardian-camino-joven.jpg",
  "./assets/guardian-camino-recien-nacido.jpg",
  "./assets/leon-adolescente.jpg",
  "./assets/leon-adulto.jpg",
  "./assets/leon-anciano.jpg",
  "./assets/leon-bebe.jpg",
  "./assets/leon-huevo.jpg",
  "./assets/leon-joven.jpg",
  "./assets/leon-nino.jpg",
  "./assets/lucero-adolescente.jpg",
  "./assets/lucero-adulto.jpg",
  "./assets/lucero-anciano.jpg",
  "./assets/lucero-bebe.jpg",
  "./assets/lucero-joven.jpg",
  "./assets/lucero-nino.jpg",
  "./assets/lucero-recien-nacido.jpg",
  "./assets/mensajero-dios-adolescente.jpg",
  "./assets/mensajero-dios-adulto.jpg",
  "./assets/mensajero-dios-anciano.jpg",
  "./assets/mensajero-dios-bebe.jpg",
  "./assets/mensajero-dios-huevo.jpg",
  "./assets/mensajero-dios-joven.jpg",
  "./assets/mensajero-dios-recien-nacido.jpg",
  "./assets/ornitorrinco-adolescente.jpg",
  "./assets/ornitorrinco-adulto.jpg",
  "./assets/ornitorrinco-anciano.jpg",
  "./assets/ornitorrinco-huevo.jpg",
  "./assets/ornitorrinco-joven.jpg",
  "./assets/ornitorrinco-nino.jpg",
  "./assets/ornitorrinco-recien-nacido.jpg",
  "./assets/oveja-rebano-adolescente.jpg",
  "./assets/oveja-rebano-adulto.jpg",
  "./assets/oveja-rebano-anciano.jpg",
  "./assets/oveja-rebano-bebe.jpg",
  "./assets/oveja-rebano-huevo.jpg",
  "./assets/oveja-rebano-joven.jpg",
  "./assets/oveja-rebano-nino.jpg",
  "./assets/potro-adolescente.jpg",
  "./assets/potro-adulto.jpg",
  "./assets/potro-anciano.jpg",
  "./assets/potro-huevo.jpg",
  "./assets/potro-joven.jpg",
  "./assets/potro-nino.jpg",
  "./assets/potro-recien-nacido.jpg",
  "./assets/semillita-adolescente.jpg",
  "./assets/semillita-adulto.jpg",
  "./assets/semillita-anciano.jpg",
  "./assets/semillita-bebe.jpg",
  "./assets/semillita-joven.jpg",
  "./assets/semillita-nino.jpg",
  "./assets/semillita-recien-nacido.jpg",
  "./mascota-reto.js",
  "./mascota-virtual.js",
  "./mascota-virtual.css",
  "./mascota-mundo.js",
  "./mascota-familia.js",
  "./mascota-familia.css",
  "./mascota-recompensas.js",
  "./mascota-ornitorrinco.js"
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


self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {}
  const title = payload.title || "Espera en Dios";
  const options = {
    body: payload.body || "Un hermano necesita acompañamiento. Dedícale una oración.",
    icon: "./icons/icon.svg?v=16",
    badge: "./icons/icon.svg?v=16",
    tag: payload.tag || "espera-en-dios-help",
    renotify: true,
    data: { url: payload.url || "./" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./", self.registration.scope).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.registration.scope) && "focus" in client) {
        await client.focus();
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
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
