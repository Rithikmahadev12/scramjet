import { join } from "node:path";
import { definePackage } from "../cv/api.ts";
import { runRspack } from "../cv/rspack.ts";

export default definePackage(import.meta.dirname, {
	name: "create-relay-app",
	tasks: {
		build: {
			desc: "bundle the create-relay-app cli",
			inputs: [
				"src/**",
				"package.json",
				"tsconfig*.json",
				"../../rspack.config.ts",
			],
			outputs: ["dist/index.js"],
			run: (ctx) =>
				runRspack(
					join(ctx.dir, "../../rspack.config.ts"),
					["create-relay-app"],
					{
						mode: "production",
						log: ctx.log,
					},
				),
		},
	},
});
