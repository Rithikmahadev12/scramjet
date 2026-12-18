import { viteStaticCopy } from "vite-plugin-static-copy";
import { kPath } from "@m/sable/path";
import { controllerPath } from "@m/sable-controller/path";

export default {
	plugins: [
		viteStaticCopy({
			structured: false,
			targets: [
				{
					src: kPath + "/*",
					dest: "k",
				},
				{
					src: controllerPath + "/*",
					dest: "controller",
				},
			],
			watch: {
				reloadPageOnChange: true,
			},
		}),
	],
};
