// run from the repo root after `./cv build`: node app/server.mjs
import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const core = "../packages/core/dist/";
const ctl = "../packages/controller/dist/";

// public name -> real file
const files = {
	"/": "public/index.html",
	"/app.js": "public/app.js",
	"/lively.js": "public/lively.js",
	"/style.css": "public/style.css",
	"/prism/prism.js": core + "ionjet.js",
	"/prism/prism.wasm": core + "ionjet.wasm",
	"/polygon/polygon.api.js": ctl + "controller.api.js",
	"/polygon/polygon.inject.js": ctl + "controller.inject.js",
	"/polygon/polygon.sw.js": ctl + "controller.sw.js",
	"/libby/libby.js":
		"../packages/runway/node_modules/@mercuryworkshop/libcurl-transport/dist/index.js",
};

const server = http.createServer(async (req, res) => {
	const path = req.url.split("?")[0];
	const file = Object.hasOwn(files, path) && files[path];
	if (!file) return res.writeHead(404).end("not found");
	try {
		const body = await readFile(here(file));
		const type = path.endsWith(".wasm")
			? "application/wasm"
			: path.endsWith(".js")
				? "text/javascript"
				: path.endsWith(".css")
					? "text/css"
					: "text/html; charset=utf-8";
		res.writeHead(200, { "content-type": type }).end(body);
	} catch {
		console.error("missing file, did you run ./cv build?", here(file));
		res.writeHead(500).end("missing build output");
	}
});

server.on("upgrade", (req, socket, head) => {
	if (req.url.startsWith("/charon/")) wisp.routeRequest(req, socket, head);
	else socket.destroy();
});

const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`http://localhost:${port}`));
