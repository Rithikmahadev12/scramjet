// run from the repo root after `./cv build`: node app/server.mjs
import http from "node:http";
import {
	createHash,
	createHmac,
	randomBytes,
	timingSafeEqual,
} from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const core = "../packages/core/dist/";
const ctl = "../packages/controller/dist/";

const wispName =
	process.env.WISP_PATH || `live/${randomBytes(12).toString("hex")}`;
const wispPath = `/${wispName.replace(/^\/+|\/+$/g, "")}/`;

const password = process.env.SITE_PASSWORD ?? "";
if (password.length < 12) {
	console.error("set SITE_PASSWORD to at least 12 characters");
	process.exit(1);
}
const week = 7 * 24 * 60 * 60;

const same = (a, b) =>
	timingSafeEqual(
		createHash("sha256").update(a).digest(),
		createHash("sha256").update(b).digest(),
	);
const sign = (expires) =>
	createHmac("sha256", password).update(expires).digest("hex");

function loggedIn(req) {
	const token = /(?:^|;\s*)sid=(\d+)\.([0-9a-f]+)/.exec(
		req.headers.cookie ?? "",
	);
	if (!token) return false;
	const [, expires, mac] = token;
	return Number(expires) > Date.now() / 1000 && same(mac, sign(expires));
}

const loginPage = (message) => `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>sign in</title>
<style>body{font-family:system-ui;display:grid;place-items:center;min-height:90vh;margin:0}form{display:grid;gap:.75rem;width:16rem}input,button{font:inherit;padding:.6rem}</style>
<form method="post" action="/login">
<input type="password" name="password" placeholder="password" required autofocus>
<button>sign in</button>
<span>${message}</span>
</form>`;

function sendLogin(res, status, message = "") {
	res
		.writeHead(status, {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
		})
		.end(loginPage(message));
}

async function login(req, res) {
	let form = "";
	for await (const chunk of req) {
		form += chunk;
		if (form.length > 4096) return res.writeHead(413).end();
	}
	if (!same(new URLSearchParams(form).get("password") ?? "", password)) {
		await new Promise((done) => setTimeout(done, 1000));
		return sendLogin(res, 401, "wrong password");
	}
	const expires = String(Math.floor(Date.now() / 1000) + week);
	const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
	res
		.writeHead(303, {
			location: "/",
			"set-cookie": `sid=${expires}.${sign(expires)}; Path=/; Max-Age=${week}; HttpOnly; SameSite=Lax${secure}`,
		})
		.end();
}

// public name -> real file
const files = {
	"/": "public/index.html",
	"/szkxj/rihrjr.js": "public/szkxj/rihrjr.js",
	"/yyfmuf/yumzqzpzs.js": "public/yyfmuf/yumzqzpzs.js",
	"/yjjha/gfpvck.css": "public/yjjha/gfpvck.css",
	"/uhpfeir/xjtmhzc.js": core + "ionjet.js",
	"/ppdthuq/xjtmhzc.wh": core + "ionjet.wasm",
	"/hpfrqn/xpcuwad.a": ctl + "controller.api.js",
	"/dgjtfv/xpcuwad.i": ctl + "controller.inject.js",
	"/nsdtqw/xpcuwad.s": ctl + "controller.sw.js",
	"/azupym/ejzumgx.js":
		"../packages/runway/node_modules/@mercuryworkshop/libcurl-transport/dist/index.js",
};

const server = http.createServer(async (req, res) => {
	const path = req.url.split("?")[0];
	if (req.method === "POST" && path === "/login")
		return login(req, res).catch(() => res.destroy());
	if (!loggedIn(req)) {
		if (path === "/") return sendLogin(res, 200);
		return res.writeHead(404).end("not found");
	}
	const file = Object.hasOwn(files, path) && files[path];
	if (!file) return res.writeHead(404).end("not found");
	try {
		let body = await readFile(here(file));
		if (path.endsWith(".wh")) {
			const buf = Buffer.from(body);
			for (let i = 0; i < buf.length; i++) buf[i] ^= 0x5a;
			body = buf;
		}
		const headers = {};
		if (path === "/" || path === "/szkxj/rihrjr.js")
			headers["cache-control"] = "no-store";
		if (path === "/szkxj/rihrjr.js")
			body = body.toString().replace("/nvntb/ycxczn/ws", wispPath);
		const type = path.endsWith(".wh")
			? "application/wasm"
			: path.endsWith(".js")
				? "text/javascript"
				: path.endsWith(".css")
					? "text/css"
					: "text/html; charset=utf-8";
		res.writeHead(200, { ...headers, "content-type": type }).end(body);
	} catch {
		console.error("missing file, did you run ./cv build?", here(file));
		res.writeHead(500).end("missing build output");
	}
});

server.on("upgrade", (req, socket, head) => {
	if (req.url === wispPath && loggedIn(req))
		wisp.routeRequest(req, socket, head);
	else socket.destroy();
});

const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`http://localhost:${port}`));
