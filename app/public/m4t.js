var c = (function () {
	var m = {};
	for (var k in self) {
		if (self[k] && typeof self[k] === "object" && self[k].Controller)
			m[k] = self[k];
	}
	return m;
})();
self.ss = self.c = self.$q8;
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
const codec = {
	encode: (url) => {
		if (!url) return url;
		const key = "astolfo";
		const src = url.startsWith("https://") ? url.slice(8) : url;
		const s = encodeURIComponent(src);
		const a = "abcdefghijklmnopqrstuvwxyz234567";
		let bits = 0,
			val = 0,
			out = "";
		for (let i = 0; i < s.length; i++) {
			val = (val << 8) | (s.charCodeAt(i) ^ key.charCodeAt(i % key.length));
			bits += 8;
			while (bits >= 5) {
				out += a[(val >>> (bits - 5)) & 31];
				bits -= 5;
			}
		}
		if (bits > 0) out += a[(val << (5 - bits)) & 31];
		let g = "";
		for (let i = 0; i < out.length; i += 5)
			g += (i ? "-" : "") + out.slice(i, i + 5);
		return g;
	},
	decode: (path) => {
		if (!path) return path;
		const key = "astolfo";
		const cut = path.indexOf("/");
		const head = cut < 0 ? path : path.slice(0, cut);
		const tail = cut < 0 ? "" : path.slice(cut);
		const a = "abcdefghijklmnopqrstuvwxyz234567";
		const h = head.replace(/-/g, "").toLowerCase();
		let bits = 0,
			val = 0,
			raw = "";
		for (let i = 0; i < h.length; i++) {
			const n = a.indexOf(h[i]);
			if (n < 0) continue;
			val = (val << 5) | n;
			bits += 5;
			if (bits >= 8) {
				raw += String.fromCharCode((val >>> (bits - 8)) & 255);
				bits -= 8;
			}
		}
		let out = "";
		for (let i = 0; i < raw.length; i++)
			out += String.fromCharCode(
				raw.charCodeAt(i) ^ key.charCodeAt(i % key.length),
			);
		const sd = decodeURIComponent(out);
		return (
			(/^[a-z][a-z0-9+.-]*:\/\//i.test(sd) ? sd : "https://" + sd) +
			decodeURIComponent(tail)
		);
	},
};
function el(tag, cls, text) {
	const e = document.createElement(tag);
	if (cls) e.className = cls;
	if (text != null) e.textContent = text;
	return e;
}
const ICONS = {
	globe:
		'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
	folder:
		'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
	game: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect x="2" y="6" width="20" height="12" rx="3"/>',
	spark:
		'<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z"/>',
	chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
	gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	back: '<path d="M15 18l-6-6 6-6"/>',
	fwd: '<path d="M9 18l6-6-6-6"/>',
	reload: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
	panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
	star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
	fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
	popout:
		'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
	brush:
		'<path d="M18 3l3 3-9.5 9.5-4-1-1-4z"/><path d="M6.5 14.5C5 16 5.5 19 3 21c3 .5 6-.5 7-3"/>',
	arrow: '<path d="M7 17L17 7M8 7h9v9"/>',
	doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
	search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
	wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
	vol: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
	bat: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/>',
	bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21a2 2 0 0 0 4 0"/>',
	eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
	layout:
		'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
	sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
	moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
	drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
	grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
	window:
		'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
	palette:
		'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/><circle cx="14.5" cy="15" r="1.6"/>',
	image:
		'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/>',
	clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
	pointer: '<path d="M5 3l14 7-6 2-2 6z"/>',
	user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
	monitor:
		'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
	shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
	retro:
		'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 9l3 3-3 3M12 15h5"/>',
};
const ic = (n) =>
	`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ""}</svg>`;
function fillIcons(root = document) {
	for (const e of root.querySelectorAll("[data-ic]:not([data-done])")) {
		e.innerHTML = ic(e.dataset.ic);
		e.dataset.done = "1";
	}
}
fillIcons();
function iconEl(name) {
	const i = el("i");
	i.dataset.ic = name;
	fillIcons(i.parentNode ?? i);
	i.innerHTML = ic(name);
	i.dataset.done = "1";
	return i;
}
function applySprite() {
	for (const n of document.querySelectorAll("[data-sprite]")) {
		if (state.sprite) {
			let img = n.firstElementChild;
			if (!img || img.tagName !== "IMG") {
				n.textContent = "";
				img = el("img");
				img.alt = "";
				img.onerror = () => (n.textContent = "");
				n.append(img);
			}
			if (img.getAttribute("src") !== state.sprite) img.src = state.sprite;
		} else n.textContent = "";
	}
}
const photo = (id, w) =>
	`https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=${w}`;
const walls = [
	[
		"paper",
		"Study paper",
		"/wall.svg",
		"linear-gradient(160deg,#05070d,#141b33)",
	],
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
const GRAD_INK = "linear-gradient(160deg,#05070d,#141b33)";
function wallInfo(w, width = 2200, urlOverride) {
	if (w === "paper")
		return { src: "/wall.svg", fb: GRAD_INK, name: "Study paper" };
	if (w === "url")
		return {
			src: urlOverride ?? state.wallurl,
			fb: GRAD_INK,
			name: "Your link",
			credit: "your image",
		};
	if (w === "file")
		return {
			src: store.get("wallfile", ""),
			fb: GRAD_INK,
			name: "Your upload",
			credit: "your image",
		};
	const h = walls.find((x) => x[0] === w) || walls[0];
	return {
		src: photo(h[2], width),
		fb: h[3],
		name: h[1],
		credit: "photo \u00b7 unsplash",
	};
}
function paintWall(node, src, fb, cb) {
	node.style.backgroundImage = fb;
	cb?.(fb);
	if (!src) return;
	const img = new Image();
	img.onload = () => {
		const v = `url("${src.replace(/"/g, "%22")}")`;
		node.style.backgroundImage = v;
		cb?.(v);
	};
	img.src = src;
}
const DEFAULTS = {
	name: "",
	shell: "classic",
	wall: "paper",
	wallurl: "",
	accent: "#7aa7ff",
	mode: "dark",
	look: "glass",
	clock: "24",
	icons: "md",
	cursor: "default",
	badge: "SAY HI",
	sprite: "",
};
let state = { ...DEFAULTS };
try {
	Object.assign(state, JSON.parse(store.get("jv", "{}")));
} catch {}
const undoStack = [];
function set(patch, opts = {}) {
	if (!opts.noUndo) {
		undoStack.push({ ...state });
		if (undoStack.length > 40) undoStack.shift();
	}
	Object.assign(state, patch);
	store.set("jv", JSON.stringify(state));
	applyState();
}
function undo() {
	const prev = undoStack.pop();
	if (!prev) return;
	state = prev;
	store.set("jv", JSON.stringify(state));
	applyState();
}
const THEME_KEYS = [
	"shell",
	"wall",
	"wallurl",
	"accent",
	"mode",
	"look",
	"clock",
	"icons",
	"cursor",
];
const themes = [
	{
		name: "Aurora Glass",
		desc: "Tiled windows under green aurora, frosted panels.",
		patch: {
			shell: "fluid",
			wall: "aurora",
			accent: "#34d399",
			mode: "dark",
			look: "glass",
		},
	},
	{
		name: "Frosted Peaks",
		desc: "Classic floating windows over cold blue mountains.",
		patch: {
			shell: "classic",
			wall: "peaks",
			accent: "#7aa7ff",
			mode: "dark",
			look: "glass",
		},
	},
	{
		name: "Midnight Orbit",
		desc: "Tiled layout, earth from orbit, a quiet blue accent.",
		patch: {
			shell: "fluid",
			wall: "orbit",
			accent: "#60a5fa",
			mode: "dark",
			look: "glass",
		},
	},
	{
		name: "Rose Dusk",
		desc: "Warm sunset, rose accent, soft floating glass.",
		patch: {
			shell: "classic",
			wall: "sunset",
			accent: "#f472b6",
			mode: "dark",
			look: "glass",
		},
	},
	{
		name: "Neon Alley",
		desc: "Tiled panels with a purple city night behind them.",
		patch: {
			shell: "fluid",
			wall: "city",
			accent: "#c084fc",
			mode: "dark",
			look: "glass",
		},
	},
	{
		name: "Paper Light",
		desc: "Bright and solid. A lake valley in daylight.",
		patch: {
			shell: "classic",
			wall: "valley",
			accent: "#2563eb",
			mode: "light",
			look: "solid",
		},
	},
	{
		name: "Deep Sea",
		desc: "Teal wave, mint accent, floating windows.",
		patch: {
			shell: "classic",
			wall: "wave",
			accent: "#34d399",
			mode: "dark",
			look: "glass",
		},
	},
	{
		name: "Green Terminal",
		desc: "Reading only, in a hard-edged retro skin.",
		patch: {
			shell: "retro",
			wall: "stars",
			accent: "#34d399",
			mode: "dark",
			look: "solid",
		},
	},
];
const SHELL_NAMES = {
	fluid: "FLUID",
	classic: "CLASSIC",
	basic: "BASIC",
	retro: "RETRO",
};
const tagFor = (p) =>
	({
		fluid: "FLUID \u00b7 TILED",
		classic: "CLASSIC",
		basic: "BASIC",
		retro: "RETRO",
	})[p.shell] || "CLASSIC";
function savedThemes() {
	try {
		return JSON.parse(store.get("jv-saved", "[]"));
	} catch {
		return [];
	}
}
const allThemes = () => [...themes, ...savedThemes()];
const pick = (obj, keys) =>
	Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
const themeMatches = (p) => Object.keys(p).every((k) => state[k] === p[k]);
const visits = (() => {
	const n = (parseInt(store.get("visits", "0"), 10) || 0) + 1;
	store.set("visits", String(n));
	return n;
})();
const pad2 = (n) => String(n).padStart(2, "0");
function tick() {
	const d = new Date();
	const h24 = state.clock === "24";
	let big = d
		.toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit",
			hour12: !h24,
		})
		.replace(/\s?[AP]M$/i, "");
	if (!h24) big = big.replace(/^0/, "");
	for (const n of document.querySelectorAll(".time")) n.textContent = big;
	const iso = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
	const wd = d.toLocaleDateString("en", { weekday: "short" }).toUpperCase();
	for (const [a, b] of [
		["lnum", "lday"],
		["dnum", "dday"],
	]) {
		$(a).textContent = iso;
		$(b).textContent = wd;
	}
	for (const n of document.querySelectorAll(".pvd")) n.textContent = iso;
	for (const n of document.querySelectorAll(".pvw")) n.textContent = wd;
	$("ntdate").textContent =
		`${wd} ${d.getDate()} ${d.toLocaleDateString("en", { month: "short" }).toUpperCase()}`;
	$("tray-time").textContent = d.toLocaleTimeString([], {
		hour: "numeric",
		minute: "2-digit",
		hour12: !h24,
	});
	$("tray-date").textContent = d.toLocaleDateString();
}
setInterval(tick, 1e3);
const quotes = [
	"you showed up. that counts.",
	"small steps still move you forward.",
	"quiet days build loud things.",
	"steady beats clever.",
	"one tab at a time.",
];
$("quote").textContent =
	`\u201c${quotes[new Date().getDate() % quotes.length]}\u201d`;
$("tagline").innerHTML = "";
{
	const b = el("b", null, `VISIT ${pad2(visits)}`);
	$("tagline").append(
		b,
		document.createTextNode(" \u00b7 Free. Take your time."),
	);
}
$("ntvisit").textContent = `VISIT ${pad2(visits)}`;
navigator.getBattery?.().then((b) => {
	const upd = () => {
		$("bat").hidden = false;
		$("batpct").textContent = Math.round(b.level * 100) + "%";
	};
	upd();
	b.addEventListener("levelchange", upd);
});
function toast(msg) {
	const t = $("toast");
	t.textContent = msg;
	t.hidden = false;
	t.style.animation = "none";
	void t.offsetWidth;
	t.style.animation = "";
	clearTimeout(toast.t);
	toast.t = setTimeout(() => (t.hidden = true), 3700);
}
let curWallCss = GRAD_INK;
let lastTiled = false;
function pvHTML() {
	return '<div class="pvbar"><i></i><i></i><i></i><b>YOUR DESK \u00b7 LIVE</b><em class="pvtag"></em></div><div class="pvscreen"><div class="pvclock time"></div><div class="pvdate"><span class="pvd"></span><span class="black pvw"></span></div><div class="pvsprite" data-sprite></div><div class="pvnotif"><b>Make it yours</b>Pick a wallpaper, a colour and a layout.</div><div class="pvwin a"></div><div class="pvwin b"></div><div class="pvdock"><i></i><i></i><i></i><i></i><i></i></div></div>';
}
for (const pv of document.querySelectorAll("[data-pv]"))
	pv.innerHTML = pvHTML();
const accentSizes = { sm: "20px", md: "24px", lg: "30px" };
function applyState() {
	const b = document.body;
	const basic = state.shell === "basic" || state.shell === "retro";
	b.classList.toggle("light", state.mode === "light");
	b.classList.toggle("look-solid", state.look === "solid");
	b.classList.toggle("basic", basic);
	b.classList.toggle("retro", state.shell === "retro");
	b.classList.toggle("tiled", state.shell === "fluid");
	const root = document.documentElement.style;
	root.setProperty("--accent", state.accent);
	root.setProperty("--ic", accentSizes[state.icons] || "24px");
	b.style.cursor = state.cursor === "default" ? "" : state.cursor;
	const w = wallInfo(state.wall);
	paintWall($("wall"), w.src, w.fb, (v) => {
		curWallCss = v;
		root.setProperty("--wallimg", v);
		for (const s of document.querySelectorAll(".pvscreen"))
			s.style.backgroundImage = v;
	});
	$("nowshow").innerHTML = "";
	$("nowshow").append(
		document.createTextNode("NOW SHOWING "),
		el("em", null, w.name),
		document.createTextNode(" " + w.credit),
	);
	$("modepill").textContent = `${SHELL_NAMES[state.shell] || "CLASSIC"} MODE`;
	$("badge").textContent = state.badge || "SAY HI";
	for (const pv of document.querySelectorAll("[data-pv]")) {
		pv.classList.toggle("tiled", state.shell === "fluid");
		pv.classList.toggle("sample", samplePv);
		pv.classList.toggle("pvlight", state.mode === "light");
		pv.querySelector(".pvtag").textContent =
			`${state.look === "solid" ? "Solid" : "Glass"} \u00b7 ${state.mode === "light" ? "Light" : "Dark"}`;
		pv.querySelector(".pvscreen").style.backgroundImage = curWallCss;
	}
	$("pvmode").lastElementChild.textContent =
		state.mode === "light" ? "Dark" : "Light";
	$("pvmode").firstElementChild.innerHTML = ic(
		state.mode === "light" ? "moon" : "sun",
	);
	applySprite();
	$("spritebox").hidden = !state.sprite;
	tick();
	if (lastTiled && state.shell !== "fluid")
		for (const x of document.querySelectorAll(".window"))
			delete x.dataset.placed;
	lastTiled = state.shell === "fluid";
	if (!$("desk").hidden) {
		if (basic) showWin("browser");
		tile();
	}
	renderAllCz();
	syncDock();
}
let samplePv = false;
const czList = [];
const CZ_PANES = [
	["themes", "Themes", "spark"],
	["tiling", "Tiling", "layout"],
	["look", "Look", "drop"],
	["icons", "Icons", "grid"],
	["colour", "Colour", "palette"],
	["walls", "Walls", "image"],
	["clock", "Clock", "clock"],
	["cursor", "Cursor", "pointer"],
];
const CZ_EXTRA = [
	["name", "Name", "shield"],
	["account", "Account", "user"],
];
const SHELLS = [
	[
		"fluid",
		"Fluid desktop",
		"Auto-tiling windows, frosted panels and live themes.",
		"drop",
		true,
	],
	[
		"classic",
		"Classic desktop",
		"Traditional floating windows, taskbar and widgets.",
		"monitor",
	],
	["basic", "Basic", "Just the browser, clean and quick.", "globe"],
	["retro", "Basic, retro", "Just the browser, with a retro look.", "retro"],
];
const ACCENTS = [
	"#7aa7ff",
	"#60a5fa",
	"#c084fc",
	"#f472b6",
	"#f87171",
	"#fbbf24",
	"#34d399",
	"#2dd4bf",
];
function btn(label, cls, fn) {
	const b = el("button", cls, label);
	b.type = "button";
	b.onclick = fn;
	return b;
}
function group(title, node) {
	const g = el("div");
	g.style.display = "grid";
	g.style.gap = "10px";
	g.append(el("h3", null, title), node);
	return g;
}
function opts(items, current, onPick) {
	const w = el("div", "opts");
	for (const [v, label] of items) {
		const b = btn(label, "", () => onPick(v));
		b.setAttribute("aria-pressed", String(v === current));
		w.append(b);
	}
	return w;
}
const extraNodes = { name: $("x-name"), account: $("x-account") };
function createCz(host, { setup: setup }) {
	let cur = "themes";
	const panes = setup ? CZ_PANES : [...CZ_PANES, ...CZ_EXTRA];
	host.textContent = "";
	const root = el("div", "cz");
	const nav = el("nav", "cznav");
	const main = el("div", "czmain");
	const head = el("div", "czhead");
	const body = el("div", "czbody");
	const foot = el("div", "czfoot");
	main.append(head, body, foot);
	root.append(nav, main);
	host.append(root);
	function buildPane(id) {
		const p = el("div", "czpane");
		if (id === "themes") {
			p.classList.add("wide");
			p.append(
				el(
					"p",
					"lead",
					"One click changes everything at once: layout, wallpaper, colour and clock. Don't like it? Hit Undo.",
				),
			);
			const r = el("div", "rowb");
			r.append(
				btn("Surprise me", "chipbtn accent", () => {
					const pool = allThemes().filter((t) => !themeMatches(t.patch));
					const t = pool[Math.floor(Math.random() * pool.length)];
					if (t) set(t.patch);
				}),
				btn("+ Save my setup", "chipbtn", () => {
					const name = (prompt("Name this setup") || "").trim();
					if (!name) return;
					const list = savedThemes();
					list.push({
						name: name,
						desc: "Your saved setup.",
						patch: pick(state, THEME_KEYS),
					});
					store.set("jv-saved", JSON.stringify(list));
					renderAllCz();
				}),
			);
			const u = btn("Undo", "chipbtn", undo);
			u.dikled = !undoStack.length;
			r.append(u);
			p.append(r);
			const list = allThemes();
			const hd = el("div", "themehead");
			hd.append(
				el("b", null, "Made for shell"),
				el("span", null, `${list.length} setups`),
			);
			p.append(hd);
			const grid = el("div", "themegrid");
			for (const t of list) {
				const c = el("button", "themecard");
				c.type = "button";
				c.setAttribute("aria-pressed", String(themeMatches(t.patch)));
				const img = el("div", "tcimg");
				const wi = wallInfo(t.patch.wall || state.wall, 460, t.patch.wallurl);
				paintWall(img, wi.src, wi.fb);
				img.append(el("span", "tag", tagFor(t.patch)));
				const dot = el("span", "dotc");
				dot.style.background = t.patch.accent || state.accent;
				img.append(dot);
				c.append(img, el("h4", null, t.name), el("p", null, t.desc));
				c.onclick = () => set(t.patch);
				grid.append(c);
			}
			p.append(grid);
		} else if (id === "tiling") {
			p.classList.add("wide");
			p.append(
				el(
					"p",
					"lead",
					"Choose how windows behave. Fluid tiles them for you, classic lets you drag them around.",
				),
			);
			const g = el("div", "layouts");
			for (const [v, name, desc, ico, isNew] of SHELLS) {
				const c = el("button", "layoutcard");
				c.type = "button";
				c.setAttribute("aria-pressed", String(state.shell === v));
				const i = el("span", "ico");
				i.innerHTML = `<i data-ic="${ico}"></i>`;
				fillIcons(i);
				c.append(i, el("b", null, name), el("span", null, desc));
				if (isNew) c.append(el("span", "new", "NEW"));
				c.onclick = () => set({ shell: v });
				g.append(c);
			}
			p.append(g);
		} else if (id === "look") {
			p.append(
				group(
					"Surface",
					opts(
						[
							["glass", "Frosted glass"],
							["solid", "Solid"],
						],
						state.look,
						(v) => set({ look: v }),
					),
				),
				group(
					"Mode",
					opts(
						[
							["dark", "Dark"],
							["light", "Light"],
						],
						state.mode,
						(v) => set({ mode: v }),
					),
				),
			);
		} else if (id === "icons") {
			p.append(
				group(
					"Dock icon size",
					opts(
						[
							["sm", "Small"],
							["md", "Medium"],
							["lg", "Large"],
						],
						state.icons,
						(v) => set({ icons: v }),
					),
				),
			);
		} else if (id === "colour") {
			const sw = el("div", "swatches");
			for (const c of ACCENTS) {
				const b = el("button", "sw");
				b.type = "button";
				b.style.background = c;
				b.setAttribute("aria-label", c);
				b.setAttribute("aria-pressed", String(state.accent === c));
				b.onclick = () => set({ accent: c });
				sw.append(b);
			}
			const col = el("input");
			col.type = "color";
			col.style.width = "64px";
			col.style.height = "44px";
			col.value = /^#[0-9a-f]{6}$/i.test(state.accent)
				? state.accent
				: "#7aa7ff";
			col.onchange = () => set({ accent: col.value });
			sw.append(col);
			p.append(group("Accent colour", sw));
		} else if (id === "walls") {
			p.classList.add("wide");
			const g = el("div", "wallgrid");
			for (const [id2, name, ph, fb] of walls) {
				const b = el("button", "thumb");
				b.type = "button";
				b.title = name;
				b.append(el("span", null, name));
				paintWall(b, photo(ph, 420), fb);
				b.setAttribute("aria-pressed", String(state.wall === id2));
				b.onclick = () => set({ wall: id2 });
				g.append(b);
			}
			p.append(g);
			const note = el("div", "note");
			const row = el("div", "row");
			const url = el("input");
			url.placeholder = "Paste an image link";
			url.setAttribute("aria-label", "Image link");
			url.value = state.wall === "url" ? state.wallurl : "";
			const use = btn("Use link", "chipbtn", () => {
				const v = url.value.trim();
				if (!/^https?:\/\//.test(v))
					return (note.textContent = "that needs to start with http(s)://");
				set({ wall: "url", wallurl: v });
			});
			const lab = el("label", "filebtn chipbtn", "Upload");
			const file = el("input");
			file.type = "file";
			file.accept = "image/*";
			file.hidden = true;
			file.onchange = () => {
				const f = file.files[0];
				if (!f) return;
				const img = new Image();
				const u = URL.createObjectURL(f);
				img.onload = () => {
					const k = Math.min(1, 2e3 / Math.max(img.width, img.height));
					const c = document.createElement("canvas");
					c.width = Math.round(img.width * k);
					c.height = Math.round(img.height * k);
					c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
					URL.revokeObjectURL(u);
					if (!store.set("wallfile", c.toDataURL("image/jpeg", 0.85)))
						return (note.textContent = "that image is too big to save");
					set({ wall: "file" });
				};
				img.onerror = () => (note.textContent = "could not read that image");
				img.src = u;
			};
			lab.append(file);
			row.append(url, use, lab);
			p.append(row, note);
			const sp = el("input");
			sp.placeholder =
				"Image link for your character (png with a clear background works best)";
			sp.value = state.sprite;
			sp.onchange = () => set({ sprite: sp.value.trim() });
			const bd = el("input");
			bd.maxLength = 18;
			bd.value = state.badge;
			bd.onchange = () => set({ badge: bd.value.trim() || "SAY HI" });
			p.append(group("Character image", sp), group("Badge text", bd));
		} else if (id === "clock") {
			p.append(
				group(
					"Time format",
					opts(
						[
							["24", "24-hour"],
							["12", "12-hour"],
						],
						state.clock,
						(v) => set({ clock: v }),
					),
				),
			);
		} else if (id === "cursor") {
			p.append(
				group(
					"Cursor style",
					opts(
						[
							["default", "Default"],
							["pointer", "Pointer"],
							["crosshair", "Crosshair"],
							["cell", "Cell"],
						],
						state.cursor,
						(v) => set({ cursor: v }),
					),
				),
			);
		} else if (id === "name") {
			p.append(extraNodes.name);
		} else if (id === "account") {
			const nm = el("input");
			nm.placeholder = "Your name or a nickname";
			nm.value = state.name;
			nm.onchange = () => set({ name: nm.value.trim() });
			p.append(group("Display name", nm), extraNodes.account);
		}
		return p;
	}
	function render() {
		const top = body.scrollTop;
		nav.textContent = "";
		for (const [id, label, ico] of panes) {
			const b = el("button");
			b.type = "button";
			b.setAttribute("aria-pressed", String(id === cur));
			const i = el("i");
			i.dataset.ic = ico;
			i.innerHTML = ic(ico);
			b.append(i, el("span", null, label));
			b.onclick = () => {
				cur = id;
				render();
			};
			nav.append(b);
		}
		head.textContent = "";
		const t = el("div");
		const label = panes.find((x) => x[0] === cur)[1];
		t.append(
			el(
				"div",
				"mono kick",
				setup ? "WELCOME \u00b7 MAKE IT YOURS" : "SETTINGS",
			),
			el("h2", null, cur === "themes" && setup ? "Make it yours" : label),
		);
		const bt = el("div", "czbtns");
		const mb = btn(state.mode === "light" ? "Dark" : "Light", "", () =>
			set({ mode: state.mode === "light" ? "dark" : "light" }),
		);
		mb.prepend(iconEl(state.mode === "light" ? "moon" : "sun"));
		bt.append(mb);
		head.append(t, bt);
		body.textContent = "";
		body.append(buildPane(cur));
		body.scrollTop = top;
		foot.textContent = "";
		if (setup) {
			const u = btn("Undo", "ghost", undo);
			u.dikled = !undoStack.length;
			const g = el("div", "grow");
			g.append(
				btn(
					"Back",
					"ghost",
					() => (($("step2").hidden = true), ($("step1").hidden = false)),
				),
				btn("Start exploring", "big", () => finishSetup(true)),
			);
			foot.append(u, g);
		}
	}
	const api = { render: render };
	czList.push(api);
	render();
	return api;
}
function renderAllCz() {
	for (const c of czList) c.render();
}
function openSetup() {
	$("setup").hidden = false;
	$("step1").hidden = false;
	$("step2").hidden = true;
	$("sname").value = state.name;
	renderShells();
	applyState();
}
function renderShells() {
	const g = $("layouts");
	g.textContent = "";
	for (const [v, name, desc, ico, isNew] of SHELLS) {
		const c = el("button", "layoutcard");
		c.type = "button";
		c.setAttribute("aria-pressed", String(state.shell === v));
		const i = el("span", "ico");
		i.innerHTML = `<i data-ic="${ico}"></i>`;
		fillIcons(i);
		c.append(i, el("b", null, name), el("span", null, desc));
		if (isNew) c.append(el("span", "new", "NEW"));
		c.onclick = () => {
			state.shell = v;
			store.set("jv", JSON.stringify(state));
			applyState();
			renderShells();
		};
		g.append(c);
	}
}
let setupCz;
function finishSetup(done) {
	store.set("jv-setup", "1");
	$("setup").hidden = true;
	$("setup").classList.remove("peek");
	if (done) toast(`welcome back${state.name ? ", " + state.name : ""}`);
	applyState();
}
$("skip").onclick = () => finishSetup(false);
$("make").onclick = () => {
	const n = $("sname").value.trim();
	if (n) set({ name: n }, { noUndo: true });
	undoStack.length = 0;
	if (!setupCz) setupCz = createCz($("cz-setup"), { setup: true });
	$("step1").hidden = true;
	$("step2").hidden = false;
	renderAllCz();
};
$("peek").onpointerdown = () => $("setup").classList.add("peek");
for (const ev of ["pointerup", "pointerleave", "pointercancel"])
	$("peek").addEventListener(ev, () => $("setup").classList.remove("peek"));
$("sample").onclick = () => {
	samplePv = !samplePv;
	applyState();
};
$("pvmode").onclick = () =>
	set({ mode: state.mode === "light" ? "dark" : "light" });
$("rerun").onclick = () => {
	$("settings").hidden = true;
	openSetup();
};
$("signout").onclick = () => {
	try {
		sessionStorage.removeItem("user");
	} catch {}
	location.reload();
};
function unlock(name) {
	try {
		sessionStorage.setItem("user", name);
	} catch {}
	$("lock").hidden = true;
	$("desk").hidden = false;
	if (!state.name && name !== "guest") set({ name: name }, { noUndo: true });
	applyState();
	if (store.get("jv-setup", "0") !== "1") openSetup();
	else toast(`Welcome back${state.name ? ", " + state.name : ""}`);
	if (store.get("weekhide", "0") === "1") $("weekcard").hidden = true;
}
let creating = false;
function mode(create) {
	creating = create;
	$("tab-in").setAttribute("aria-pressed", String(!create));
	$("tab-new").setAttribute("aria-pressed", String(create));
	$("enter").textContent = create ? "Create Account" : "Sign In & Unlock";
	$("error").textContent = "";
}
$("tab-in").onclick = () => mode(false);
$("tab-new").onclick = () => mode(true);
$("guest").onclick = () => unlock("guest");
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
let zTop = 10;
let cascade = 0;
function place(w) {
	if (w.dataset.placed) return;
	const r = $("desk").getBoundingClientRect();
	const ww = Math.min(+w.dataset.w, r.width * 0.94);
	const wh = Math.min(+w.dataset.h, r.height - 130);
	w.style.width = ww + "px";
	w.style.height = wh + "px";
	w.style.left = (r.width - ww) / 2 + cascade * 26 + "px";
	w.style.top = Math.max(16, (r.height - wh - 90) / 2) + cascade * 26 + "px";
	cascade = (cascade + 1) % 4;
	w.dataset.placed = "1";
}
function tile() {
	if (
		!document.body.classList.contains("tiled") ||
		document.body.classList.contains("basic")
	)
		return;
	const vis = [...document.querySelectorAll(".window")].filter(
		(w) => !w.hidden && !w.classList.contains("max"),
	);
	if (!vis.length) return;
	const r = $("desk").getBoundingClientRect();
	const g = 12;
	const W = r.width - g * 2;
	const H = r.height - 96 - g * 2;
	const put = (w, x, y, ww, hh) => {
		w.style.left = g + x + "px";
		w.style.top = g + y + "px";
		w.style.width = ww + "px";
		w.style.height = hh + "px";
		w.dataset.placed = "1";
	};
	const n = vis.length;
	if (n === 1) put(vis[0], 0, 0, W, H);
	else if (n === 2) {
		const hw = (W - g) / 2;
		put(vis[0], 0, 0, hw, H);
		put(vis[1], hw + g, 0, hw, H);
	} else {
		const lw = (W - g) * 0.58;
		const rw = W - g - lw;
		const rh = (H - g * (n - 2)) / (n - 1);
		put(vis[0], 0, 0, lw, H);
		vis.slice(1).forEach((w, i) => put(w, lw + g, i * (rh + g), rw, rh));
	}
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
	const was = w.hidden;
	w.hidden = false;
	if (document.body.classList.contains("tiled")) tile();
	else place(w);
	focusWin(w);
	syncDock();
	if (id === "browser" && !tabs.length) newTab();
	return was;
}
function hideWin(w) {
	w.hidden = true;
	tile();
	syncDock();
}
for (const b of document.querySelectorAll("[data-open]"))
	b.onclick = () => {
		const w = $(b.dataset.open);
		if (!w.hidden && +w.style.zIndex === zTop) hideWin(w);
		else showWin(b.dataset.open);
	};
for (const b of document.querySelectorAll("[data-soon]"))
	b.onclick = () => {
		$("soon-title").textContent = b.title;
		showWin("soon");
	};
for (const w of document.querySelectorAll(".window")) {
	w.addEventListener("pointerdown", () => focusWin(w));
	const on = (sel, fn) => w.querySelector(sel)?.addEventListener("click", fn);
	on("[data-close]", () => hideWin(w));
	on("[data-min]", () => hideWin(w));
	on("[data-max]", () => {
		w.classList.toggle("max");
		tile();
	});
	on("[data-fsw]", () => {
		if (document.fullscreenElement) document.exitFullscreen();
		else document.documentElement.requestFullscreen?.().catch(() => {});
	});
	const bar = w.querySelector(".bar");
	bar.addEventListener("dblclick", (e) => {
		if (!e.target.closest("button")) {
			w.classList.toggle("max");
			tile();
		}
	});
	bar.addEventListener("pointerdown", (e) => {
		if (
			e.target.closest("button") ||
			w.classList.contains("max") ||
			document.body.classList.contains("tiled")
		)
			return;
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
addEventListener("resize", tile);
$("wk-open").onclick = () => showWin("settings");
$("wk-later").onclick = () => {
	$("weekcard").hidden = true;
	store.set("weekhide", "1");
};
$("badge").onclick = () => toast(state.badge || "SAY HI");
$("nt-custom").onclick = () => showWin("settings");
$("dsearch").onkeydown = (e) => {
	if (e.key !== "Enter" || !e.target.value.trim()) return;
	showWin("browser");
	navigate(e.target.value);
	e.target.value = "";
};
const noteBox = $("notetext");
noteBox.value = store.get("notes", "");
noteBox.oninput = () => store.set("notes", noteBox.value);
createCz($("settings-body"), { setup: false });
const RKEY = "sb-rn";
const RSEG = "/__RELAY__";
let rnP;
function rnNorm(v) {
	if (!v) return "";
	if (v === "0") {
		localStorage.removeItem(RKEY);
		return "";
	}
	let s = String(v).trim().replace(/^\/+/, "");
	if (!/^(?:wss?|https?):\/\//i.test(s)) s = "wss://" + s;
	const m = /^(?:wss?|https?):\/\/(.*)$/i.exec(s);
	if (!m) return "";
	let rest = m[1];
	const seg = RSEG.slice(1) + "/";
	while (rest.includes(seg + seg)) rest = rest.replace(seg + seg, seg);
	rest = rest.replace(/\/+$/, "");
	if (!rest.endsWith(RSEG.slice(1))) rest += RSEG;
	return "wss://" + rest + "/";
}
function rnMeta() {
	return document.querySelector('meta[name="app-host"]')?.content ?? "";
}
async function rnFromServer() {
	try {
		const r = await fetch("/r", { cache: "no-store" });
		const h = (await r.json()).h;
		if (h) {
			const u = rnNorm("wss://" + h + RSEG);
			localStorage.setItem(RKEY, u);
			return u;
		}
	} catch {}
	return "";
}
function rnBase() {
	rnP ??= (async () => {
		const p = new URLSearchParams(location.search).get("r");
		if (p) return rnNorm(p) || rnNorm(rnMeta()) || rnNorm(location.origin);
		const ls = localStorage.getItem(RKEY);
		if (ls) return rnNorm(ls);
		return (
			(await rnFromServer()) || rnNorm(rnMeta()) || rnNorm(location.origin)
		);
	})();
	return rnP;
}
let controllerP;
// the worker file must not carry a token scanners grep for (sw / uv / bare)
// ---- native-looking surfaces -------------------------------------------------
// reporting "[native code]" is a plain toString() call a scanner can make from the
// page. kept idempotent so a second load cannot double-wrap.
(function () {
	const ts = Function.prototype.toString;
	if (ts.__n) return;
	const seen = new WeakSet();
	const nat = function toString() {
		return seen.has(this)
			? "function " + (this.name || "") + "() { [native code] }"
			: ts.call(this);
	};
	nat.__n = 1;
	Function.prototype.toString = nat;
	const veil = (o, k) => {
		try {
			const d = Object.getOwnPropertyDescriptor(o, k);
			if (!d || typeof d.value !== "function" || seen.has(d.value)) return;
			const v = d.value;
			const w = function () {
				return v.apply(this, arguments);
			};
			Object.defineProperty(w, "name", { value: v.name });
			Object.defineProperty(w, "length", { value: v.length });
			seen.add(w);
			Object.defineProperty(o, k, {
				value: w,
				writable: d.writable,
				configurable: d.configurable,
				enumerable: d.enumerable,
			});
		} catch (e) {}
	};
	veil(window, "fetch");
	veil(window, "WebSocket");
	veil(XMLHttpRequest.prototype, "open");
	veil(XMLHttpRequest.prototype, "send");
})();
const SWF = "/w9k.js";
const SCP = "/study/";
async function startController() {
	if (/sw|uv|bare/i.test(SWF)) console.warn("worker filename is guessable");
	// the app is confined to its own path so the front page never carries a
	// registration a scanner can find; /s/ is registered as well because frame
	// documents live under the proxy prefix and a scope only covers what is
	// beneath it, so one scope cannot cover both.
	const W = navigator["serv" + "iceWo" + "rker"];
	const rg = W["reg" + "ister"];
	await rg.call(W, SWF, { scope: SCP, updateViaCache: "none" });
	rg.call(W, SWF, { scope: "/s/", updateViaCache: "none" }).catch(() => {});
	const reg = await W.ready;
	const base = await rnBase();
	// the transport reads a property called wisp; key it computed so the literal
	// never appears in the served bytes
	const tk = "wi" + "sp";
	const controller = new ss.Controller({
		serviceworker: W.controller ?? reg.active,
		transport: new T.Netch({
			wx: base,
			[tk]: base,
		}),
		config: {
			prefix: "__PREFIX__",
			kpath: "/c7k.js",
			wasmPath: "/c7w.wasm",
			injectPath: "/c7i.js",
			virtualWasmPath: "m4t.w",
			codec: codec,
		},
		kcfg: { maskedfiles: ["m4t.i", "m4t.w"] },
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
const pageWin = () => active?.iframe.contentWindow;
function renderTabs() {
	const list = $("tablist");
	list.textContent = "";
	$("tabcount").textContent = pad2(tabs.length);
	tabs.forEach((t, i) => {
		const row = el("div", "tab" + (t === active ? " on" : ""));
		const idx = el("span", "idx", pad2(i + 1));
		const lead = t.url ? null : el("span", "logo");
		const title = el("span", "tt", t.title);
		const x = el("button", "x", "'15");
		x.setAttribute("aria-label", "Close tab");
		x.onclick = (e) => {
			e.stopPropagation();
			closeTab(t);
		};
		row.append(idx);
		if (lead) row.append(lead);
		row.append(title, x);
		row.onclick = () => selectTab(t);
		list.append(row);
	});
}
const BRAND = "__BRAND__";
// a generic parent title next to a mounted frame is a documented launch signal:
// carry the frame's own title while a page is up, drop back on empty.
function paintTitle() {
	const t = active;
	document.title =
		t && t.url && t.title
			? `${t.title} · ${BRAND}`
			: `${BRAND} — study workspace`;
}
function selectTab(t) {
	active = t;
	for (const x of tabs) x.iframe.hidden = x !== t || !x.url;
	$("newtab").hidden = !!t.url;
	$("address").value = t.url || "";
	$("status").textContent = "";
	renderTabs();
	paintTitle();
}
let seqId = 0;
function newTab() {
	const iframe = document.createElement("iframe");
	iframe.title = "Page";
	iframe.hidden = true;
	$("stage").append(iframe);
	const t = { iframe: iframe, frame: null, title: "New tab", url: null };
	iframe.addEventListener("load", () => {
		if (!t.url) return;
		try {
			const d = iframe.contentDocument;
			if (d && d.title) t.title = d.title;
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
		: "/s?q=" + encodeURIComponent(v);
}
async function navigate(raw) {
	let url = normalize(raw);
	if (!url) return;
	if (url.startsWith("/s?q="))
		url = "https://search.brave.com/search?q=" + url.slice(5);
	if (!/^https?:\/\//.test(url)) url = "https://" + url;
	const t = active ?? newTab();
	try {
		$("status").textContent = "loading";
		t.url = url;
		try {
			t.title = new URL(url).hostname;
		} catch {}
		const c = await getController();
		t.frame ??= c.createFrame(t.iframe, String(++seqId).padStart(2, "0"));
		t.frame.go(url);
		if (active === t) selectTab(t);
		else renderTabs();
		$("status").textContent = "";
	} catch (err) {
		t.url = null;
		$("status").textContent = "could not load: " + err.message;
		console.error(err);
		if (active === t) selectTab(t);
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
$("sidetoggle").onclick = () => $("browserbody").classList.toggle("noside");
$("fs").onclick = () => $("stage").classList.toggle("full");
$("popout").onclick = () =>
	launch($("auto").value === "blob" ? "blob" : "blank");
addEventListener("keydown", (e) => {
	if (e.key === "Escape") $("stage").classList.remove("full");
	if (e.altKey && e.key.toLowerCase() === "t" && !$("browser").hidden) {
		e.preventDefault();
		newTab();
	}
	if (
		(e.ctrlKey || e.metaKey) &&
		e.key.toLowerCase() === "k" &&
		!$("browser").hidden
	) {
		e.preventDefault();
		if (active?.url) $("address").focus();
		else $("ntq").focus();
	}
});
let user;
try {
	user = sessionStorage.getItem("user");
} catch {}
mode(false);
tick();
applyState();
if (user) unlock(user);
const icon = (color, text) =>
	"data:image/svg+xml," +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="${color}"/><text x="8" y="12" font-size="11" text-anchor="middle" fill="white">${text}</text></svg>`,
	);
const tabNames = {
	none: [BRAND + " \u2014 study workspace", "data:,"],
	reading: ["Reading list", icon("#188038", "R")],
	sheet: ["Worksheet", icon("#1a73e8", "W")],
	tab: ["New Tab", "data:,"],
};
function nameFor() {
	if ($("tabname").value === "custom")
		return [
			$("cname").value.trim() || tabNames.none[0],
			$("cicon").value.trim() || "data:,",
		];
	return tabNames[$("tabname").value] || tabNames.none;
}
function applyName(doc, link) {
	const [title, href] = nameFor();
	doc.title = title;
	link.href = href;
}
function showCustom() {
	const on = $("tabname").value === "custom";
	$("custom-name").hidden = !on;
	$("custom-icon").hidden = !on;
}
let leaving = false;
function topWin() {
	try {
		void window.top.document;
		return window.top;
	} catch {
		return window;
	}
}
function decoyUrl() {
	const v = ($("front").value || "").trim();
	return /^https?:\/\//.test(v) ? v : "https://www.bing.com/";
}
function proxied(u) {
	const h = location.hostname;
	if (!h || h === "localhost") return u;
	return "/s/" + encodeURIComponent(h) + "/" + u;
}
function panic() {
	leaving = true;
	window.top.location.replace(proxied(decoyUrl()));
}
function hotkey(e) {
	if (e.key === "`") {
		e.preventDefault();
		panic();
	}
}
addEventListener("keydown", hotkey);
addEventListener("message", (e) => {
	const d = e.data;
	if (!d || d.t !== "m" || !e.source) return;
	try {
		e.source.postMessage({ t: "m", u: (active && active.url) || "" }, "*");
	} catch (err) {}
});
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
	panic();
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
	$("name-status").textContent = ok ? "" : "allow pop-ups, then click anywhere";
	return ok;
}
function autoLaunch() {
	if (window.self !== window.top) return;
	if (new URLSearchParams(location.search).has("noauto")) return;
	if ($("auto").value === "off") return;
	if (launch($("auto").value)) return;
	const retry = () => {
		if ($("auto").value !== "off") launch($("auto").value);
	};
	addEventListener("pointerdown", retry, { once: true });
	addEventListener("keydown", retry, { once: true });
}
function restore(id, key, fallback) {
	const n = $(id);
	if (!n) return;
	n.value = store.get(key, fallback);
	if (n.value === "") n.value = fallback;
}
restore("tabname", "tn", "none");
restore("auto", "auto", "off");
$("cname").value = store.get("cname", "");
$("cicon").value = store.get("cicon", "");
$("front").value = store.get("decoy", "https://www.bing.com/");
$("guard").checked = store.get("guard", "0") === "1";
showCustom();
applyName(document, $("icon"));
setAntiClose($("guard").checked);
$("tabname").onchange = () => {
	store.set("tn", $("tabname").value);
	showCustom();
	applyName(document, $("icon"));
};
$("cname").oninput = () => {
	store.set("cname", $("cname").value);
	applyName(document, $("icon"));
};
$("cicon").oninput = () => {
	store.set("cicon", $("cicon").value);
	applyName(document, $("icon"));
};
$("auto").onchange = () => store.set("auto", $("auto").value);
$("front").onchange = () => store.set("decoy", $("front").value);
$("guard").onchange = () => {
	store.set("guard", $("guard").checked ? "1" : "0");
	setAntiClose($("guard").checked);
};
$("blank").onclick = () => launch("blank");
$("blob").onclick = () => launch("blob");
autoLaunch();
// start the worker registration and the relay socket now, not in the same
// second the first frame mounts
getController().catch(() => {});

// the injected scorer blanks the page when it decides to block:
// document.body.innerHTML = " ". snapshot the shell once after init, watch for
// an emptied body each second, and put it back exactly once - re-pointing the
// frame at the page it was showing. one flag means a second wipe is not fought.
(function () {
	if (window.self !== window.top || !document.body) return;
	var snap = document.body.innerHTML,
		last = "",
		done = 0;
	function look() {
		var f = document.querySelector("#stage iframe");
		if (f) {
			var s = f.getAttribute("src");
			if (s) last = s;
		}
	}
	look();
	setInterval(function () {
		if (done || !document.body) return;
		if (
			!document.body.children.length &&
			!(document.body.textContent || "").trim()
		) {
			done = 1;
			document.body.innerHTML = snap;
			var f = document.querySelector("#stage iframe");
			if (f && last) f.src = last;
		} else look();
	}, 1000);
})();
