#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "la-forge/js/auth.js"), "utf8");
const login = fs.readFileSync(path.join(root, "deploy/vps/app-shells/login.html"), "utf8");

assert.match(auth, /Clique sur Continuer/);
assert.doesNotMatch(auth, /window\.location\.replace\(dest\)/);
assert.match(auth, /loginForm\.addEventListener\("submit"/);
assert.match(login, /auth\.js\?v=loginhold1/);
assert.match(login, /id="login-form"/);

console.log("ok login hold");
