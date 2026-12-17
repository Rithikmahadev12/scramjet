export const REGISTRY_URL = "https://registry.npmjs.org/";
export const SABLE_PACKAGE_NAME = "@m/sable";

export const SABLE_CONTROLLER_PACKAGE_NAME = "@m/sable-controller";
export const SABLE_CONTROLLER_PINNED_MAJOR_VERSION = "0";

export const SABLE_UTILS_PACKAGE_NAME = "@m/sable-utils";
export const SABLE_UTILS_PINNED_MAJOR_VERSION = "0";

export const EPOXY_TRANSPORT_PACKAGE_NAME = "@m/epoxy-transport";
export const EPOXY_TRANSPORT_PINNED_MAJOR_VERSION = "3";

export const LIBCURL_TRANSPORT_PACKAGE_NAME = "@m/libcurl-transport";
export const LIBCURL_TRANSPORT_PINNED_MAJOR_VERSION = "2";

export type TransportOptions = "epoxy" | "libcurl" | "bare";

export type BootstrapOptions = {
	transport: TransportOptions;
	swPath: string;

	relayPath: string;

	sableBundlePath: string;
	sableWasmPath: string;
	sableUtilsBundlePath: string;

	epoxyClientPath: string;
	libcurlClientPath: string;
	bareClientPath: string;
	sableControllerApiPath: string;
	sableControllerInjectPath: string;
	sableControllerSwPath: string;

	bootstrapApiPath: string;
	bootstrapInitPath: string;

	sableVersionPin?: string;
	sableControllerVersionPin?: string;
	sableUtilsVersionPin?: string;
	epoxyTransportVersionPin?: string;
	libcurlTransportVersionPin?: string;
	bareTransportVersionPin?: string;
};

export const defaultConfig: Partial<BootstrapOptions> = {
	transport: "libcurl",
	swPath: "/sw.js",
	relayPath: "/relay/",

	epoxyClientPath: "/clients/epoxy-client.js",
	libcurlClientPath: "/clients/libcurl-client.js",
	bareClientPath: "/clients/bare-client.js",
	bootstrapInitPath: "/bootstrap-init.js",

	sableControllerApiPath: "/controller/controller.api.js",
	sableControllerInjectPath: "/controller/controller.inject.js",
	sableControllerSwPath: "/controller/controller.sw.js",
	sableBundlePath: "/scram/sable.js",
	sableWasmPath: "/scram/sable.wasm",
	sableUtilsBundlePath: "/scram/sable-utils.js",
};
