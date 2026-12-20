importScripts("/polygon/polygon.sw.js");

addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
addEventListener("fetch", (e) => {
	if ($yebeseController.shouldRoute(e)) {
		e.respondWith($yebeseController.route(e));
	}
});
