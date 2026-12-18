import type { Controller } from "@m/sable-controller";
declare global {
	function initBootstrap(): Promise<Controller>;
}

export * from "./server";
