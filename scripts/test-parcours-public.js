#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const parcours = read("parcours.html");
assert.match(parcours, /Je découvre/);
assert.match(parcours, /Je rejoins la formation/);
assert.match(parcours, /Je suis déjà membre/);
assert.match(parcours, /buy\.stripe\.com\/aFa28r4T10DB8Eu2HNd7q04/);
assert.match(parcours, /login\.html\?next=\/start\.html/);

const formation = read("formation.html");
assert.match(formation, /buy\.stripe\.com\/aFa28r4T10DB8Eu2HNd7q04/);
assert.match(formation, /\/la-forge\//);
assert.doesNotMatch(formation, /data-member-required="1"/);

const home = read("index.html");
assert.match(home, /href="\/parcours\.html"/);
assert.match(home, /Trois chemins/);
assert.match(home, /href="\/philosophie\.html">Notre philosophie<\/a>/);

const login = read("deploy/vps/app-shells/login.html");
assert.match(login, /Voir les tarifs/);
assert.doesNotMatch(login, /Liste d'attente/);

const start = read("deploy/vps/app-shells/start.html");
assert.match(start, /Aujourd’hui, fais seulement ça/);
assert.match(start, /\/course\/index\.html/);

const redirects = read("_redirects");
assert.match(redirects, /\/parcours\s+\/parcours\.html\s+200/);

console.log("ok parcours public");
