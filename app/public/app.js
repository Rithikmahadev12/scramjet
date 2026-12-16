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
			return true;
		} catch {
			return false;
		}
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

// ---- icons ----
const ICONS = {
	globe:
		'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
	folder:
		'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
	game: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect x="2" y="6" width="20" height="12" rx="3"/>',
	music:
		'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
	spark:
		'<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z"/>',
	chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
	sliders:
		'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	back: '<path d="M15 18l-6-6 6-6"/>',
	fwd: '<path d="M9 18l6-6-6-6"/>',
	reload: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
};
for (const el of document.querySelectorAll("[data-ic]"))
	el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[el.dataset.ic] || ""}</svg>`;

// ---- wallpapers (hosted images, with a gradient shown first and as fallback) ----
const photo = (id, w) =>
	`https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=${w}`;
const walls = [
	[
		"aurora",
		"Aurora",
		"photo-1531366936337-7c912a4589a7",
		"linear-gradient(160deg,#04141f,#0e5c4e 55%,#6d4fc2)",
	],
	[
		"peaks",
		"High peaks",
		"photo-1506905925346-21bda4d32df4",
		"linear-gradient(160deg,#0b1a33,#2b5b8c 60%,#9cc4e4)",
	],
	[
		"stars",
		"Starry peaks",
		"photo-1519681393784-d120267933ba",
		"linear-gradient(180deg,#050a1c,#1b2a5c 70%,#3b4f8f)",
	],
	[
		"forest",
		"Misty forest",
		"photo-1470071459604-3b5ec3a7fe05",
		"linear-gradient(180deg,#14221c,#2f4d3f 60%,#7ea08f)",
	],
	[
		"orbit",
		"Earth from orbit",
		"photo-1446776811953-b23d57bd21aa",
		"linear-gradient(180deg,#000,#0a2a5e 70%,#2c6fb5)",
	],
	[
		"galaxy",
		"Galaxy",
		"photo-1534796636912-3b95b3ab5986",
		"linear-gradient(160deg,#0a0618,#3a1c71 60%,#d76d77)",
	],
	[
		"sunset",
		"Ocean sunset",
		"photo-1475924156734-496f6cac6ec1",
		"linear-gradient(180deg,#2b1055,#c2527a 60%,#f5a65b)",
	],
	[
		"wave",
		"Deep wave",
		"photo-1518837695005-2083093ee35b",
		"linear-gradient(180deg,#04252e,#0b6f7a 65%,#8ad5d0)",
	],
	[
		"milky",
		"Milky way",
		"photo-1507400492013-162706c8c05e",
		"linear-gradient(180deg,#020512,#13224a 70%,#2d3a6d)",
	],
	[
		"valley",
		"Lake valley",
		"photo-1501785888041-af3ef285b470",
		"linear-gradient(180deg,#16314a,#3d7a8c 60%,#c9d8b6)",
	],
	[
		"alpine",
		"Alpine lake",
		"photo-1493246507139-91e8fad9978e",
		"linear-gradient(180deg,#0d2a3f,#2d6f93 60%,#b9d8e8)",
	],
	[
		"city",
		"City night",
		"photo-1519501025264-65ba15a82390",
		"linear-gradient(180deg,#07061a,#2a1850 65%,#e0457b)",
	],
];
const wallGradients = {
	ink: "linear-gradient(160deg,#05070d,#141b33)",
};
function paintWall(el, src, fallback) {
	el.style.backgroundImage = fallback; // shown right away and if the image fails
	const img = new Image();
	img.onload = () =>
		(el.style.backgroundImage = `url("${src.replace(/"/g, "%22")}")`);
	img.src = src;
}
function currentWall() {
	const w = store.get("wall", "aurora");
	if (w === "url") return [store.get("wallurl", ""), wallGradients.ink];
	if (w === "file") return [store.get("wallfile", ""), wallGradients.ink];
	const hit = walls.find((x) => x[0] === w) || walls[0];
	return [photo(hit[2], 2200), hit[3]];
}
function applyWall() {
	const [src, fb] = currentWall();
	if (src) paintWall($("wall"), src, fb);
	else $("wall").style.backgroundImage = fb;
	for (const b of document.querySelectorAll(".thumb"))
		b.setAttribute(
			"aria-pressed",
			String(b.dataset.id === store.get("wall", "aurora")),
		);
}
function buildWalls() {
	for (const [id, name, ph, fb] of walls) {
		const b = document.createElement("button");
		b.className = "thumb";
		b.dataset.id = id;
		b.title = name;
		const label = document.createElement("span");
		label.textContent = name;
		b.append(label);
		paintWall(b, photo(ph, 420), fb);
		b.onclick = () => {
			store.set("wall", id);
			applyWall();
		};
		$("walls").append(b);
	}
}
$("wapply").onclick = () => {
	const v = $("wurl").value.trim();
	if (!/^https?:\/\//.test(v))
		return ($("wnote").textContent = "that needs to start with http(s)://");
	store.set("wallurl", v);
	store.set("wall", "url");
	$("wnote").textContent = "";
	applyWall();
};
$("wfile").onchange = () => {
	const f = $("wfile").files[0];
	if (!f) return;
	const img = new Image();
	const url = URL.createObjectURL(f);
	img.onload = () => {
		const k = Math.min(1, 2000 / Math.max(img.width, img.height));
		const c = document.createElement("canvas");
		c.width = Math.round(img.width * k);
		c.height = Math.round(img.height * k);
		c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
		URL.revokeObjectURL(url);
		const ok = store.set("wallfile", c.toDataURL("image/jpeg", 0.85));
		if (!ok) return ($("wnote").textContent = "that image is too big to save");
		store.set("wall", "file");
		$("wnote").textContent = "";
		applyWall();
	};
	img.onerror = () => ($("wnote").textContent = "could not read that image");
	img.src = url;
};
buildWalls();
applyWall();

// ---- accent colour ----
const accents = [
	"#7aa7ff",
	"#c084fc",
	"#f472b6",
	"#34d399",
	"#fbbf24",
	"#f87171",
];
function applyAccent() {
	const a = store.get("accent", accents[0]);
	document.documentElement.style.setProperty("--accent", a);
	for (const b of document.querySelectorAll(".sw"))
		b.setAttribute("aria-pressed", String(b.dataset.c === a));
}
for (const c of accents) {
	const b = document.createElement("button");
	b.className = "sw";
	b.dataset.c = c;
	b.style.background = c;
	b.setAttribute("aria-label", c);
	b.onclick = () => {
		store.set("accent", c);
		applyAccent();
	};
	$("swatches").append(b);
}
applyAccent();

// ---- clock ----
$("clock24").checked = store.get("clock24", "1") === "1";
$("clock24").onchange = () => {
	store.set("clock24", $("clock24").checked ? "1" : "0");
	tick();
};
const quotes = [
	"you showed up. that counts.",
	"small steps still move you forward.",
	"quiet days build loud things.",
	"wander anywhere, return whenever.",
	"one tab at a time.",
];
$("quote").textContent = `“${quotes[new Date().getDate() % quotes.length]}”`;
function tick() {
	const d = new Date();
	const h24 = $("clock24").checked;
	const opts = { hour: "2-digit", minute: "2-digit", hour12: !h24 };
	const big = d.toLocaleTimeString([], opts).replace(/\s?[AP]M$/i, "");
	for (const el of document.querySelectorAll(".time")) el.textContent = big;
	$("tray-time").textContent = d.toLocaleTimeString([], {
		hour: "numeric",
		minute: "2-digit",
		hour12: !h24,
	});
	$("tray-date").textContent = d.toLocaleDateString();
	const long = d.toLocaleDateString([], {
		weekday: "long",
		day: "numeric",
		month: "long",
	});
	$("lockdate").textContent = long;
	$("date").textContent = long;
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
	$("enter").textContent = create ? "Create account" : "Sign in & unlock";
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
let zTop = 10;
let cascade = 0;
function place(w) {
	if (w.dataset.placed) return;
	const r = $("desk").getBoundingClientRect();
	const ww = Math.min(+w.dataset.w, r.width * 0.94);
	const wh = Math.min(+w.dataset.h, r.height - 120);
	w.style.width = ww + "px";
	w.style.height = wh + "px";
	w.style.left = (r.width - ww) / 2 + cascade * 26 + "px";
	w.style.top = Math.max(16, (r.height - wh - 80) / 2) + cascade * 26 + "px";
	cascade = (cascade + 1) % 4;
	w.dataset.placed = "1";
}
function focusWin(w) {
	w.style.zIndex = ++zTop;
}
function syncDock() {
	for (const b of document.querySelectorAll("[data-open]"))
		b.classList.toggle("on", !$(b.dataset.open).hidden);
}
function showWin(id) {
	const w = $(id);
	w.hidden = false;
	place(w);
	focusWin(w);
	syncDock();
	if (id === "browser" && !tabs.length) newTab();
}
for (const b of document.querySelectorAll("[data-open]"))
	b.onclick = () => {
		const w = $(b.dataset.open);
		if (!w.hidden && +w.style.zIndex === zTop) {
			w.hidden = true;
			syncDock();
		} else showWin(b.dataset.open);
	};
for (const b of document.querySelectorAll("[data-soon]"))
	b.onclick = () => {
		$("soon-title").textContent = b.title;
		showWin("soon");
	};
for (const w of document.querySelectorAll(".window")) {
	w.addEventListener("pointerdown", () => focusWin(w));
	const on = (sel, fn) => w.querySelector(sel)?.addEventListener("click", fn);
	on("[data-close]", () => {
		w.hidden = true;
		syncDock();
	});
	on("[data-min]", () => {
		w.hidden = true;
		syncDock();
	});
	on("[data-max]", () => w.classList.toggle("max"));
	const bar = w.querySelector(".bar");
	bar.addEventListener("dblclick", (e) => {
		if (!e.target.closest("button")) w.classList.toggle("max");
	});
	bar.addEventListener("pointerdown", (e) => {
		if (e.target.closest("button") || w.classList.contains("max")) return;
		const sx = e.clientX,
			sy = e.clientY,
			ox = w.offsetLeft,
			oy = w.offsetTop;
		bar.setPointerCapture(e.pointerId);
		const move = (ev) => {
			w.style.left = ox + ev.clientX - sx + "px";
			w.style.top = Math.max(0, oy + ev.clientY - sy) + "px";
		};
		const up = () => {
			bar.removeEventListener("pointermove", move);
			bar.removeEventListener("pointerup", up);
		};
		bar.addEventListener("pointermove", move);
		bar.addEventListener("pointerup", up);
	});
}

// ---- settings panes ----
for (const b of document.querySelectorAll("[data-go]"))
	b.onclick = () => {
		for (const x of document.querySelectorAll("[data-go]"))
			x.setAttribute("aria-pressed", String(x === b));
		for (const p of document.querySelectorAll("[data-pane]"))
			p.hidden = p.dataset.pane !== b.dataset.go;
	};

// ---- relay + browser tabs ----
let controllerP;
async function startController() {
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
	return controller;
}
function getController() {
	controllerP ??= startController().catch((e) => {
		controllerP = undefined;
		throw e;
	});
	return controllerP;
}

const tabs = [];
let active = null;
let seq = 0;
const pageWin = () => active?.iframe.contentWindow;

function renderTabs() {
	const list = $("tablist");
	list.textContent = "";
	tabs.forEach((t, i) => {
		const row = document.createElement("div");
		row.className = "tab" + (t === active ? " on" : "");
		const idx = document.createElement("span");
		idx.className = "idx";
		idx.textContent = String(i + 1).padStart(2, "0");
		const title = document.createElement("span");
		title.className = "tt";
		title.textContent = t.title;
		const x = document.createElement("button");
		x.className = "x";
		x.textContent = "✕";
		x.setAttribute("aria-label", "Close tab");
		x.onclick = (e) => {
			e.stopPropagation();
			closeTab(t);
		};
		row.append(idx, title, x);
		row.onclick = () => selectTab(t);
		list.append(row);
	});
}
function selectTab(t) {
	active = t;
	for (const x of tabs) x.iframe.hidden = x !== t || !x.url;
	$("newtab").hidden = !!t.url;
	$("address").value = t.url || "";
	$("status").textContent = "";
	renderTabs();
}
function newTab() {
	const iframe = document.createElement("iframe");
	iframe.title = "Page";
	iframe.hidden = true;
	$("stage").append(iframe);
	const t = { iframe, frame: null, title: "New tab", url: null };
	iframe.addEventListener("load", () => {
		if (!t.url) return;
		try {
			const d = iframe.contentDocument;
			if (d && d.title) t.title = d.title;
			// keys pressed inside the proxied page don't reach this window by themselves
			iframe.contentWindow.addEventListener("keydown", hotkey, true);
		} catch {}
		renderTabs();
	});
	tabs.push(t);
	selectTab(t);
	return t;
}
function closeTab(t) {
	const i = tabs.indexOf(t);
	tabs.splice(i, 1);
	t.iframe.remove();
	if (!tabs.length) return newTab();
	if (active === t) selectTab(tabs[Math.max(0, i - 1)]);
	else renderTabs();
}
function normalize(v) {
	v = v.trim();
	if (!v) return "";
	if (/^https?:\/\//.test(v)) return v;
	return v.includes(".") && !v.includes(" ")
		? "https://" + v
		: "https://duckduckgo.com/?q=" + encodeURIComponent(v);
}
async function navigate(raw) {
	const url = normalize(raw);
	if (!url) return;
	const t = active ?? newTab();
	try {
		$("status").textContent = "loading";
		t.url = url;
		try {
			t.title = new URL(url).hostname;
		} catch {}
		const c = await getController();
		t.frame ??= c.createFrame(t.iframe);
		t.frame.go(url);
		if (active === t) selectTab(t);
		else renderTabs();
		$("status").textContent = "";
	} catch (err) {
		t.url = null;
		$("status").textContent = "could not load: " + err.message;
		console.error(err);
	}
}
$("newtab-btn").onclick = () => newTab();
$("go").onsubmit = (e) => {
	e.preventDefault();
	navigate($("address").value);
};
$("ntform").onsubmit = (e) => {
	e.preventDefault();
	navigate($("ntq").value);
	$("ntq").value = "";
};
$("back").onclick = () => pageWin()?.history.back();
$("forward").onclick = () => pageWin()?.history.forward();
$("reload").onclick = () => pageWin()?.location.reload();

// ---- restore the session ----
let user;
try {
	user = sessionStorage.getItem("user");
} catch {}
if (user) unlock(user);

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
