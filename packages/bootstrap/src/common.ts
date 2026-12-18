export const REGISTRY_URL = "https://registry.npmjs.org/";
export const K_PACKAGE_NAME = "@mercuryworkshop/ionjet";

export const K_CONTROLLER_PACKAGE_NAME = "@mercuryworkshop/ionjet-controller";
export const K_CONTROLLER_PINNED_MAJOR_VERSION = "0";

export const K_UTILS_PACKAGE_NAME = "@mercuryworkshop/ionjet-utils";
export const K_UTILS_PINNED_MAJOR_VERSION = "0";

export const EPOXY_TRANSPORT_PACKAGE_NAME = "@mercuryworkshop/epoxy-transport";
export const EPOXY_TRANSPORT_PINNED_MAJOR_VERSION = "3";

export const LIBCURL_TRANSPORT_PACKAGE_NAME =
	"@mercuryworkshop/libcurl-transport";
export const LIBCURL_TRANSPORT_PINNED_MAJOR_VERSION = "2";

export type TransportOptions = "epoxy" | "libcurl" | "bare";

export type BootstrapOptions = {
	transport: TransportOptions;
	swPath: string;

	relayPath: string;

	kBundlePath: string;
	kWasmPath: string;
	kUtilsBundlePath: string;

	epoxyClientPath: string;
	libcurlClientPath: string;
	bareClientPath: string;
	kControllerApiPath: string;
	kControllerInjectPath: string;
	kControllerSwPath: string;

	bootstrapApiPath: string;
	bootstrapInitPath: string;

	kVersionPin?: string;
	kControllerVersionPin?: string;
	kUtilsVersionPin?: string;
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

	kControllerApiPath: "/controller/controller.api.js",
	kControllerInjectPath: "/controller/controller.inject.js",
	kControllerSwPath: "/controller/controller.sw.js",
	kBundlePath: "/scram/k.js",
	kWasmPath: "/scram/k.wasm",
	kUtilsBundlePath: "/scram/k-utils.js",
};
