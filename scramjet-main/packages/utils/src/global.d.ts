import type * as KController from "@m/k-controller";

declare global {
	const $yebese: typeof import("@m/k");
	const $yebeseController: typeof KController;
}

export {};
