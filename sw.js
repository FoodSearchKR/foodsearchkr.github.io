/* FoodSearch KR 앱용 서비스워커: 항상 최신 내용을 먼저 받고, 인터넷이 끊기면 마지막으로 본 화면을 보여 줌 */
const C = "fs-app-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(["/", "/manifest.json", "/img/icon-192.png"])).catch(() => {})); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname === "/sw.js") return;
  const key = u.origin + u.pathname;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok && res.type === "basic") { const cp = res.clone(); caches.open(C).then((c) => c.put(key, cp)); }
    return res;
  }).catch(() => caches.match(key).then((m) => m || (r.mode === "navigate" ? caches.match(location.origin + "/") : Response.error()))));
});
