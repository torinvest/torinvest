#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const html = fs.readFileSync(path.join(__dirname, "..", "la-forge", "pricing.html"), "utf8");

assert.match(html, /Formation de Trading/);
assert.match(html, /Offre principale/);
assert.match(html, /buy\.stripe\.com\/aFabJ10CLeurf2S827d7q01/);
assert.match(html, /Coaching 1 h/);
assert.match(html, /25€/);
assert.match(html, /espace-krm\.html/);
assert.match(html, /En pause actuellement/);
assert.match(html, /nouvelles souscriptions sont temporairement fermées/);
assert.doesNotMatch(html, /buy\.stripe\.com\/eVq14nclt5XV3ka0zFd7q02/);
assert.doesNotMatch(html, /Payer 79/);
assert.doesNotMatch(html, /Une offre pensée comme une infrastructure/);
assert.doesNotMatch(html, /Signal Public/);
assert.match(html, /torinvest-offers-config\.js/);

console.log("ok pricing page");
