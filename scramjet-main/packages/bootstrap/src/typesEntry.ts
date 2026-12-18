import type { Controller } from "@m/k-controller";
declare global {
	function initBootstrap(): Promise<Controller>;
}

export * from "./server";
