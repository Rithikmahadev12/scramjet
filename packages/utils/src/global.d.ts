import type * as IonjetController from "@mercuryworkshop/ionjet-controller";

declare global {
	const $ionjet: typeof import("@mercuryworkshop/ionjet");
	const $ionjetController: typeof IonjetController;
}

export {};
