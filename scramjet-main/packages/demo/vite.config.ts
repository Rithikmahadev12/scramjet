import { viteStaticCopy } from "vite-plugin-static-copy";
import { sablePath } from "@m/sable/path";
import { controllerPath } from "@m/sable-controller/path";

export default {
	plugins: [
		viteStaticCopy({
			structured: false,
			targets: [
				{
					src: sablePath + "/*",
					dest: "sable",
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
