const CACHE_NAME = "vts-app-v2";
const STATIC_ASSETS = ["manifest.json", "school.css", "logo.jpeg", "school.jpeg", "i18n.js", "printdocs.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.status === 200 && !url.pathname.endsWith(".apk") && !url.pathname.endsWith("version.json")) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(
    self.registration.showNotification(d.title || "Vedians", {
      body: d.body || "",
      icon: "logo.jpeg",
      badge: "logo.jpeg",
      vibrate: [200, 100, 200],
      data: { url: d.url || "index.html" }
    })
  );
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || "index.html";
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => {
      for (const c of l) { if ("focus" in c) return c.focus(); }
      return clients.openWindow(u);
    })
  );
});
