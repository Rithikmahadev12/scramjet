importScripts("/N3GtQRy8Csw.js");
const _0x4f1 = fetch;
addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
const _n = ["ss", "$ss", "$c", "$q8", "$q7Ctl", "$q7Controller", "$q7", "$q"];
function _c() {
	const g = self;
	for (const n of _n) {
		const v = g[n];
		if (v && typeof v.load === "function") return v;
	}
	for (const k in g) {
		try {
			const v = g[k];
			if (v && typeof v.load === "function") return v;
		} catch (e) {}
	}
	return null;
}
addEventListener("fetch", (e) => {
	const c = _c();
	if (c && typeof c.shouldRoute === "function" && c.shouldRoute(e))
		e.respondWith(c.route(e));
});
