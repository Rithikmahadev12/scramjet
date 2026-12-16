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
	none: ["Jarvis OS", "data:,"],
	drive: ["My Drive", icon("#188038", "D")],
	docs: ["Untitled document", icon("#1a73e8", "≡")],
	tab: ["New Tab", "data:,"],
};
function cloakFor() {
	if ($("cloak").value === "custom")
		return [
			$("cname").value.trim() || cloaks.none[0],
			$("cicon").value.trim() || "data:,",
		];
	return cloaks[$("cloak").value] || cloaks.none;
}
function applyCloak(doc, link) {
	const [title, href] = cloakFor();
	doc.title = title;
	link.href = href;
}
function showCustom() {
	const on = $("cloak").value === "custom";
	$("custom-name").hidden = !on;
	$("custom-icon").hidden = !on;
}

// ---- decoy and anti-close ----
let leaving = false;
// the top window can be cross-origin if we are embedded somewhere else
function topWin() {
	try {
		void window.top.document;
		return window.top;
	} catch {
		return window;
	}
}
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

// the guard lives on the top window so it still works when we run inside
// an about:blank or blob: wrapper; it is always re-bound because the old
// handler can belong to an iframe that has since been reloaded
function guardHandler(e) {
	if (leaving) return;
	e.preventDefault();
	e.returnValue = "";
}
function setAntiClose(on) {
	const top = topWin();
	if (top.__antiClose) top.removeEventListener("beforeunload", top.__antiClose);
	top.__antiClose = on ? guardHandler : null;
	if (on) top.addEventListener("beforeunload", guardHandler);
}

// ---- about:blank and blob: launchers ----
// the wrapper copies whatever title and icon this tab is wearing right now
const FRAME_CSS =
	"html,body{margin:0;height:100%;overflow:hidden;background:#000}" +
	"iframe{position:fixed;inset:0;width:100%;height:100%;border:0}";
const esc = (s) =>
	s.replace(
		/[&<>"]/g,
		(c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
	);

function openBlank() {
	const win = window.open("about:blank", "_blank");
	if (!win) return false;
	const doc = win.document;
	doc.title = document.title;
	const link = doc.createElement("link");
	link.rel = "icon";
	link.href = $("icon").href;
	doc.head.appendChild(link);
	const style = doc.createElement("style");
	style.textContent = FRAME_CSS;
	doc.head.appendChild(style);
	const frame = doc.createElement("iframe");
	frame.src = location.href;
	doc.body.appendChild(frame);
	panic(); // the original tab becomes the decoy
	return true;
}
function openBlob() {
	const html =
		`<!doctype html><html><head><meta charset="utf-8">` +
		`<title>${esc(document.title)}</title>` +
		`<link rel="icon" href="${esc($("icon").href)}">` +
		`<style>${FRAME_CSS}</style></head>` +
		`<body><iframe src="${esc(location.href)}"></iframe></body></html>`;
	const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
	const win = window.open(url, "_blank");
	if (!win) {
		URL.revokeObjectURL(url);
		return false;
	}
	panic();
	return true;
}
function launch(mode) {
	const ok = mode === "blob" ? openBlob() : openBlank();
	$("cloak-status").textContent = ok
		? ""
		: "allow pop-ups, then click anywhere";
	return ok;
}
function autoLaunch() {
	if (window.self !== window.top) return; // already inside the wrapper
	if (new URLSearchParams(location.search).has("nocloak")) return;
	if ($("auto").value === "off") return;
	if (launch($("auto").value)) return;
	// pop-up blockers want a user gesture, so retry on the first click or key
	const retry = () => {
		if ($("auto").value !== "off") launch($("auto").value);
	};
	addEventListener("pointerdown", retry, { once: true });
	addEventListener("keydown", retry, { once: true });
}

// ---- settings ----
function restore(id, key, fallback) {
	$(id).value = store.get(key, fallback);
	if ($(id).value === "") $(id).value = fallback; // saved value no longer valid
}
restore("cloak", "cloak", "none");
restore("auto", "auto", "blank");
$("cname").value = store.get("cname", "");
$("cicon").value = store.get("cicon", "");
$("decoy").value = store.get("decoy", "https://www.google.com/");
$("guard").checked = store.get("guard", "0") === "1";
showCustom();
applyCloak(document, $("icon"));
setAntiClose($("guard").checked);

$("cloak").onchange = () => {
	store.set("cloak", $("cloak").value);
	showCustom();
	applyCloak(document, $("icon"));
};
$("cname").oninput = () => {
	store.set("cname", $("cname").value);
	applyCloak(document, $("icon"));
};
$("cicon").oninput = () => {
	store.set("cicon", $("cicon").value);
	applyCloak(document, $("icon"));
};
$("auto").onchange = () => store.set("auto", $("auto").value);
$("decoy").onchange = () => store.set("decoy", $("decoy").value);
$("guard").onchange = () => {
	store.set("guard", $("guard").checked ? "1" : "0");
	setAntiClose($("guard").checked);
};
$("blank").onclick = () => launch("blank");
$("blob").onclick = () => launch("blob");
autoLaunch();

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
		$("status").textContent = "loading";
		ready ??= start();
		(await ready).go(url);
		$("start").hidden = true;
		$("status").textContent = "";
	} catch (err) {
		ready = undefined;
		$("status").textContent = "could not load: " + err.message;
		console.error(err);
	}
};
const page = () => $("view").contentWindow;
$("back").onclick = () => page().history.back();
$("forward").onclick = () => page().history.forward();
$("reload").onclick = () => page().location.reload();

// ---- clock ----
function tick() {
	const d = new Date();
	const time = d.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	});
	for (const el of document.querySelectorAll(".time")) el.textContent = time;
	$("date").textContent = d.toLocaleDateString([], {
		weekday: "long",
		day: "numeric",
		month: "long",
	});
}
tick();
setInterval(tick, 1000);

// ---- lock screen (a local lock only, not real account security) ----
function unlock(name) {
	try {
		sessionStorage.setItem("user", name);
	} catch {}
	$("who").textContent = name;
	$("lock").hidden = true;
	$("desk").hidden = false;
}
let creating = false;
function mode(create) {
	creating = create;
	$("tab-in").setAttribute("aria-pressed", !create);
	$("tab-new").setAttribute("aria-pressed", create);
	$("enter").textContent = create ? "Create account" : "Sign in";
	$("error").textContent = "";
}
$("tab-in").onclick = () => mode(false);
$("tab-new").onclick = () => mode(true);
$("guest").onclick = () => unlock("guest");
$("signout").onclick = () => {
	try {
		sessionStorage.removeItem("user");
	} catch {}
	location.reload();
};
$("login").onsubmit = async (e) => {
	e.preventDefault();
	const name = $("name").value.trim();
	const pass = $("pass").value;
	if (!name || !pass)
		return ($("error").textContent = "enter a nickname and password");
	if (!crypto.subtle)
		return ($("error").textContent = "accounts need https or localhost");
	const bytes = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(name + "\n" + pass),
	);
	const hash = Array.from(new Uint8Array(bytes), (b) =>
		b.toString(16).padStart(2, "0"),
	).join("");
	const key = "account:" + name;
	const saved = store.get(key, null);
	if (creating) {
		if (saved)
			return ($("error").textContent = "that nickname is taken on this device");
		store.set(key, hash);
	} else if (saved !== hash) {
		return ($("error").textContent = "wrong nickname or password");
	}
	$("pass").value = "";
	unlock(name);
};

// ---- windows ----
function open_(id) {
	for (const w of document.querySelectorAll(".window")) w.hidden = w.id !== id;
}
for (const b of document.querySelectorAll("[data-open]"))
	b.onclick = () => open_(b.dataset.open);
for (const b of document.querySelectorAll("[data-close]"))
	b.onclick = () => (b.closest(".window").hidden = true);
for (const b of document.querySelectorAll("[data-soon]"))
	b.onclick = () => {
		$("soon-title").textContent = b.textContent;
		open_("soon");
	};
let user;
try {
	user = sessionStorage.getItem("user");
} catch {}
if (user) unlock(user);
