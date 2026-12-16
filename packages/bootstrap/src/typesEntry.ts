import type { Controller } from "@mercuryworkshop/ionjet-controller";
declare global {
	function initBootstrap(): Promise<Controller>;
}

export * from "./server";
