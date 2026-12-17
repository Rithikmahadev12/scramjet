// NOTE: this is the entrypoint for ionjet.bundle.js
// as such it exports everything in ionjet
// the entry point for ionjet.all.js (what most sites wil use) is entry.ts

import "./global.d";
import { atob, _Uint8Array } from "@/shared/snapshot";
import { setWasm } from "@rewriters/wasm";
import { pstAvailable } from "@/shared/incumbency";
import { IonjetVersionInfo, IonjetConfig } from "./types";

declare const VERSION: string;
declare const COMMITHASH: string;
declare const BUILDDATE: string;
export const versionInfo: IonjetVersionInfo = {
	version: VERSION,
	build: COMMITHASH,
	date: BUILDDATE,
};

export const defaultConfig: IonjetConfig = {
	globals: {
		wrapfn: "$yebese$wrap",
		wrappropertybase: "$yebese__",
		wrappropertyfn: "$yebese$prop",
		callfn: "$yebese$call",
		cleanrestfn: "$yebese$clean",
		importfn: "$yebese$import",
		rewritefn: "$yebese$rewrite",
		metafn: "$yebese$meta",
		pushsourcemapfn: "$yebese$pushsourcemap",
		registerrealmfn: "$yebese$registerrealm",
		standinfn: "$yebese$standin",
		trysetfn: "$yebese$tryset",
		templocid: "$yebese$temploc",
		tempreceiverid: "$yebese$tempreceiver",
		tempcalleeid: "$yebese$tempcallee",
		tempunusedid: "$yebese$tempunused",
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

export const defaultConfigDev: IonjetConfig = {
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
