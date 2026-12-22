var CACHE = "gids-v1";
var ASSETS = ["./", "icon-180.png", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
function fromCache(req){
  return caches.match(req, {ignoreSearch:true}).then(function(r){ return r || caches.match("./"); });
}
function networkFirst(req){
  return new Promise(function(resolve){
    var done = false;
    function finish(res){ if (!done && res) { done = true; resolve(res); } }
    var timer = setTimeout(function(){ fromCache(req).then(finish); }, 4000);
    fetch(req).then(function(res){
      clearTimeout(timer);
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
      finish(res);
    }).catch(function(){
      clearTimeout(timer);
      fromCache(req).then(function(r){ finish(r || Response.error()); });
    });
  });
}
function cacheFirst(req){
  return caches.match(req).then(function(r){
    return r || fetch(req).then(function(res){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); return res; });
  });
}
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(networkFirst(req));
  else if (url.hostname === "unpkg.com") e.respondWith(cacheFirst(req));
});
