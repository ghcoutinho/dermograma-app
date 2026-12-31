/* Dermograma — Canídeos Silvestres · service worker
   Cache-first: depois da primeira visita o app abre sem internet. */
const CACHE = "derma-v31";
const ASSETS = ["./","./index.html","./manifest.webmanifest",
                "./icon-192.png","./icon-512.png","./icon-maskable.png","./pdf.min.js","./pdf.worker.min.js",
                "./municipios.json","./drive-script.txt"];

/* arquivos grandes do 3D: cache proprio, que nao e baixado de novo a cada versao.
   Trocar o numero quando lobo3d.js ou lobo_guara.glb mudar. */
const CACHE_3D = "derma-3d-2";
const ASSETS_3D = ["./lobo3d.js","./lobo_guara.glb"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
  /* se falhar, nao impede a atualizacao do app: baixa no primeiro uso do 3D */
  e.waitUntil(caches.open(CACHE_3D).then(c => Promise.all(ASSETS_3D.map(a =>
    c.match(a).then(h => h || c.add(a))))).catch(() => {}));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE_3D).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;          /* nao intercepta terceiros */
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(resp => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(/\/lobo(3d\.js|_guara\.glb)$/.test(url.pathname) ? CACHE_3D : CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        }
        return resp;
      }).catch(() => e.request.mode === "navigate" ? caches.match("./index.html") : Response.error());     /* offline: devolve o app */
    })
  );
});
