import { viteStaticCopy } from "vite-plugin-static-copy";
import { kPath } from "@mercuryworkshop/ionjet/path";
import { controllerPath } from "@mercuryworkshop/ionjet-controller/path";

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
