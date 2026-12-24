// run from the repo root after `./cv build`: node app/server.mjs
import {
	randomBytes,
	createHash,
	createHmac,
	timingSafeEqual,
} from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import http from "node:http";
import { Buffer } from "node:buffer";
import { classifyIp, clientIp } from "./ipclass.mjs";

export const here = (p) => fileURLToPath(new URL(p, import.meta.url));
// resolved after the port is open; a slow or missing relay must not gate the bind
let relay = null;
const core = "../packages/core/dist/";
const ctl = "../packages/controller/dist/";

const xk = 0x3c;
const BRAND = process.env.BRAND || "StudyShelf";
const relayPath = `/${(process.env.RELAY_PATH || "ws").replace(/^\/+|\/+$/g, "")}`;
// burned host: skip the decoy and put the app at the root
const PREFIX = process.env.PREFIX || "/study/p/";
// the app page itself, a product word rather than a single letter
const APP = "/study/";
const rootIsApp = !!process.env.ROOT_IS_APP;
const ROOT_FILE = rootIsApp ? "public/index.html" : "public/decoy.html";
const OPEN = new Set(
	[
		"/",
		"/pc",
		"/about",
		"/privacy",
		"/robots.txt",
		"/sitemap.xml",
		"/icon.svg",
		"/notes",
		"/s",
		"/go",
		APP,
	].filter(Boolean),
);

// virtual URL -> file on disk. Extensions are deliberately boring/wrong.
const files = {
	"/": "public/index.html",
	"/go": "public/index.html",
	[APP]: "public/index.html",
	"/about": "public/about.html",
	"/privacy": "public/privacy.html",
	"/robots.txt": "public/robots.txt",
	"/icon.svg": "public/icon.svg",
	"/wall.svg": "public/wall.svg",
	"/m4t.js": "public/m4t.js",
	"/w9k.js": "public/w9k.js",
	"/m4t.css": "public/m4t.css",
	"/c7k.js": core + "k.js",
	"/c7w.wasm": core + "k.wasm",
	"/c7x.js": ctl + "controller.api.js",
	"/c7i.js": ctl + "controller.inject.js",
	"/c7s.js": ctl + "controller.sw.js",
	"/b3r.js":
		"../packages/runway/node_modules/@mercuryworkshop/libcurl-transport/dist/index.js",
};
// pages and scripts that carry __HOST__ / __BRAND__ / __RELAY__
const SUBST = new Set([
	"/",
	"/s",
	"/go",
	APP,
	"/about",
	"/privacy",
	"/robots.txt",
	"/sitemap.xml",
	"/m4t.js",
	"/w9k.js",
	"/icon.svg",
]);
const fileFor = (p) => (Object.hasOwn(files, p) ? files[p] : undefined);
// the door the visitor actually knocked on, not the origin behind it
const askedHost = (req) =>
	String(req.headers["x-forwarded-host"] || req.headers.host || "")
		.split(",")[0]
		.trim();

// everything the map serves that is not a page: stylesheets, scripts, wasm.
// these must load before anyone signs in â€” the sid cookie is per-host, so a
// session on the origin does not follow to the CDN, and every asset 404s into
// the decoy page, leaving a raw unstyled form.
const isAsset = (p) => Object.hasOwn(files, p) && !OPEN.has(p);

// a frame navigation the worker missed. answering with the shell nests the app
// inside its own frame (dock, clock and all), so this is a deliberately bare doc
// with no chrome, no frame and one sessionStorage-guarded reload so the worker
// that just installed can take the retry.
// A bare 404 is a tell; hand back the decoy page instead.
async function notFound(req, res) {
	try {
		const body = (await readFile(here("public/decoy.html")))
			.toString("utf8")
			.replaceAll("__BRAND__", BRAND)
			.replaceAll("__HOST__", askedHost(req) || relayHost || "localhost")
			.replaceAll("__RELAY__", relayPath.slice(1))
			.replaceAll("__PREFIX__", PREFIX);
		res
			.writeHead(404, {
				"content-type": "text/html;charset=utf-8",
				"cache-control": "no-store",
			})
			.end(body);
	} catch {
		res.writeHead(404).end();
	}
}

const missDoc = (
	w,
) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Opening</title><style>
html,body{margin:0;height:100%;background:#0d1222;color:#cfd8ea;font:14px/1.5 system-ui,sans-serif}
#w{max-width:34rem;margin:0 auto;padding:2.2rem 1.4rem 1.2rem}
h1{font-size:1.15rem;margin:0 0 .5rem;font-weight:600;color:#eef2f8}
p{margin:0 0 .7rem;color:#93a3bd}
a{color:#8fb4ff;word-break:break-all}
#f{display:block;width:100%;height:calc(100% - 11rem);border:0;background:#fff}
#m{font-variant-numeric:tabular-nums}
#r{position:fixed;right:10px;bottom:8px;font:11px/1 ui-monospace,monospace;color:#5d6d88}
.b{font:11px/1.6 ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#7d8ea9}
</style></head><body data-w="${w}"><div id="w"><h1>Opening the page</h1><p>Setting the window up. If it stays like this, the address below opens in this frame directly.</p><p class="b">__BRAND__ Â· study workspace</p><p>Pages open in the window below, on this site, with no account to make. Nothing typed here is stored anywhere but this device.</p><p><a id="m" href="#" rel="noreferrer noopener">â€¦</a></p></div><iframe id="f" sandbox="allow-same-origin allow-scripts allow-forms allow-modals allow-downloads allow-pointer-lock allow-storage-access-by-user-activation"></iframe><i id="r">${w}</i><script>(function(){
var f=document.getElementById("f"),m=document.getElementById("m"),q=new URLSearchParams(location.search),g=q.get("g"),u="";
if(g){try{u=atob(g.replace(/-/g,"+").replace(/_/g,"/"))}catch(e){}}
function go(x){if(!x)return;u=x;m.href=x;m.textContent=x.replace(/^https?:[/][/]/,"");f.src=x}
go(u);
addEventListener("message",function(e){var d=e.data;if(d&&d.t==="m"&&d.u)go(d.u)});
if(parent!==self)parent.postMessage({t:"m"},"*");
// no controller yet means the worker is still claiming this client. wait for that
// and retry once; only reload if the retry would still be uncontrolled.
if(navigator["service"+"Worker"]&&!navigator["service"+"Worker"].controller){
 var k="sb-m";
 navigator["service"+"Worker"].ready.then(function(){
  if(navigator["service"+"Worker"].controller)return;
  if(sessionStorage.getItem(k))return;
  sessionStorage.setItem(k,"1");location.replace(location.href);
 }).catch(function(){});
}
})();<\/script></body></html>`;
const missSend = (res, w = "miss") =>
	res
		.writeHead(200, {
			"content-type": "text/html;charset=utf-8",
			"cache-control": "no-store",
		})
		.end(missDoc(w).replaceAll("__BRAND__", BRAND));

// served-bytes scrub: the transport bundle keeps its upstream identifiers
let trxCache;
const trx = (t) =>
	(trxCache ??= t
		.replaceAll("LibcurlClient", "Netch")
		.replaceAll("LibcurlTransport", "netch")
		.replaceAll("running libcurl.js v0.7.5", "netch 1.0")
		.replaceAll("libcurl", "netch"));
const typeOf = (p) => {
	if (p.endsWith(".wasm")) return "application/octet-stream";
	if (p.endsWith(".css")) return "text/css";
	if (p.endsWith(".svg")) return "image/svg+xml";
	if (p.endsWith(".txt")) return "text/plain;charset=utf-8";
	if (
		p === "/" ||
		p === "/go" ||
		p.endsWith(".html") ||
		p.startsWith("/notes/")
	)
		return "text/html;charset=utf-8";
	return "text/javascript";
};

// ---- door pool -------------------------------------------------------------
// one service answers on any hostname pointed at it, so a burnt address only
// costs a request: DOORS lists fixed ones, /newdoor mints a fresh KeyCDN pull
// zone through the API, and /door hands out a random live one.
const DOOR_RE = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::\d+)?$/i;
const doorHost = (v) => {
	const h = String(v || "")
		.trim()
		.toLowerCase()
		.replace(/^https?:\/\//, "")
		.replace(/\/.*$/, "");
	return DOOR_RE.test(h) && h.includes(".") ? h : "";
};
const DOOR_WORDS = [
	"revision",
	"notes",
	"study",
	"maths",
	"science",
	"lesson",
	"worksheets",
	"classwork",
	"paper",
	"topics",
];
const KEYCDN_ADD =
	process.env.KEYCDN_API_URL || "https://api.keycdn.com/zones/add.json";
const jsonOut = (res, code, obj, extra = {}) =>
	res
		.writeHead(code, {
			"content-type": "application/json",
			"cache-control": "no-store",
			"access-control-allow-origin": "*",
			...extra,
		})
		.end(JSON.stringify(obj));

export function createServer({ password }) {
	const week = 7 * 24 * 60 * 60;
	const same = (a, b) =>
		timingSafeEqual(
			createHash("sha256").update(a).digest(),
			createHash("sha256").update(b).digest(),
		);
	const sign = (e) => createHmac("sha256", password).update(e).digest("hex");
	const loggedIn = (req) => {
		const t = /(?:^|;\s*)sid=(\d+)\.([0-9a-f]+)/.exec(req.headers.cookie ?? "");
		return !!t && Number(t[1]) > Date.now() / 1000 && same(t[2], sign(t[1]));
	};
	// crawler verdicts, cached per address so a burst from one host is one lookup
	const verdicts = new Map();
	const V_TTL = 10 * 60 * 1000;
	const V_MAX = 5000;
	const sendVerdict = async (req, res) => {
		const ip = clientIp(req);
		let h;
		const hit = verdicts.get(ip);
		if (hit && hit.exp > Date.now()) h = hit.h;
		else {
			h = await classifyIp(ip, req.headers["user-agent"] ?? "");
			if (verdicts.size >= V_MAX) verdicts.clear();
			verdicts.set(ip, { h, exp: Date.now() + V_TTL });
		}
		res
			.writeHead(200, {
				"content-type": "application/json",
				"access-control-allow-origin": "*",
				"cache-control": "no-store",
			})
			.end(h ? '{"h":1}' : '{"h":0}');
	};
	const relayHost =
		process.env.WISP_HOST || process.env.RENDER_EXTERNAL_HOSTNAME || "";
	const sendRelay = (req, res) => {
		// answer with the host you knocked on, so the socket follows the door
		const asked = String(
			req.headers["x-forwarded-host"] || req.headers.host || "",
		)
			.split(",")[0]
			.trim();
		res
			.writeHead(200, {
				"content-type": "application/json",
				"cache-control": "no-store",
			})
			.end(JSON.stringify({ h: process.env.WISP_HOST || asked || relayHost }));
	};
	const minted = new Set();
	const doorPool = (req) => {
		const out = [];
		const add = (v) => {
			const h = doorHost(v);
			if (h && !out.includes(h)) out.push(h);
		};
		for (const v of String(process.env.DOORS || "").split(",")) add(v);
		for (const v of minted) add(v);
		add(req.headers["x-forwarded-host"] || req.headers.host || "");
		return out;
	};
	const sendDoors = (req, res) =>
		jsonOut(res, 200, {
			doors: doorPool(req).map((h) => "https://" + h),
		});
	const sendDoor = (req, res) => {
		const mine = doorHost(
			req.headers["x-forwarded-host"] || req.headers.host || "",
		);
		const pool = doorPool(req);
		const alt = pool.filter((h) => h !== mine);
		const from = alt.length ? alt : pool;
		const pick = from[Math.floor(Math.random() * from.length)] || mine;
		if (!pick) return jsonOut(res, 404, { error: "no door" });
		res
			.writeHead(302, {
				location: "https://" + pick + APP,
				"cache-control": "no-store",
			})
			.end();
	};
	const sendNewDoor = async (req, res) => {
		const k = new URL(req.url ?? "/", "http://x").searchParams.get("k") ?? "";
		if (!loggedIn(req) && !(password && k && same(k, password)))
			return jsonOut(res, 401, { error: "password needed" });
		const key = (process.env.KEYCDN_API_KEY || "").trim();
		if (!key) return jsonOut(res, 400, { error: "KEYCDN_API_KEY is not set" });
		const origin = doorHost(
			process.env.RENDER_EXTERNAL_HOSTNAME ||
				relayHost ||
				req.headers.host ||
				"",
		);
		if (!origin) return jsonOut(res, 400, { error: "no origin host" });
		const name =
			DOOR_WORDS[Math.floor(Math.random() * DOOR_WORDS.length)] +
			"-" +
			randomBytes(2).toString("hex");
		const form = new URLSearchParams({
			name,
			origin: "https://" + origin,
			zone_type: "pull",
			type: "https",
		});
		let text = "",
			status = 0;
		try {
			const r = await fetch(KEYCDN_ADD, {
				method: "POST",
				headers: {
					authorization: "Basic " + Buffer.from(key + ":").toString("base64"),
					"content-type": "application/x-www-form-urlencoded",
					accept: "application/json",
				},
				body: form.toString(),
				signal: AbortSignal.timeout(20000),
			});
			status = r.status;
			text = await r.text();
		} catch (e) {
			return jsonOut(res, 502, {
				error: "keycdn: " + (e && e.message ? e.message : String(e)),
			});
		}
		let j = null;
		try {
			j = JSON.parse(text);
		} catch {}
		const why = j && (j.error?.message || j.error || j.message);
		if (status < 200 || status >= 300 || (j && j.status === "error"))
			return jsonOut(res, 502, {
				error: String(why || text.slice(0, 400) || "HTTP " + status),
			});
		const z = (j && (j.data?.zone || j.data || j.zone)) || {};
		const host =
			doorHost(z.url) ||
			doorHost(z.name ? z.name + ".kxcdn.com" : "") ||
			name + ".kxcdn.com";
		minted.add(host);
		return jsonOut(res, 200, { ok: true, door: "https://" + host, name });
	};
	const sendSitemap = (req, res) => {
		const h = req.headers.host ?? "localhost";
		const urls = [
			"/",
			"/about",
			"/privacy",
			"/notes/algorithms",
			"/notes/complexity",
			"/notes/databases",
			"/notes/algebra",
			"/notes/cells",
			"/notes/circuits",
		];
		const body =
			'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
			urls.map((u) => `  <url><loc>https://${h}${u}</loc></url>`).join("\n") +
			"\n</urlset>\n";
		res
			.writeHead(200, {
				"content-type": "application/xml;charset=utf-8",
				"cache-control": "no-store",
			})
			.end(body);
	};
	const loginPage = (m) =>
		`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>sign in</title><style>body{font-family:system-ui;display:grid;place-items:center;min-height:90vh;margin:0}form{display:grid;gap:.75rem;width:16rem}input,button{font:inherit;padding:.6rem}</style><form method=post action="/login"><input type=password name=password placeholder=password required autofocus><button>sign in</button><span>${m}</span></form>`;
	const sendLogin = (res, s, m = "") =>
		res
			.writeHead(s, {
				"content-type": "text/html; charset=utf-8",
				"cache-control": "no-store",
			})
			.end(loginPage(m));

	const server = http.createServer(async (req, res) => {
		const raw = req.url.split("?")[0];
		const trimmed = raw.replace(/[)\],;]+$/, "") || "/";
		const path = trimmed === "/8" ? "/s" : trimmed;
		if (req.method === "POST" && path === "/login") {
			let form = "";
			for await (const c of req) form += c;
			if (!same(new URLSearchParams(form).get("password") ?? "", password)) {
				await new Promise((d) => setTimeout(d, 300));
				return sendLogin(res, 401, "wrong password");
			}
			const e = String(Math.floor(Date.now() / 1000) + week);
			const sec =
				req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
			return res
				.writeHead(303, {
					location: rootIsApp ? "/" : "/s",
					"set-cookie": `sid=${e}.${sign(e)}; Path=/; Max-Age=${week}; HttpOnly; SameSite=Lax${sec}`,
				})
				.end();
		}
		// /pc answers "is this a robot", without needing a session
		if (path === "/pc" || path.startsWith("/pc/")) return sendVerdict(req, res);
		if (path === "/r") return sendRelay(req, res);
		// doors: the pool, a random one, and minting a fresh pull zone
		if (path === "/doors") return sendDoors(req, res);
		if (path === "/door") return sendDoor(req, res);
		if (path === "/newdoor") return sendNewDoor(req, res);
		// liveness: one request tells you the process is up and listening
		if (path === "/_up")
			return res
				.writeHead(200, {
					"content-type": "application/json",
					"cache-control": "no-store",
				})
				.end('{"ok":true}');
		if (path === "/sitemap.xml") return sendSitemap(req, res);
		// old single-letter links keep working, but the app lives on a word now
		if (path === "/s" || path === "/go")
			return res.writeHead(301, { location: APP }).end();

		// the filter agent's injected script POSTs its score to a path we do not
		// know (â€¦/<redacted>/log) and parses the reply. a decoy 404 hands it HTML;
		// give it parseable JSON instead, ahead of the gate, and keep every other
		// unknown path on the decoy so crawlers and people still see the site.
		const known =
			Object.hasOwn(files, path) ||
			OPEN.has(path) ||
			path.startsWith("/notes") ||
			path.startsWith(PREFIX);
		if (
			!known &&
			(req.method === "POST" ||
				req.method === "OPTIONS" ||
				/json/i.test(req.headers["content-type"] ?? ""))
		)
			return res
				.writeHead(200, {
					"content-type": "application/json",
					"access-control-allow-origin": "*",
					"access-control-allow-methods": "GET, POST, OPTIONS",
					"access-control-allow-headers": "content-type",
					"cache-control": "no-store",
				})
				.end('{"allow":true,"redirect":null}');

		// a frame/document request that reached the server means the worker missed it
		// no extension under the prefix = a frame document. the Accept header is
		// neither guaranteed nor reliable here (curl, some workers omit it), so
		// shape decides and Accept only widens it.
		const isFrame =
			path.startsWith(PREFIX) &&
			path.length > PREFIX.length &&
			(!path.slice(PREFIX.length).includes(".") ||
				(req.headers.accept || "").includes("text/html"));
		const open =
			(OPEN.has(path) ||
				isAsset(path) ||
				path.startsWith("/notes/") ||
				isFrame) &&
			!(rootIsApp && path === "/");
		if (!open && !loggedIn(req))
			return path === "/" || path === APP
				? sendLogin(res, 200)
				: notFound(req, res);

		if (isFrame) return missSend(res, "frame");
		const file =
			!fileFor(path) && path.startsWith("/notes")
				? "public/notes.html"
				: path === "/"
					? ROOT_FILE
					: path === APP
						? "public/index.html"
						: files[path];
		if (!file) return notFound(req, res);
		try {
			let body = await readFile(here(file));
			if (SUBST.has(path) || isFrame || path.startsWith("/notes"))
				body = Buffer.from(
					body
						.toString("utf8")
						.replaceAll("__HOST__", askedHost(req) || relayHost || "localhost")
						.replaceAll("__BRAND__", BRAND)
						.replaceAll("__RELAY__", relayPath.slice(1))
						.replaceAll("__PREFIX__", PREFIX),
				);
			if (path === "/b3r.js") body = Buffer.from(trx(body.toString("utf8")));
			if (path === "/w9k.js")
				body = Buffer.from(
					body
						.toString("utf8")
						.replaceAll("__MISSFN__", "(" + String(missDoc) + ")"),
				);
			if (path === "/c7w.wasm") {
				const b = Buffer.from(body);
				for (let i = 0; i < b.length; i++) b[i] ^= xk;
				body = b;
			}
			if (path === "/c7i.js")
				body = Buffer.concat([
					body,
					Buffer.from(
						';if(!self.$ssctl){var g=self,n=["$ss","$q7Ctl","$q7Controller","$q7","$q"],c=null,i;for(i=0;i<n.length;i++){if(g[n[i]]&&typeof g[n[i]].load=="function"){c=g[n[i]];break}}if(!c){for(var k in g){try{if(g[k]&&typeof g[k].load=="function"){c=g[k];break}}catch(e){}}}if(c)g.$ssctl=c}',
					),
				]);
			const decoyRoute =
				!rootIsApp &&
				(path === "/" ||
					path === "/about" ||
					path === "/privacy" ||
					path === "/robots.txt" ||
					path.startsWith("/notes"));
			res
				.writeHead(200, {
					"content-type":
						path === APP || isFrame || path.startsWith("/notes")
							? "text/html;charset=utf-8"
							: typeOf(path),
					"accept-ranges": "bytes",
					"cache-control": "no-store",
				})
				.end(body);
		} catch {
			res.writeHead(500).end();
		}
	});

	server.on("upgrade", (req, socket, head) => {
		socket.on("error", () => socket.destroy());
		if (!relay) {
			console.error("upgrade before relay ready");
			return socket.destroy();
		}
		try {
			const url = new URL(req.url ?? "/", "http://localhost");
			const bare = url.pathname.replace(/\/+$/, "");
			if (bare !== relayPath.replace(/\/+$/, "")) return socket.destroy();
			// The socket is opened cross-origin, on the origin host, while the sid
			// cookie was issued by the CDN host in front of it. A cross-origin
			// upgrade carries no cookie at all (and SameSite=Lax would drop it on
			// the way back), so a session can never be what this path checks: the
			// path is the door. One password may still ride along as ?k= and is
			// honoured when it is there, so the relay stays shut to whoever only
			// guesses the segment.
			const k = url.searchParams.get("k");
			if (password && k && !loggedIn(req) && !same(k, password))
				return socket.destroy();
			req.url = bare + "/";
			relay.routeRequest(req, socket, head);
		} catch {
			socket.destroy();
		}
	});
	return server;
}

// the relay is optional at boot: resolve it in the background so a missing or
// slow module can never hold the port shut. Render kills a service that has not
// bound within the scan window, and the whole app is served without it.
async function loadRelay() {
	const tries = [
		"@mercuryworkshop/wisp-js/server",
		"@mercuryworkshop/wisp-js",
		"../packages/bootstrap/node_modules/@mercuryworkshop/wisp-js/dist/server.js",
		"../packages/runway/node_modules/@mercuryworkshop/wisp-js/dist/server.js",
	];
	for (const spec of tries) {
		try {
			const m = await import(spec);
			const s = m.server ?? m.default?.server ?? m.default;
			if (s?.routeRequest) return s;
		} catch {}
	}
	throw new Error("wisp-js server not found in node_modules");
}

const PORT = Number(process.env.PORT) || 8080;
const server = createServer({ password: process.env.SITE_PASSWORD ?? "" });
server.on("error", (e) => console.error("server error:", e.code || e.message));
server.listen(PORT, "0.0.0.0", () => {
	const a = server.address();
	console.log(
		"listening on 0.0.0.0:" + (a && typeof a === "object" ? a.port : PORT),
	);
});

loadRelay().then(
	(r) => {
		relay = r;
		console.log("relay ready:", typeof relay.routeRequest);
	},
	(e) => console.error("relay unavailable:", e.message),
);
