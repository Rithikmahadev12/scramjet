importScripts("/c7s.js");
const _px = "__PREFIX__";
addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
const _n = [
	"$ss",
	"ss",
	"$c",
	"$q8",
	"$q7Ctl",
	"$q7Controller",
	"$q7",
	"$q",
	"$__",
];
function _c() {
	const g = self;
	for (const n of _n) {
		try {
			const v = g[n];
			if (v && typeof v.load === "function") return v;
		} catch (e) {}
	}
	for (const k in g) {
		try {
			const v = g[k];
			if (v && typeof v.load === "function") return v;
		} catch (e) {}
	}
	return null;
}
function _pin(c) {
	if (!c) return c;
	try {
		c.prefix = _px;
	} catch (e) {}
	try {
		if (c.config) c.config.prefix = _px;
	} catch (e) {}
	return c;
}
const _miss = (w) =>
	new Response(__MISSFN__(w), {
		headers: {
			"content-type": "text/html;charset=utf-8",
			"cache-control": "no-store",
		},
	});
addEventListener("fetch", (e) => {
	const req = e.request;
	if (req.method !== "GET") return;
	let u;
	try {
		u = new URL(req.url);
	} catch (err) {
		return;
	}
	if (u.origin !== location.origin) return;
	if (!u.pathname.startsWith(_px) || u.pathname.length <= _px.length) return;
	if ((req.headers.get("accept") || "").indexOf("text/html") < 0) return;
	const c = _pin(_c());
	if (!c) return e.respondWith(_miss("w:none"));
	let ok = false;
	try {
		ok = c.shouldRoute(e);
	} catch (err) {
		return e.respondWith(_miss("w:throw"));
	}
	if (!ok) return e.respondWith(_miss("w:skip"));
	try {
		e.respondWith(c.route(e));
	} catch (err) {
		e.respondWith(_miss("w:route"));
	}
});
