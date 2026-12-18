import { viteStaticCopy } from "vite-plugin-static-copy";
import { kPath } from "@m/k/path";
import { controllerPath } from "@m/k-controller/path";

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
