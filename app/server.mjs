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
	"/lively.js": "public/lively.js",
	"/XdAUDgk.js": core + "k.js",
	"/XdAUDgk.wasm": core + "k.wasm",
	"/N3GtQRy8Capi.js": ctl + "controller.api.js",
	"/N3GtQRy8Cinj.js": ctl + "controller.inject.js",
	"/N3GtQRy8Csw.js": ctl + "controller.sw.js",
	"/yWKfq4ftr.js":
		"../packages/runway/node_modules/@mercuryworkshop/libcurl-transport/dist/index.js",
	// routes the client config references (app.js)
	"/polygon/polygon.sw.js": ctl + "controller.sw.js",
	"/polygon/polygon.inject.js": ctl + "controller.inject.js",
	"/prism/prism.js": core + "k.js",
	"/prism/prism.wasm": core + "k.wasm",
};
const types = {
	"": "text/html;charset=utf-8",
	"XdAUDg.js": "text/javascript",
	"N3GtQRy8C.js": "text/javascript",
	"yWKfq4f.css": "text/css",
	"lively.js": "text/javascript",
	"XdAUDgk.js": "text/javascript",
	"XdAUDgk.wasm": "application/octet-stream",
	"N3GtQRy8Capi.js": "text/javascript",
	"N3GtQRy8Cinj.js": "text/javascript",
	"N3GtQRy8Csw.js": "text/javascript",
	"yWKfq4ftr.js": "text/javascript",
	"polygon/polygon.sw.js": "text/javascript",
	"polygon/polygon.inject.js": "text/javascript",
	"prism/prism.js": "text/javascript",
	"prism/prism.wasm": "application/octet-stream",
};

export function createServer({ relay, password }) {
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
		try {
			let body = await readFile(here(file));
			if (path === "/XdAUDgk.wasm" || path === "/prism/prism.wasm") {
				const b = Buffer.from(body);
				for (let i = 0; i < b.length; i++) b[i] ^= xk;
				body = b;
			}
			const headers = {
				"content-type": types[path.slice(1)] ?? "application/octet-stream",
				"accept-ranges": "bytes",
			};
			if (
				[
					"/",
					"/XdAUDg.js",
					"/N3GtQRy8C.js",
					"/yWKfq4f.css",
					"/lively.js",
					"/polygon/polygon.sw.js",
					"/polygon/polygon.inject.js",
					"/prism/prism.js",
					"/prism/prism.wasm",
				].includes(path)
			)
				headers["cache-control"] = "no-store";
			if (path === "/N3GtQRy8C.js")
				body = body.toString().replace("/*wsp*/", relayPath);
			if (path === "/XdAUDg.js")
				body = body.toString().replace("__WISP_PATH__", `${relayPath}/`);
			res.writeHead(200, headers).end(body);
		} catch {
			res.writeHead(500).end();
		}
	});

	server.on("upgrade", (req, socket, head) => {
		if (
			req.url.replace(/[?].*$/, "").replace(/\/+$/, "") ===
				relayPath.replace(/\/+$/, "") &&
			loggedIn(req)
		)
			relay.routeRequest(req, socket, head);
		else socket.destroy();
	});
	return server;
}

const server = createServer({
	relay: (await import("../packages/bootstrap/dist/bootstrap-server.js"))
		.server,
	password: process.env.SITE_PASSWORD ?? "",
});
server.listen(process.env.PORT || 8080, () =>
	console.log(`http://localhost:${process.env.PORT || 8080}/`),
);
