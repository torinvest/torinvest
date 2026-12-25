#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "../app-shells/dashboard.html"), "utf8");
const js = fs.readFileSync(path.join(__dirname, "../../../la-forge/js/forge-dashboard.js"), "utf8");
[
  "course-access",
  "crypto-access",
  "quant-access",
  "journal-access",
  "desk-access",
  "live-access",
  "dash-cats",
  "dash-tape-track",
  "forge-dashboard.js",
].forEach((needle) => assert.ok(html.includes(needle), needle));
assert.ok(js.includes("formations"));
assert.ok(js.includes("/api/desk/cockpit"));
assert.ok(js.includes("Tokyo"));
console.log("test-dashboard-categories ok");
