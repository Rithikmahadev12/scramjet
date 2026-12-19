importScripts("/N3GtQRy8Csw.js");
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
	new Response(
		'<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>frame</title>' +
			"<style>html,body{margin:0;height:100%;background:#0d1222;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}" +
			"#s{position:fixed;left:7px;bottom:7px;z-index:2;background:#000a;color:#8fa3c8;padding:2px 7px;border-radius:5px;font:12px system-ui}</style></head>" +
			'<body><iframe id="f"></iframe><div id="s">' +
			w +
			'</div><script>(function(){var f=document.getElementById("f"),' +
			'q=new URLSearchParams(location.search),g=q.get("g");function go(u){if(u){f.src=u}}' +
			'if(g){try{go(atob(g.replace(/-/g,"+").replace(/_/g,"/")))}catch(e){}}else if(!sessionStorage.getItem("sb-m"))' +
			'{sessionStorage.setItem("sb-m","1");location.reload();return}' +
			'addEventListener("message",function(e){var d=e.data;if(d&&d.t==="m"&&d.u)go(d.u)});' +
			'if(parent!==self)parent.postMessage({t:"m"},"*")})();<\/script></body></html>',
		{
			headers: {
				"content-type": "text/html;charset=utf-8",
				"cache-control": "no-store",
			},
		},
	);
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
