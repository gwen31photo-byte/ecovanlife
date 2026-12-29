var V = "ecovanlife-vlt-20261229b";
var B = "/guides/budget-vanlife";
var SHELL = [
  B,
  B + "/manifest.webmanifest",
  "/images/icon-192.png",
  "/images/icon-512.png",
  "/guides/budget-vanlife/vlc-data.js",
  "/guides/budget-vanlife/vlc-engine.js",
  "/guides/budget-vanlife/vlc-ui.js",
];
self.addEventListener("install", function (e) {
  e.waitUntil(
    caches
      .open(V)
      .then(function (c) {
        return c.addAll(SHELL);
      })
      .then(function () {
        return self.skipWaiting();
      }),
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches
      .keys()
      .then(function (k) {
        return Promise.all(
          k
            .filter(function (n) {
              return n.indexOf("ecovanlife-vlt-") === 0 && n !== V;
            })
            .map(function (n) {
              return caches.delete(n);
            }),
        );
      })
      .then(function () {
        return self.clients.claim();
      }),
  );
});
function put(k, r) {
  var c = r.clone();
  caches.open(V).then(function (ca) {
    ca.put(k, c);
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    if (u.pathname === B || u.pathname === B + "/") {
      e.respondWith(
        fetch(req)
          .then(function (r) {
            if (r && r.ok) put(B, r);
            return r;
          })
          .catch(function () {
            return caches.match(B);
          }),
      );
    }
    return;
  }
  if (
    u.pathname.indexOf(B) === 0 ||
    u.pathname.indexOf("/images/icon-") === 0
  ) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (m) {
        var f = fetch(req)
          .then(function (r) {
            if (r && r.ok) put(req, r);
            return r;
          })
          .catch(function () {
            return m;
          });
        return m || f;
      }),
    );
  }
});
