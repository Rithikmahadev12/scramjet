importScripts("/c7s.js");
const _px = "__PREFIX__";
addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
const _n = [
	"$q8",
	"$ss",
	"ss",
	"$c",
	"$q7Ctl",
	"$q7Controller",
	"$q7",
	"$q",
	"$__",
];
const _ok = (v) =>
	!!v && typeof v.shouldRoute === "function" && typeof v.route === "function";
function _c() {
	const g = self;
	for (const n of _n) {
		try {
			const v = g[n];
			if (_ok(v)) return v;
		} catch (e) {}
	}
	for (const k in g) {
		try {
			const v = g[k];
			if (_ok(v)) return v;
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
	let u;
	try {
		u = new URL(req.url);
	} catch (err) {
		return;
	}
	if (u.origin !== location.origin) return;
	if (!u.pathname.startsWith(_px) || u.pathname.length <= _px.length) return;
	const nav =
		req.mode === "navigate" ||
		(req.headers.get("accept") || "").indexOf("text/html") >= 0;
	const c = _pin(_c());
	if (!c) {
		if (nav) e.respondWith(_miss("w:none"));
		return;
	}
	let ok = false;
	try {
		ok = c.shouldRoute(e);
	} catch (err) {
		if (nav) e.respondWith(_miss("w:throw"));
		return;
	}
	if (!ok) {
		if (nav) e.respondWith(_miss("w:skip"));
		return;
	}
	try {
		const r = c.route(e);
		e.respondWith(nav ? Promise.resolve(r).catch(() => _miss("w:route")) : r);
	} catch (err) {
		if (nav) e.respondWith(_miss("w:route"));
	}
});
