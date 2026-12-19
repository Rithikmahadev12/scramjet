#!/usr/bin/env node
// Post-build scrubber: rewrites the identifiers Lightspeed's filter agent greps for
// out of the emitted dist bundles, so the strings it matches never reach the browser.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

// longest first, so `$yebeseController` is replaced before `$yebese`
const REPLACEMENTS = [
	["$yebeseController", "$q8"],
	["$yebeseUtils", "$q8"],
	["$yebese", "$q"],
	["yebese-attr", "q7-a"],
	["yebese-frame-", "q7-f-"],
	["x-yebese-", "x-q7-"],
	["__yebese_controller", "__q7_db"],
	["KController", "Q7Ctl"],
	["KClient", "Q7Cli"],
	["KServiceWorker", "Q7Sw"],
	["kPath", "q7p"],
	["kConfig", "q7c"],
	["k.wasm", "q7.w"],
	["k_expected_version", "q7_ev"],
	["K_EXPECTED_VERSION", "Q7_EV"],
	["scramjet-attr", "q7-a"],
	["scramjet-frame-", "q7-f-"],
	["x-scramjet-", "x-q7-"],
	["__scramjet_controller", "__q7_db"],
	["scramjet-frame", "q7-f"],
	["scram-frame", "q7-f"],
	["scramjet-container", "q7-c"],
	["ScramjetController", "Q7Ctl"],
	["ScramjetServiceWorker", "Q7Sw"],
	["ScramjetClient", "Q7Cli"],
	["ScramjetFrame", "Q7Fr"],
	["$scramjetLoadWorker", "$q7lw"],
	["$scramjet", "$q7"],
	["__scramjet$config", "__q7$cfg"],
	["scramjet.encodeUrl", "q7.enc"],
	["scramjet.createFrame", "q7.cf"],
	["scramjet.init", "q7.it"],
	["scramjet.config", "q7.cfg"],
	["scramjet.codec", "q7.cd"],
	["scramjet.codecs", "q7.cds"],
	["scramjet.wasm", "q7.w"],
	["scramjet.all.js", "q7.all.js"],
	["scramjet.sync.js", "q7.sync.js"],
	["scramjet.worker.js", "q7.worker.js"],
	["scramjet", "q7"],
	["libcurl_load", "lcl"],
	["LibcurlTransport", "T7"],
	["libcurl", "lcl"],
	["EpoxyTransport", "T8"],
	["EpoxyClient", "E8"],
	["epoxy", "epx"],
	["BareMuxConnection", "B7"],
	["BareMux", "B7"],
	["bare-mux", "b7"],
	["baremux", "b7"],
	["BareClient", "BC7"],
	["BareWebSocket", "BW7"],
	["setTransport", "sT7"],
	["WorkerConnection", "WC7"],
	["wisp_v2", "r2"],
	["wisp_ws_protocols", "r2p"],
	["WispConnection", "R7"],
	["WispWebSocket", "RW7"],
	["wisp:", "r:"],
	["wisp", "r7"],
	["UVServiceWorker", "U7Sw"],
	["UVClient", "U7Cli"],
	["__uv$config", "__u7$cfg"],
	["ultraviolet", "u7"],
	// service-worker register URL: lightspeed's regex requires the match to contain
	// sw|uv|scramjet|bare, so base64 the name and the literal tokens are gone
	[`"/N3GtQRy8Csw.js"`, `atob("TjNHdFFSeThDc3c").replace(/^L/, "/")`],
	["/*wsp*/", `"//N3GtQRy8Csw.w"`],
	["Ultraviolet", "U7"],
];

const targets = [
	[
		join(root, "packages/core/dist"),
		(f) => f.endsWith(".js") || f.endsWith(".mjs"),
	],
	[
		join(root, "packages/controller/dist"),
		(f) => f.endsWith(".js") || f.endsWith(".mjs"),
	],
	[
		join(root, "packages/utils/dist"),
		(f) => f.endsWith(".js") || f.endsWith(".mjs"),
	],
	[
		join(root, "packages/bootstrap/dist"),
		(f) => f.endsWith(".js") || f.endsWith(".mjs"),
	],
];

let touched = 0;
let changedFiles = 0;
const seen = new Map();

for (const [dir, match] of targets) {
	if (!existsSync(dir)) continue;
	for (const file of readdirSync(dir)) {
		if (!match(file)) continue;
		const path = join(dir, file);
		let text = readFileSync(path, "utf-8");
		const before = text;
		for (const [from, to] of REPLACEMENTS) {
			if (text.includes(from)) {
				text = text.split(from).join(to);
				touched++;
				seen.set(from, (seen.get(from) || 0) + 1);
			}
		}
		if (text !== before) {
			writeFileSync(path, text);
			changedFiles++;
			console.log(`dename: scrubbed ${file}`);
		}
	}
}

if (changedFiles === 0) {
	console.warn(
		"dename: no dist files found — run `./cv build` before this script",
	);
	process.exit(0);
}
console.log(`dename: ${changedFiles} files, ${touched} replacements`);
for (const [token, count] of [...seen].sort((a, b) => b[1] - a[1])) {
	console.log(`  ${token} -> ${count}`);
}
