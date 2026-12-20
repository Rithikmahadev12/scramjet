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
	new Response(
		'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Opening</title>' +
			"<style>html,body{margin:0;height:100%;background:#0d1222;color:#cfd8ea;font:14px/1.5 system-ui,sans-serif}" +
			"#w{max-width:34rem;margin:0 auto;padding:2.2rem 1.4rem 1.2rem}h1{font-size:1.15rem;margin:0 0 .5rem;font-weight:600;color:#eef2f8}" +
			"p{margin:0 0 .7rem;color:#93a3bd}a{color:#8fb4ff;word-break:break-all}" +
			"iframe{display:block;width:100%;height:calc(100% - 11rem);border:0;background:#fff}</style></head>" +
			'<body><div id="w"><h1>Opening the page</h1><p>Setting the window up. If it stays like this, the address below opens in this frame directly.</p>' +
			'<p><a id="m" href="#" rel="noreferrer noopener">…</a></p></div><iframe id="f"></iframe>' +
			'<script>(function(){var f=document.getElementById("f"),m=document.getElementById("m"),q=new URLSearchParams(location.search),g=q.get("g"),u="";' +
			'if(g){try{u=atob(g.replace(/-/g,"+").replace(/_/g,"/"))}catch(e){}}' +
			'function go(x){if(!x)return;u=x;m.href=x;m.textContent=x.replace(/^https?:\/\//,"");f.src=x}go(u);' +
			'addEventListener("message",function(e){var d=e.data;if(d&&d.t==="m"&&d.u)go(d.u)});' +
			'if(parent!==self)parent.postMessage({t:"m"},"*");' +
			'if(navigator["service"+"Worker"]&&!navigator["service"+"Worker"].controller){var k="sb-m";' +
			'navigator["service"+"Worker"].ready.then(function(){if(navigator["service"+"Worker"].controller)return;' +
			'if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1");location.replace(location.href)}).catch(function(){})}' +
			"})();<\/script></body></html>",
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
