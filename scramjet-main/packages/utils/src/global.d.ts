import type * as KController from "@m/sable-controller";

declare global {
	const $yebese: typeof import("@m/sable");
	const $yebeseController: typeof KController;
}

export {};
