<h1 align="center">K</h1>
<div align="center">
  <img src="assets/k.png" height="200" />
</div>

<div align="center">
  <a href="https://www.npmjs.com/package/@mercuryworkshop/ionjet"><img src="https://img.shields.io/npm/v/@mercuryworkshop/ionjet.svg?maxAge=3600" alt="npm version" /></a>
  <img src="https://img.shields.io/github/issues/m/k?style=flat&color=orange" />
  <img src="https://img.shields.io/github/stars/m/k?style=flat&color=orange" />
</div>

---

K is an experimental interception-based web relay designed to evade internet censorship and bypass arbitrary browser restrictions.<br><br>
K allows you to sandbox arbitrary web content, bypass CORS restrictions on loading websites, and instrument and debug websites inside the browser itself. This is accomplished through a combination of interception, rewriting, and sandboxing techniques. You can learn more about the technical details <a href="https://developer.puter.com/blog/how-I-ported-the-web-to-the-web/"><strong>here</strong></a>.<br><br>

<div align="center">
 <a href="https://github.com/m/k/wiki">Documentation</a> | <a href="https://k.m.shop">Playground</a> | <a href="https://discord.gg/tmApqGqfX2">Discord</a>
</div>

## Supported Sites

Some popular websites supported by K include:

- [Google](https://google.com)
- [YouTube](https://youtube.com)
- [Instagram](https://instagram.com)
- [ChatGPT](https://chatgpt.com)
- [Reddit](https://reddit.com)
- [Twitter](https://twitter.com)
- [Discord](https://discord.com)
- [Spotify](https://spotify.com)
- [GeForce NOW](https://play.geforcenow.com/)
- [now.gg](https://now.gg)

## Development

### Dependencies

- Recent versions of `node.js` and `pnpm`
- `rustup`
- `wasm-bindgen`
- [Binaryen's `wasm-opt`](https://github.com/WebAssembly/binaryen)
- [this `wasm-snip` fork](https://github.com/r58Playz/wasm-snip)

#### Building

- Clone the repository with `git clone --recursive https://github.com/m/k`
- Build all packages with `./cv build` (`.\cv.ps1` on Windows). This installs the
  dependencies, offers to install the Rust tools above through Cargo, and
  only rebuilds what has changed. `./cv build wasm` builds just the rewriter.

### Running K Locally

You can run the K dev server by running the following command at the repository root:

```sh
./cv dev
```

The demo page for K should now be running at <http://localhost:4141> and should rebuild upon a file being changed, excluding the rewriter.
