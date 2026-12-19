// Decides whether a visitor looks like an automated crawler / datacenter host
// rather than a person on a school or home connection.
// Used by /pc so the decoy page can keep robots on the study site.

import { reverse } from "node:dns/promises";

// Filter vendors and CDNs crawl from their own networks; these suffixes are the
// highest-precision signal there is, so they are checked first.
const DC_SUFFIX = [
	"lightspeedsystems.com",
	"lightspeedcloud.com",
	"lightspeed-systems.com",
	"securly.com",
	"goguardian.com",
	"contentkeeper.com",
	"zscaler.com",
	"zscaler.net",
	"netskope.com",
	"iboss.com",
	"linewize.net",
	"linewize.com",
	"smoothwall.com",
	"sophos.com",
	"fortiguard.com",
	"forcepoint.com",
	"barracuda.com",
	"amazonaws.com",
	"compute.amazonaws.com",
	"googleusercontent.com",
	"googlebot.com",
	"google.com",
	"search.msn.com",
	"azure.com",
	"cloudapp.net",
	"cloudapp.azure.com",
	"azurewebsites.net",
	"digitalocean.com",
	"linode.com",
	"vultr.com",
	"hetzner.com",
	"your-server.de",
	"contabo.net",
	"ovh.net",
	"ovhcloud.com",
	"scaleway.com",
	"choopa.com",
	"m247.com",
	"datacamp.co.uk",
	"leaseweb.com",
	"colocrossing.com",
	"constant.com",
	"oraclecloud.com",
	"dreamhost.com",
	"servetheworld.net",
	"hostinger.com",
	"ionos.com",
	"1and1.com",
	"upcloud.com",
	"greenhost.net",
	"fly.io",
	"render.com",
	"railway.app",
];

// Crawler user agents. Covers the search engines, the SEO suites and the
// headless Chrome builds that synthetic monitors run.
const CRAWLER_UA =
	/googlebot|google-inspectiontool|adsbot-google|mediapartners-google|bingbot|bingpreview|yandex(bot|images)?|duckduckbot|baiduspider|applebot|slurp|sogou|exabot|petalbot|bytespider|seznambot|mj12bot|ahrefs|semrush|dotbot|screaming ?frog|sitebulb|gtmetrix|lighthouse|pagespeed|pingdom|uptimerobot|statuscake|better ?uptime|headlesschrome|headless ?chrome|phantomjs|ptst|chrome-lighthouse|python-requests|python-urllib|aiohttp|httpx|node-fetch|axios\/|go-http-client|curl\/|wget\/|libwww|java\/|apache-httpclient|okhttp|postmanruntime|insomnia/i;

// Known crawler networks. Narrow and stable, so they stay hardcoded.
const CRAWLER_NETS = [
	["66.249.64.0", 19], // Googlebot
	["40.77.167.0", 24], // Bingbot
	["157.55.39.0", 24], // Bingbot
	["207.46.0.0", 16], // Bing
	["13.66.139.0", 24], // Bing
	["20.191.45.0", 24], // Bing
	["151.101.0.0", 16], // Fastly
	["34.64.0.0", 10], // GCP
	["34.96.0.0", 12], // GCP
	["35.184.0.0", 13], // GCP
	["52.0.0.0", 8], // AWS
	["54.0.0.0", 8], // AWS
];

const trie = [];
for (const [ip, bits] of CRAWLER_NETS) {
	const o = ip.split(".").map(Number);
	trie.push({
		n: ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3],
		b: bits,
	});
}

const ip4 = (s) => {
	const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
	if (!m) return null;
	let n = 0;
	for (let i = 1; i <= 4; i++) {
		const o = +m[i];
		if (o > 255) return null;
		n = n * 256 + o;
	}
	return n >>> 0;
};

const inNet = (n) =>
	trie.some(({ n: base, b }) => {
		const mask = b === 0 ? 0 : (0xffffffff << (32 - b)) >>> 0;
		return (n & mask) >>> 0 === (base & mask) >>> 0;
	});

// Private, loopback and link-local. Render's own health checks land here.
const isPrivate = (s) =>
	/^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd])/.test(
		s,
	);

// The address the CDN/Render saw. First XFF hop is the visitor.
export const clientIp = (req) =>
	(String(req.headers["x-forwarded-for"] ?? "").split(",")[0] || "").trim() ||
	(req.socket?.remoteAddress ?? "").replace(/^::ffff:/, "");

const withTimeout = (p, ms) =>
	Promise.race([p, new Promise((r) => setTimeout(() => r([]), ms))]);

export async function classifyIp(ip, ua = "") {
	if (!ip || isPrivate(ip)) return 0;

	if (CRAWLER_UA.test(ua)) return 1;

	const n = ip4(ip);
	if (n !== null && inNet(n)) return 1;

	try {
		const names = await withTimeout(reverse(ip), 1500);
		for (const name of names) {
			const low = name.toLowerCase();
			if (low.includes("lightspeed") || low.includes("contentkeeper")) return 1;
			if (DC_SUFFIX.some((s) => low.endsWith("." + s) || low === s)) return 1;
			if (/^(ec2|ip|host|static|vps|srv|server|node)[-.0-9]/.test(low)) {
				if (!low.includes("broadband") && !low.includes("dynamic")) return 1;
			}
		}
	} catch {}

	return 0;
}
