/* Offline cache for the app shell.
   Bump CACHE whenever you change any file below, or phones will keep
   serving the old copy. Your plans are in localStorage and aren't touched. */
var CACHE = "supper-ledger-v2";

var SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./js/foods.js",
  "./js/meals.js",
  "./js/plan.js",
  "./js/app.js",
  "./icon.svg",
  "./apple-touch-icon.png",
  "./manifest.webmanifest"
];

var FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", function(ev){
  ev.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(ev){
  ev.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

/* Cache first so a dead signal in the grocery store doesn't matter, then
   refresh the cache in the background. Only the app's own files and fonts. */
self.addEventListener("fetch", function(ev){
  if(ev.request.method !== "GET") return;
  var url = new URL(ev.request.url);
  var mine = url.origin === self.location.origin;
  if(!mine && FONT_HOSTS.indexOf(url.hostname) < 0) return;

  ev.respondWith(
    caches.match(ev.request, { ignoreSearch: mine }).then(function(cached){
      var network = fetch(ev.request).then(function(res){
        if(res && (res.ok || res.type === "opaque")){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(ev.request, copy); });
        }
        return res;
      }).catch(function(){ return cached; });
      return cached || network;
    })
  );
});
