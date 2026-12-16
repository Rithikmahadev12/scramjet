#!/usr/bin/env bash
set -euo pipefail

# tools go in $HOME because the system folders are not writable
export PATH="$HOME/.cargo/bin:$HOME/.npm-global/bin:$PWD/.binaryen/bin:$PATH"

command -v rustup >/dev/null || curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --default-toolchain none
rustup toolchain install nightly --component rust-src --target wasm32-unknown-unknown

command -v wasm-bindgen >/dev/null || cargo install wasm-bindgen-cli --version 0.2.105
command -v wasm-snip >/dev/null || cargo install --git https://github.com/r58Playz/wasm-snip

mkdir -p .binaryen
curl -sSfL https://github.com/WebAssembly/binaryen/releases/download/version_123/binaryen-version_123-x86_64-linux.tar.gz | tar xz -C .binaryen --strip-components=1

npm install -g pnpm@12.17.0 --prefix "$HOME/.npm-global"
pnpm install --frozen-lockfile
RELEASE=1 ./cv build --yes
