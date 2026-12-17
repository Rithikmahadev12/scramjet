importScripts("/nsdtqw/xpcuwad.s");

addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
addEventListener("fetch", (e) => {
	if ($yebeseController.shouldRoute(e)) {
		e.respondWith($yebeseController.route(e));
	}
});
