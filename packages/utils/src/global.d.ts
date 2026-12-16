import type * as IonjetController from "@mercuryworkshop/ionjet-controller";

declare global {
	const $yebese: typeof import("@mercuryworkshop/ionjet");
	const $yebeseController: typeof IonjetController;
}

export {};
