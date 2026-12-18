#!/usr/bin/env bash
set -euo pipefail

# render ships a system rustup under /usr/local that is read-only, so keep
# our own rustup and cargo in $HOME and put them first on the path
export RUSTUP_HOME="$HOME/.rustup"
export CARGO_HOME="$HOME/.cargo"
export PATH="$CARGO_HOME/bin:$HOME/.npm-global/bin:$PWD/.binaryen/bin:$PATH"

[ -x "$CARGO_HOME/bin/rustup" ] || curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --no-modify-path --default-toolchain none
rustup toolchain install nightly --component rust-src --target wasm32-unknown-unknown

command -v wasm-bindgen >/dev/null || cargo install wasm-bindgen-cli --version 0.2.105
command -v wasm-snip >/dev/null || cargo install --git https://github.com/r58Playz/wasm-snip

mkdir -p .binaryen
curl -sSfL https://github.com/WebAssembly/binaryen/releases/download/version_123/binaryen-version_123-x86_64-linux.tar.gz | tar xz -C .binaryen --strip-components=1

# bufferutil is an optional native speedup for ws and render has no node-gyp,
# so skip building it (ws falls back to plain js on its own)
sed -i 's/^\(\s*\)bufferutil: true/\1bufferutil: false/' pnpm-workspace.yaml

npm install -g pnpm@12.17.0 --prefix "$HOME/.npm-global"
pnpm install --no-frozen-lockfile
RELEASE=1 ./cv build --yes
node dename.mjs
