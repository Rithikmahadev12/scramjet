import { basicTest } from "../testcommon.ts";

// client.Relay / client.Trap stacking on one member, over and alongside
// client.Intercept. An embedder has the whole client, so these run from the
// page with it.
const client = `const c = window[Symbol.for("ionjet client global")];`;

export default [
	basicTest({
		name: "client-layers-order",
		ionjetOnly: true,
		js: `
  ${client}
  const log = [];
  c.Relay("Document.prototype.createComment", { apply() { log.push("inner"); } });
  c.Relay("Document.prototype.createComment", { apply() { log.push("outer"); } });
  const node = document.createComment("x");
  assertEqual(log.join(","), "outer,inner", "latest is outermost");
  assertEqual(node.data, "x", "falls through to the native");
`,
	}),
	basicTest({
		name: "client-layers-fn-and-next",
		ionjetOnly: true,
		js: `
  ${client}
  c.Relay("Document.prototype.createComment", {
    apply(ctx) { ctx.args[0] = "inner:" + ctx.args[0]; },
  });
  c.Relay("Document.prototype.createComment", {
    apply(ctx) {
      const viaNext = ctx.next(ctx.this, ["a"]);
      const viaFn = Reflect.apply(ctx.fn, ctx.this, ["b"]);
      ctx.return([viaNext.data, viaFn.data]);
    },
  });
  const r = document.createComment("z");
  assertEqual(r.join(","), "inner:a,b", "next runs the layers under, fn is the native");
`,
	}),
	basicTest({
		name: "client-layers-call-chains",
		ionjetOnly: true,
		js: `
  ${client}
  c.Relay("Document.prototype.createComment", {
    apply(ctx) { ctx.return(ctx.call().data + "!"); },
  });
  c.Relay("Document.prototype.createComment", {
    apply(ctx) { ctx.return(ctx.call() + "?"); },
  });
  assertEqual(document.createComment("x"), "x!?");
`,
	}),
	basicTest({
		name: "client-layers-same-handler-once",
		ionjetOnly: true,
		js: `
  ${client}
  let n = 0;
  const h = { apply() { n++; } };
  c.Relay("Document.prototype.createComment", h);
  c.Relay("Document.prototype.createComment", h);
  document.createComment("x");
  assertEqual(n, 1, "one handler object is one layer");
`,
	}),
	basicTest({
		name: "client-layers-over-intercept",
		ionjetOnly: true,
		js: `
  ${client}
  // EventTarget.prototype.addEventListener belongs to shared/event.ts's
  // Intercept, which used to make a second patch get skipped outright
  let seen = [];
  c.Relay("EventTarget.prototype.addEventListener", {
    apply(ctx) { seen.push([typeof ctx.args[0], !!ctx.this && ctx.this.document === document]); },
  });
  new EventTarget().addEventListener(5, () => {});
  addEventListener("rvlayers", () => {});
  assertEqual(JSON.stringify(seen), JSON.stringify([["string", false], ["string", true]]),
    "wrapper runs, after the binding converted the arguments and substituted the global");

  let fired = 0;
  const t = new EventTarget();
  t.addEventListener("go", () => fired++);
  t.dispatchEvent(new Event("go"));
  assertEqual(fired, 1, "Intercept's implementation still runs underneath");
`,
	}),
	basicTest({
		name: "client-layers-identity",
		ionjetOnly: true,
		js: `
  ${client}
  const before = EventTarget.prototype.addEventListener;
  let hit = 0;
  c.Relay("EventTarget.prototype.addEventListener", { apply() { hit++; } });
  c.Relay("EventTarget.prototype.addEventListener", { apply() { hit++; } });
  assert(EventTarget.prototype.addEventListener === before, "layering never replaces the member");
  before.call(new EventTarget(), "x", () => {});
  assertEqual(hit, 2, "a reference taken earlier reaches later layers");
  assertEqual(
    Function.prototype.toString.call(before),
    "function addEventListener() { [native code] }",
    "one unrelay hop to the native"
  );
  assert(Function.prototype.constructor === Function, "Function.prototype.constructor");
  assert(Request.prototype.constructor === Request, "Request.prototype.constructor");
`,
	}),
	basicTest({
		name: "client-layers-construct-over-intercept",
		ionjetOnly: true,
		js: `
  ${client}
  const log = [];
  c.Relay("Request", { construct(ctx) { log.push(ctx.args.length); } });
  const r = new Request("https://example.com/");
  assert(r instanceof Request, "instance");
  class Sub extends Request {}
  assert(new Sub("https://example.com/") instanceof Sub, "subclass keeps its newTarget");
  assertEqual(log.join(","), "1,1");
`,
	}),
	basicTest({
		name: "client-layers-trap-stack",
		ionjetOnly: true,
		js: `
  ${client}
  c.Trap("Node.prototype.textContent", { get(ctx) { return "[" + ctx.get() + "]"; } });
  c.Trap("Node.prototype.textContent", { get(ctx) { return "(" + ctx.get() + ")"; } });
  const d = document.createElement("div");
  d.textContent = "hi";
  assertEqual(d.textContent, "([hi])");
  const desc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
  assertEqual(typeof desc.set, "function", "untrapped half is still there");
`,
	}),
	basicTest({
		name: "client-layers-intercept-closed-after-hook",
		ionjetOnly: true,
		js: `
  ${client}
  let threw = false;
  try {
    c.Intercept(class extends EventTarget {});
  } catch {
    threw = true;
  }
  assert(threw, "Intercept after hook throws");
`,
	}),

	// a later layer must not drop a page wrapper installed in between
	basicTest({
		name: "client-layers-page-wrapper-survives-new-layer",
		ionjetOnly: true,
		js: `
			const client = window[Symbol.for("ionjet client global")];
			let page = 0, layer = 0;
			const saved = EventTarget.prototype.addEventListener;
			EventTarget.prototype.addEventListener = function (...args) { page++; return saved.apply(this, args); };
			client.Relay("EventTarget.prototype.addEventListener", { apply(ctx) { layer++; } });
			document.body.addEventListener("x", () => {});
			assertEqual(JSON.stringify([page, layer]), "[1,1]", "both the page wrapper and the new layer ran");
		`,
	}),
	// Relay and Trap took an array of names in the v2 API
	basicTest({
		name: "client-layers-relay-array-names",
		ionjetOnly: true,
		js: `
			const client = window[Symbol.for("ionjet client global")];
			let hits = 0;
			try {
				client.Relay(["History.prototype.pushState", "History.prototype.replaceState"], { apply(ctx) { hits++; } });
			} catch (e) {}
			history.pushState(null, "");
			history.replaceState(null, "");
			assertEqual(hits, 2, "one handler for both names");
		`,
	}),
	// an embedder's layer installed before hook() on a static that core
	// also intercepts must not make core's static super call recurse
	basicTest({
		name: "client-layers-static-relay-before-hook",
		ionjetOnly: true,
		js: `
			const SJ = Symbol.for("ionjet client global");
			const parentClient = window[SJ];
			const f = document.createElement("iframe");
			document.body.appendChild(f);
			const w = window[0];
			assertEqual(SJ in w, false, "the child is not hooked yet");
			let ran = 0;
			const c = new parentClient.constructor(w, parentClient.init);
			c.Relay("URL.createObjectURL", { apply(ctx) { ran++; } });
			c.hook();
			let url, err;
			try { url = w.URL.createObjectURL(new w.Blob(["x"])); } catch (e) { err = String(e); }
			assertEqual(err, undefined, "createObjectURL threw");
			assertEqual(typeof url === "string" && url.startsWith("blob:"), true, "a blob URL");
			assertEqual(ran, 1, "the embedder's layer ran once");
		`,
	}),
];
