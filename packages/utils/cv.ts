import { join } from "node:path";
import { definePackage } from "../cv/api.ts";
import { runRspack } from "../cv/rspack.ts";

export default definePackage(import.meta.dirname, {
	name: "utils",
	tasks: {
		build: {
			desc: "bundle k-utils",
			deps: ["core:build", "controller:build"],
			inputs: [
				"src/**",
				"package.json",
				"tsconfig*.json",
				"../../rspack.config.ts",
			],
			outputs: ["dist/k-utils.js", "dist/k-utils.mjs"],
			run: (ctx) =>
				runRspack(
					join(ctx.dir, "../../rspack.config.ts"),
					["k-utils-iife", "k-utils-esmodule"],
					{ mode: "production", log: ctx.log },
				),
		},
	},
});
