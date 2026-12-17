#!/usr/bin/env node
// Usage: node rebrand.mjs [newToken]
// Swaps the runtime-visible identifiers (window globals, DOM attributes,
// custom headers, markers, cache/frame names) for a token of your choice.
// Run it again any time with a new token; the current one is kept in .brand
import {
	readFileSync,
	writeFileSync,
	readdirSync,
	statSync,
	existsSync,
} from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const cur = existsSync(join(root, ".brand"))
	? readFileSync(join(root, ".brand"), "utf8").trim()
	: "ionjet";
const next =
	process.argv[2] ||
	Array.from(
		{ length: 6 },
		() => "abcdefghjkmnpqrstuvwxyz"[Math.floor(Math.random() * 23)],
	).join("");
if (!/^[a-z][a-z0-9]{2,15}$/.test(next))
	throw new Error(
		"token must be 3-16 chars, lowercase letters/digits, starting with a letter",
	);
if (next === cur) throw new Error("that is already the current token");

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const c = esc(cur);
const rules = [
	[new RegExp("\\$" + c, "g"), "$" + next], // $yebese, $yebese$rewrite, $yebeseController...
	[new RegExp("__" + c + "_controller", "g"), "__" + next + "_controller"],
	[new RegExp(c + "-attr", "g"), next + "-attr"], // yebese-attr-*
	[new RegExp("x-" + c + "(?![a-z])", "gi"), (m) => "x-" + next],
	[new RegExp(c + "-injected", "g"), next + "-injected"],
	[new RegExp(c + "-http-cache", "g"), next + "-http-cache"],
	[new RegExp(c + "-frame-", "g"), next + "-frame-"],
	[new RegExp(c + "-controlled", "g"), next + "-controlled"],
];
const skipDir = new Set(["node_modules", ".git", "sample", "dist"]);
let changed = 0;
(function walk(d) {
	for (const n of readdirSync(d)) {
		if (skipDir.has(n)) continue;
		const p = join(d, n),
			st = statSync(p);
		if (st.isDirectory()) {
			walk(p);
			continue;
		}
		if (/\.(png|jpe?g|gif|wasm|ico|woff2?|zip|snap)$/i.test(n)) continue;
		let s;
		try {
			s = readFileSync(p, "utf8");
		} catch {
			continue;
		}
		if (s.includes("\0")) continue;
		let o = s;
		for (const [re, rep] of rules) o = o.replace(re, rep);
		if (o !== s) {
			writeFileSync(p, o);
			changed++;
		}
	}
})(root);
writeFileSync(join(root, ".brand"), next + "\n");
console.log(`rebranded ${cur} -> ${next} in ${changed} files`);
