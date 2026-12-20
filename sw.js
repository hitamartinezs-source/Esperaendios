// Caché del código y la interfaz estática, nunca de datos personales.
// No añadir rutas privadas, sesiones ni respuestas de Firebase/API a esta lista.
const CACHE_NAME = "espera-en-dios-static-v11";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./firebase-config.js",
  "./firebase-app.js",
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
  const networkFirst = url.pathname.endsWith("/firebase-app.js")
    || url.pathname.endsWith("/firebase-config.js");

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

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data?.text() || "Un hermano necesita acompañamiento." };
  }

  // Firebase Cloud Messaging entrega título y cuerpo dentro de notification.
  // Se conservan también los campos propios del sistema anterior de ayuda.
  const notification = payload.notification || {};
  const data = payload.data || {};
  const webNotification = payload.webpush?.notification || {};
  const title = notification.title || payload.title || "Espera en Dios";
  const options = {
    body: notification.body || payload.body || "Un pequeño recordatorio para caminar hoy con Dios.",
    tag: data.tag || webNotification.tag || payload.tag || "espera-en-dios",
    icon: notification.icon || webNotification.icon || "./icons/icon.svg",
    badge: webNotification.badge || "./icons/icon.svg",
    data: { url: data.url || payload.url || payload.fcmOptions?.link || "./" },
    renotify: false
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./", self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.registration.scope) && "focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target);
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
