import { join } from "node:path";
import { definePackage } from "../cv/api.ts";
import { runRspack } from "../cv/rspack.ts";

export default definePackage(import.meta.dirname, {
	name: "utils",
	tasks: {
		build: {
			desc: "bundle ionjet-utils",
			deps: ["core:build", "controller:build"],
			inputs: [
				"src/**",
				"package.json",
				"tsconfig*.json",
				"../../rspack.config.ts",
			],
			outputs: ["dist/ionjet-utils.js", "dist/ionjet-utils.mjs"],
			run: (ctx) =>
				runRspack(
					join(ctx.dir, "../../rspack.config.ts"),
					["ionjet-utils-iife", "ionjet-utils-esmodule"],
					{ mode: "production", log: ctx.log },
				),
		},
	},
});
