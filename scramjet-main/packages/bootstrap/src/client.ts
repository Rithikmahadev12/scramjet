import { loadScript, registerSw } from "./clientcommon";
import { BootstrapOptions } from "./common";
import type { ProxyTransport } from "@m/proxy-transports";
import type EpoxyClient from "@m/epoxy-transport";
import type LibcurlClient from "@m/libcurl-transport";
import * as ControllerApi from "@m/sable-controller";

export async function init(cfg: BootstrapOptions) {
	const sw = await registerSw(cfg.swPath);
	return await loadRest(sw, cfg);
}

export async function loadRest(sw: ServiceWorker, cfg: BootstrapOptions) {
	await loadScript(cfg.sableBundlePath);
	await loadScript(cfg.sableControllerApiPath);
	await loadScript(cfg.sableUtilsBundlePath);

	const resolvedRelayPath = `${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}${cfg.relayPath}`;

	let transport!: ProxyTransport;
	if (cfg.transport === "epoxy") {
		await loadScript(cfg.epoxyClientPath);
		const EpoxyCtor: typeof EpoxyClient = (window as any).EpoxyTransport
			.EpoxyClient;
		transport = new EpoxyCtor({ relay: resolvedRelayPath });
	} else if (cfg.transport === "libcurl") {
		await loadScript(cfg.libcurlClientPath);
		const LibcurlCtor: typeof LibcurlClient = (window as any).LibcurlTransport
			.LibcurlClient;
		transport = new LibcurlCtor({ relay: resolvedRelayPath });
	} else if (cfg.transport === "bare") {
		throw new Error("Bare transport not implemented yet");
		//...
	}
	const { Controller, config } = (window as any)
		.$yebeseController as typeof ControllerApi;
	config.injectPath = cfg.sableControllerInjectPath;
	config.wasmPath = cfg.sableWasmPath;
	config.sablePath = cfg.sableBundlePath;

	const controller = new Controller({
		serviceworker: sw,
		transport,
	});

	return controller;
}
