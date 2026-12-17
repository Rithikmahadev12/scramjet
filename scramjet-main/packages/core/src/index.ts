// NOTE: this is the entrypoint for sable.bundle.js
// as such it exports everything in sable
// the entry point for sable.all.js (what most sites wil use) is entry.ts

import "./global.d";
import { atob, _Uint8Array } from "@/shared/snapshot";
import { setWasm } from "@rewriters/wasm";
import { pstAvailable } from "@/shared/incumbency";
import { SableVersionInfo, SableConfig } from "./types";

declare const VERSION: string;
declare const COMMITHASH: string;
declare const BUILDDATE: string;
export const versionInfo: SableVersionInfo = {
	version: VERSION,
	build: COMMITHASH,
	date: BUILDDATE,
};

export const defaultConfig: SableConfig = {
	globals: {
		wrapfn: "$zq$wrap",
		wrappropertybase: "$zq__",
		wrappropertyfn: "$zq$prop",
		callfn: "$zq$call",
		cleanrestfn: "$zq$clean",
		importfn: "$zq$import",
		rewritefn: "$zq$rewrite",
		metafn: "$zq$meta",
		pushsourcemapfn: "$zq$pushsourcemap",
		registerrealmfn: "$zq$registerrealm",
		standinfn: "$zq$standin",
		trysetfn: "$zq$tryset",
		templocid: "$zq$temploc",
		tempreceiverid: "$zq$tempreceiver",
		tempcalleeid: "$zq$tempcallee",
		tempunusedid: "$zq$tempunused",
	},
	flags: {
		syncxhr: false,
		disableComputedWrap: false,
		rewriterLogs: false,
		captureErrors: false,
		cleanErrors: true,
		sourcemaps: true,
		destructureRewrites: true,
		allowInvalidJs: true,
		debugTrampolines: false,
		encapsulateWorkers: true,
		debugSourceURL: false,
		incumbency: pstAvailable ? "pst" : "lazystamp",
	},
	maskedfiles: [],
};

export const defaultConfigDev: SableConfig = {
	...defaultConfig,
	flags: {
		...defaultConfig.flags,
		rewriterLogs: false,
		captureErrors: true,
		cleanErrors: false,
		debugTrampolines: true,
		debugSourceURL: true,
		allowInvalidJs: false,
	},
};

declare const REWRITERWASM: string | undefined;
// bundled build will have the wasm binary inlined as a base64 string
if (REWRITERWASM) {
	setWasm(_Uint8Array.from(atob(REWRITERWASM), (c) => c.charCodeAt(0)));
}

export * from "./symbols";
export * from "./types";
export * from "./Tap";
export * from "./shared";
export * from "./fetch";
export * from "./client";
