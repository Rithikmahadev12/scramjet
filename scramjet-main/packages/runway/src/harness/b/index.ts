import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import {
	server as relay,
	logging,
} from "@mercuryworkshop/ionjet-bootstrap/server";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Resolve paths relative to the package root (runway/)
const packageRoot = path.resolve(__dirname, "../../..");

export const PORT = Number(process.env.RUNWAY_PORT_BASE ?? 4500);
export const RELAY_PORT = PORT + 1;

// RUNWAY_K_ROOT points at another k checkout's root (the one
// holding packages/core and packages/controller), to run these tests against
// a different build, e.g. a baseline for regression comparison.
const distRoot = process.env.RUNWAY_K_ROOT;
const coreDist = distRoot
	? path.join(distRoot, "packages/core/dist")
	: path.join(packageRoot, "node_modules/@mercuryworkshop/ionjet/dist");
const controllerDist = distRoot
	? path.join(distRoot, "packages/controller/dist")
	: path.join(
			packageRoot,
			"node_modules/@mercuryworkshop/ionjet-controller/dist",
		);

export async function startHarness() {
	const app = express();

	app.use("/k", express.static(coreDist));

	app.use("/controller", express.static(controllerDist));

	app.use(
		"/libcurl",
		express.static(
			path.join(
				packageRoot,
				"node_modules/@mercuryworkshop/libcurl-transport/dist",
			),
		),
	);

	app.use(express.static(path.join(__dirname, "public")));

	app.listen(PORT, () => {
		console.log(`    Harness server listening on port ${PORT}`);
	});

	const relayServer = http.createServer((req, res) => {
		res.writeHead(200, { "Content-Type": "text/plain" });
		res.end("relay server");
	});
	relay.options.allow_private_ips = true;
	relay.options.allow_loopback_ips = true;
	logging.set_level(logging.NONE);

	relayServer.on("upgrade", (req, socket, head) => {
		relay.routeRequest(req, socket, head);
	});

	relayServer.listen(RELAY_PORT, () => {
		console.log(`    Relay server listening on port ${RELAY_PORT}`);
	});
}
