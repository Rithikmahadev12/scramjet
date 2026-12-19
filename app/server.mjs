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

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const core = "../packages/core/dist/";
const ctl = "../packages/controller/dist/";

const xk = 0x3c;
const relayPath = `/${(process.env.RELAY_PATH || "cJRPQJ9zV7nQ").replace(/^\/+|\/+$/g, "")}`;

// virtual URL -> file on disk. Extensions are deliberately boring/wrong.
const files = {
	"/": "public/index.html",
	"/XdAUDg.js": "public/XdAUDg.js",
	"/N3GtQRy8C.js": "public/N3GtQRy8C.js",
	"/yWKfq4f.css": "public/yWKfq4f.css",
	"/icon.svg": "public/icon.svg",
	"/XdAUDgk.js": core + "k.js",
	"/XdAUDgk.wasm": core + "k.wasm",
	"/N3GtQRy8Capi.js": ctl + "controller.api.js",
	"/N3GtQRy8Cinj.js": ctl + "controller.inject.js",
	"/N3GtQRy8Csw.js": ctl + "controller.sw.js",
	"/yWKfq4ftr.js":
		"../packages/runway/node_modules/@mercuryworkshop/libcurl-transport/dist/index.js",
};
const types = {
	"": "text/html;charset=utf-8",
	"XdAUDg.js": "text/javascript",
	"N3GtQRy8C.js": "text/javascript",
	"yWKfq4f.css": "text/css",
	"icon.svg": "image/svg+xml",
	"XdAUDgk.js": "text/javascript",
	"XdAUDgk.wasm": "application/octet-stream",
	"N3GtQRy8Capi.js": "text/javascript",
	"N3GtQRy8Cinj.js": "text/javascript",
	"N3GtQRy8Csw.js": "text/javascript",
	"yWKfq4ftr.js": "text/javascript",
};

const CACHEABLE = new Set([
	"/yWKfq4f.css",
	"/icon.svg",
	"/XdAUDgk.js",
	"/XdAUDgk.wasm",
	"/N3GtQRy8Capi.js",
	"/N3GtQRy8Cinj.js",
	"/yWKfq4ftr.js",
]);

export function createServer({ relay, password }) {
	const week = 7 * 24 * 60 * 60;
	const same = (a, b) =>
		timingSafeEqual(
			createHash("sha256").update(a).digest(),
			createHash("sha256").update(b).digest(),
		);
	const sign = (e) => createHmac("sha256", password).update(e).digest("hex");
	const valid = (t) => {
		const m = /^(\d+)\.([0-9a-f]+)$/.exec(t ?? "");
		return !!m && Number(m[1]) > Date.now() / 1000 && same(m[2], sign(m[1]));
	};
	const loggedIn = (req) =>
		valid(
			/(?:^|;\s*)sid=(\d+)\.([0-9a-f]+)/
				.exec(req.headers.cookie ?? "")
				?.slice(1)
				.join("."),
		);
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
		const path = req.url.split("?")[0];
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
					location: "/",
					"set-cookie": `sid=${e}.${sign(e)}; Path=/; Max-Age=${week}; HttpOnly; SameSite=Lax${sec}`,
				})
				.end();
		}
		if (!loggedIn(req))
			return path === "/" ? sendLogin(res, 200) : res.writeHead(404).end();
		const file = Object.hasOwn(files, path) && files[path];
		if (!file) return res.writeHead(404).end();
		const wispHost = (
			process.env.WISP_HOST ||
			process.env.RENDER_EXTERNAL_HOSTNAME ||
			""
		)
			.replace(/^https?:\/\//, "")
			.replace(/\/+$/, "");
		try {
			let body = await readFile(here(file));
			if (path === "/XdAUDgk.wasm") {
				const b = Buffer.from(body);
				for (let i = 0; i < b.length; i++) b[i] ^= xk;
				body = b;
			}
			if (path === "/") {
				const base = wispHost ? `wss://${wispHost}${relayPath}/` : "";
				const tok = base
					? `${Math.floor(Date.now() / 1000) + week}.${sign(String(Math.floor(Date.now() / 1000) + week))}`
					: "";
				body = Buffer.from(
					body
						.toString("utf8")
						.replace("__RELAY_BASE__", base)
						.replace("__RELAY_TOK__", tok),
				);
			}
			if (path === "/N3GtQRy8Cinj.js")
				body = Buffer.concat([
					body,
					Buffer.from(
						';if(!self.$zq$ctl){var g=self,n=["$q8","$q7Ctl","$q7Controller","$q7","$q"],c=null,i;for(i=0;i<n.length;i++){if(g[n[i]]&&typeof g[n[i]].load=="function"){c=g[n[i]];break}}if(!c){for(var k in g){try{if(g[k]&&typeof g[k].load=="function"){c=g[k];break}}catch(e){}}}if(c)g.$zq$ctl=c}console.log("ctl shim",!!self.$zq$ctl);',
					),
				]);
			res
				.writeHead(200, {
					"content-type": types[path.slice(1)] ?? "application/octet-stream",
					"accept-ranges": "bytes",
					"cache-control": CACHEABLE.has(path)
						? "public, max-age=3600, stale-while-revalidate=86400"
						: "no-store",
				})
				.end(body);
		} catch {
			res.writeHead(500).end();
		}
	});

	server.on("upgrade", (req, socket, head) => {
		socket.on("error", () => socket.destroy());
		try {
			const u = new URL(req.url ?? "/", "http://localhost");
			const bare = u.pathname.replace(/\/+$/, "");
			if (
				bare === relayPath.replace(/\/+$/, "") &&
				(loggedIn(req) || valid(u.searchParams.get("k")))
			) {
				req.url = bare + "/";
				relay.routeRequest(req, socket, head);
			} else {
				socket.destroy();
			}
		} catch {
			socket.destroy();
		}
	});
	return server;
}

const relay = await (async () => {
	const tries = [
		"@mercuryworkshop/wisp-js/server",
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
})();
console.log("wisp relay:", typeof relay.routeRequest);
const server = createServer({
	relay,
	password: process.env.SITE_PASSWORD ?? "",
});
server.listen(process.env.PORT || 8080, () =>
	console.log(`http://localhost:${process.env.PORT || 8080}/`),
);
