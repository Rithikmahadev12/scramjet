"use strict";

const { resolve } = require("node:path");

const sablePath = resolve(__dirname, "..", "dist");

exports.sablePath = sablePath;
