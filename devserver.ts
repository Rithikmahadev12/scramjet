import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { stdout } from "node:process";
import { execSync } from "node:child_process";
import http from "node:http";
import chalk from "chalk";
import { createServer } from "vite";
//@ts-expect-error no typedefs
import { server as relay } from "@mercuryworkshop/ionjet-bootstrap/server";
import {
	normalizeWebsocketUrl,
	warnOnUrlEscape,
	runRspack,
	black,
	printBanner,
} from "./devlib.ts";
import rspackConfig from "./rspack.config.ts";

const image = await fs.readFile("./assets/k-mini-noalpha.png");

const commit = execSync("git rev-parse --short HEAD", {
	encoding: "utf-8",
}).replace(/\r?\n|\r/g, "");
const branch = execSync("git rev-parse --abbrev-ref HEAD", {
	encoding: "utf-8",
}).replace(/\r?\n|\r/g, "");
const packagejson = JSON.parse(await fs.readFile("./package.json", "utf-8"));
const version = packagejson.version;

const DEMO_PORT = process.env.DEMO_PORT || 4141;
const RELAY_PORT = process.env.RELAY_PORT || 4142;

if (process.env.VITE_RELAY_URL) {
	process.env.VITE_RELAY_URL = normalizeWebsocketUrl(
		process.env.VITE_RELAY_URL,
	);
} else {
	process.env.VITE_RELAY_URL = `ws://localhost:${RELAY_PORT}/`;
}

const relayserver = http.createServer((req, res) => {
	res.writeHead(200, { "Content-Type": "text/plain" });
	res.end("relay server js rewrite");
});
relay.options.allow_private_ips = true;
relay.options.allow_loopback_ips = true;

relayserver.on("upgrade", (req, socket, head) => {
	relay.routeRequest(req, socket, head);
});

relayserver.listen(Number(RELAY_PORT));

const server = await createServer({
	configFile: "./packages/demo/vite.config.ts",
	root: "./packages/demo",
	server: {
		port: Number(DEMO_PORT),
		strictPort: true,
	},
});

warnOnUrlEscape(server);

await server.listen();

const accent = (text: string) => chalk.hex("#f1855bff").bold(text);
const highlight = (text: string) => chalk.hex("#fdd76cff").bold(text);
const urlColor = (text: string) => chalk.hex("#64DFDF").underline(text);
const note = (text: string) => chalk.hex("#CDB4DB")(text);
const connector = chalk.hex("#8D99AE").dim("@");

const lines = [
	black()(`${highlight("SABLE DEV SERVER")}`),
	black()(
		`${accent("demo")} ${connector} ${urlColor(
			`http://localhost:${DEMO_PORT}/`,
		)}`,
	),
	black()(
		`${accent("relay")} ${connector} ${urlColor(
			process.env.VITE_RELAY_URL ?? "",
		)}`,
	),
	black()(chalk.dim(`[${branch}] ${commit} k/${version}`)),
];

runRspack(rspackConfig);

printBanner(image, lines);
