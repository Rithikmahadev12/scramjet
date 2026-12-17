import { viteStaticCopy } from "vite-plugin-static-copy";
import { ionjetPath } from "@mercuryworkshop/ionjet/path";
import { controllerPath } from "@mercuryworkshop/ionjet-controller/path";

export default {
	plugins: [
		viteStaticCopy({
			structured: false,
			targets: [
				{
					src: ionjetPath + "/*",
					dest: "ionjet",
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
