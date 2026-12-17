import type * as SableController from "@m/sable-controller";

declare global {
	const $yebese: typeof import("@m/sable");
	const $yebeseController: typeof SableController;
}

export {};
