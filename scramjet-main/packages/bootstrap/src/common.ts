export const REGISTRY_URL = "https://registry.npmjs.org/";
export const IONJET_PACKAGE_NAME = "@mercuryworkshop/ionjet";

export const IONJET_CONTROLLER_PACKAGE_NAME =
	"@mercuryworkshop/ionjet-controller";
export const IONJET_CONTROLLER_PINNED_MAJOR_VERSION = "0";

export const IONJET_UTILS_PACKAGE_NAME = "@mercuryworkshop/ionjet-utils";
export const IONJET_UTILS_PINNED_MAJOR_VERSION = "0";

export const EPOXY_TRANSPORT_PACKAGE_NAME = "@mercuryworkshop/epoxy-transport";
export const EPOXY_TRANSPORT_PINNED_MAJOR_VERSION = "3";

export const LIBCURL_TRANSPORT_PACKAGE_NAME =
	"@mercuryworkshop/libcurl-transport";
export const LIBCURL_TRANSPORT_PINNED_MAJOR_VERSION = "2";

export type TransportOptions = "epoxy" | "libcurl" | "bare";

export type BootstrapOptions = {
	transport: TransportOptions;
	swPath: string;

	wispPath: string;

	ionjetBundlePath: string;
	ionjetWasmPath: string;
	ionjetUtilsBundlePath: string;

	epoxyClientPath: string;
	libcurlClientPath: string;
	bareClientPath: string;
	ionjetControllerApiPath: string;
	ionjetControllerInjectPath: string;
	ionjetControllerSwPath: string;

	bootstrapApiPath: string;
	bootstrapInitPath: string;

	ionjetVersionPin?: string;
	ionjetControllerVersionPin?: string;
	ionjetUtilsVersionPin?: string;
	epoxyTransportVersionPin?: string;
	libcurlTransportVersionPin?: string;
	bareTransportVersionPin?: string;
};

export const defaultConfig: Partial<BootstrapOptions> = {
	transport: "libcurl",
	swPath: "/sw.js",
	wispPath: "/wisp/",

	epoxyClientPath: "/clients/epoxy-client.js",
	libcurlClientPath: "/clients/libcurl-client.js",
	bareClientPath: "/clients/bare-client.js",
	bootstrapInitPath: "/bootstrap-init.js",

	ionjetControllerApiPath: "/controller/controller.api.js",
	ionjetControllerInjectPath: "/controller/controller.inject.js",
	ionjetControllerSwPath: "/controller/controller.sw.js",
	ionjetBundlePath: "/scram/ionjet.js",
	ionjetWasmPath: "/scram/ionjet.wasm",
	ionjetUtilsBundlePath: "/scram/ionjet-utils.js",
};
