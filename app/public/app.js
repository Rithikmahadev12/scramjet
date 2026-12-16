const $ = (id) => document.getElementById(id);
const store = {
	get(k, d) {
		try {
			return localStorage.getItem(k) ?? d;
		} catch {
			return d;
		}
	},
	set(k, v) {
		try {
			localStorage.setItem(k, v);
		} catch {}
	},
};

// these two are stringified and injected into proxied pages,
// so they must not reference anything outside themselves
const codec = {
	encode: (url) => {
		if (!url) return url;
		const key = "astolfo";
		const s = encodeURIComponent(url);
		let out = "";
		for (let i = 0; i < s.length; i++)
			out += String.fromCharCode(
				s.charCodeAt(i) ^ key.charCodeAt(i % key.length),
			);
		return btoa(out).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	},
	decode: (path) => {
		if (!path) return path;
		const key = "astolfo";
		// anything after a literal slash was appended to the encoded part (import maps)
		const cut = path.indexOf("/");
		const head = cut < 0 ? path : path.slice(0, cut);
		const tail = cut < 0 ? "" : path.slice(cut);
		const raw = atob(head.replace(/-/g, "+").replace(/_/g, "/"));
		let out = "";
		for (let i = 0; i < raw.length; i++)
			out += String.fromCharCode(
				raw.charCodeAt(i) ^ key.charCodeAt(i % key.length),
			);
		return decodeURIComponent(out) + decodeURIComponent(tail);
	},
};

// ---- tab cloak ----
const icon = (color, text) =>
	"data:image/svg+xml," +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="${color}"/><text x="8" y="12" font-size="11" text-anchor="middle" fill="white">${text}</text></svg>`,
	);
const cloaks = {
	none: ["home", "data:,"],
	drive: ["My Drive", icon("#188038", "D")],
	docs: ["Untitled document", icon("#1a73e8", "≡")],
	tab: ["New Tab", "data:,"],
};
function applyCloak(doc, link) {
	const [title, href] = cloaks[$("cloak").value] || cloaks.none;
	doc.title = title;
	link.href = href;
}

// ---- decoy and anti-close ----
let leaving = false;
function decoyUrl() {
	const v = $("decoy").value.trim();
	return /^https?:\/\//.test(v) ? v : "https://www.google.com/";
}
function panic() {
	leaving = true;
	window.top.location.replace(decoyUrl());
}
function hotkey(e) {
	if (e.key === "`") {
		e.preventDefault();
		panic();
	}
}
addEventListener("keydown", hotkey);
addEventListener("beforeunload", (e) => {
	if (leaving || !$("guard").checked) return;
	e.preventDefault();
	e.returnValue = "";
});

// ---- about:blank ----
function openBlank() {
	const win = window.open("about:blank", "_blank");
	if (!win) return ($("status").textContent = "allow pop-ups first");
	const doc = win.document;
	const link = doc.createElement("link");
	link.rel = "icon";
	doc.head.appendChild(link);
	applyCloak(doc, link);
	const frame = doc.createElement("iframe");
	frame.src = location.href;
	frame.style.cssText =
		"position:fixed;inset:0;width:100%;height:100%;border:0";
	doc.body.appendChild(frame);
	panic(); // the original tab becomes the decoy
}

// ---- settings ----
$("cloak").value = store.get("cloak", "none");
$("decoy").value = store.get("decoy", "https://www.google.com/");
$("guard").checked = store.get("guard", "0") === "1";
applyCloak(document, $("icon"));
$("cloak").onchange = () => {
	store.set("cloak", $("cloak").value);
	applyCloak(document, $("icon"));
};
$("decoy").onchange = () => store.set("decoy", $("decoy").value);
$("guard").onchange = () => store.set("guard", $("guard").checked ? "1" : "0");
$("blank").onclick = openBlank;

// ---- relay ----
let ready;
async function start() {
	await navigator.serviceWorker.register("/lively.js");
	const reg = await navigator.serviceWorker.ready;
	const wsProtocol = location.protocol === "https:" ? "wss:" : "ws:";
	const controller = new $yebeseController.Controller({
		serviceworker: navigator.serviceWorker.controller ?? reg.active,
		transport: new LibcurlTransport.LibcurlClient({
			wisp: `${wsProtocol}//${location.host}/charon/`,
		}),
		config: {
			prefix: "/~/glass/",
			ionjetPath: "/prism/prism.js",
			wasmPath: "/prism/prism.wasm",
			injectPath: "/polygon/polygon.inject.js",
			virtualWasmPath: "prism.wasm.js",
			codec,
		},
		ionjetConfig: { maskedfiles: ["polygon.inject.js", "prism.wasm.js"] },
	});
	await controller.wait();
	return controller.createFrame($("view"));
}

// keys pressed inside the proxied page don't reach this window by themselves
$("view").addEventListener("load", () => {
	try {
		$("view").contentWindow.addEventListener("keydown", hotkey, true);
	} catch {}
});

$("go").onsubmit = async (e) => {
	e.preventDefault();
	let url = $("address").value.trim();
	if (!url) return;
	if (!/^https?:\/\//.test(url))
		url =
			url.includes(".") && !url.includes(" ")
				? "https://" + url
				: "https://duckduckgo.com/?q=" + encodeURIComponent(url);
	try {
		$("status").textContent = "";
		ready ??= start();
		(await ready).go(url);
	} catch (err) {
		ready = undefined;
		$("status").textContent = err.message;
		console.error(err);
	}
};
