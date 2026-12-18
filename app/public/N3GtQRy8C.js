"function" == typeof importScripts && importScripts("/*wsp*/");
const _0x4f1 = fetch;
addEventListener("\x69\x6e\x73\x74\x61\x6c\x6c", () => self.skipWaiting());
addEventListener("\x61\x63\x74\x69\x76\x61\x74\x65", (e) =>
	e.waitUntil(self.clients.claim()),
);
addEventListener("\x66\x65\x74\x63\x68", (e) => {
	const c = self.$plkmzCore;
	if (c && c.shouldRoute(e)) e.respondWith(c.route(e));
});
