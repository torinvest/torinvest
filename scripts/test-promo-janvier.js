#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const home = read("index.html");
assert.match(home, /Formation à 499/);
assert.match(home, /699/);
assert.doesNotMatch(home, /Cadeau de Noël/);
assert.doesNotMatch(home, /349 €\/an/);

const pricing = read("la-forge/pricing.html");
assert.match(pricing, /499€/);
assert.match(pricing, /699€/);
assert.match(pricing, /Promo janvier 2027/);

const news = read("actualites.html");
assert.match(news, /Formation La Forge à 499/);

console.log("ok promo janvier");
