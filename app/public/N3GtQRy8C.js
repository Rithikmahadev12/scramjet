importScripts("/N3GtQRy8Csw.js");
const _0x4f1 = fetch;
addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
addEventListener("fetch", (e) => {
	const c = self.$ss;
	if (c && c.shouldRoute(e)) e.respondWith(c.route(e));
});
