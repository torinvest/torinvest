#!/usr/bin/env node
"use strict";

var assert = require("assert");
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var root = path.join(__dirname, "..");
var results = [];

function test(name, fn) {
  try { fn(); results.push({ name: name, ok: true }); }
  catch (e) { results.push({ name: name, ok: false, error: e.message }); }
}

test("la page publique reste philosophique et n’expose pas le setup", function () {
  var html = fs.readFileSync(path.join(root, "philosophie.html"), "utf8");
  assert.ok(html.indexOf("Chez Torinvest, nous considérons les marchés financiers") !== -1);
  assert.ok(html.indexOf("Trader macro-discrétionnaire multi-actifs") !== -1);
  assert.ok(html.indexOf("Les sept principes fondateurs") !== -1);
  assert.ok(html.indexOf("La force d’un esprit libre.") !== -1);
  assert.ok(html.indexOf("Découvrir l’écosystème de formation") !== -1);
  assert.ok(html.indexOf("MLF-01") === -1);
  assert.ok(html.indexOf("Liquidity Sweep") === -1);
  assert.ok(html.indexOf("forge-emblem.png") !== -1);
  var home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(home.indexOf('href="/philosophie.html">Notre philosophie</a>') !== -1);
  var dash = fs.readFileSync(path.join(root, "deploy/vps/app-shells/dashboard.html"), "utf8");
  assert.ok(dash.indexOf('href="/mlf/index.html">Macro Liquidity Framework</a>') !== -1);
  assert.ok(dash.indexOf("forge-brand.js?v=bandeau1") !== -1);
  assert.ok(html.indexOf("Real Yield Gold Bias") !== -1);
  assert.ok(html.indexOf("Non publié") !== -1);
});

test("le manuel membre a dix phases, le setup et des poids à 100", function () {
  var g = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, "la-forge/js/mlf-content.js"), "utf8"), { window: g });
  assert.strictEqual(g.MLF_CONTENT.phases.length, 10);
  assert.strictEqual(g.MLF_CONTENT.setup.id, "MLF-01");
  assert.strictEqual(g.MLF_CONTENT.gates.length, 7);
  var sum = g.MLF_CONTENT.weights.reduce(function (a, w) { return a + w.weight; }, 0);
  assert.strictEqual(sum, 100);
  assert.ok(g.MLF_CONTENT.setup.trigger.indexOf("À valider") !== -1);
});

test("l’espace membre est Premium et le contenu n’est pas public", function () {
  var shell = fs.readFileSync(path.join(root, "deploy/vps/app-shells/mlf/index.html"), "utf8");
  var mw = fs.readFileSync(path.join(root, "deploy/vps/formation-server/middleware-require-subscribed.js"), "utf8");
  var js = fs.readFileSync(path.join(root, "la-forge/js/forge-mlf.js"), "utf8");
  assert.ok(shell.indexOf("requirePremium: true") !== -1);
  assert.ok(mw.indexOf('"/mlf/"') !== -1);
  assert.ok(mw.indexOf('"/js/mlf-content.js"') !== -1);
  assert.ok(js.indexOf("Invalidé") !== -1);
  assert.ok(js.indexOf("probabilité de réussite") !== -1);
  assert.ok(js.indexOf("Aucun trade enregistré") !== -1);
  assert.ok(js.indexOf("mlf-rail") !== -1);
  assert.ok(js.indexOf("mlf-flow") !== -1);
  assert.ok(js.indexOf("mlf-schema") !== -1);
  assert.ok(js.indexOf("phaseSchema") !== -1);
  assert.ok(js.indexOf("data-board") !== -1);
  var css = fs.readFileSync(path.join(root, "la-forge/css/forge-mlf.css"), "utf8");
  assert.ok(css.indexOf("mlf-rise") !== -1);
  assert.ok(css.indexOf("mlf-schema") !== -1);
  assert.ok(css.indexOf("mlf-flowline") !== -1);
  assert.ok(shell.indexOf("forge-mlf.js?v=3") !== -1);
  assert.ok(shell.indexOf("forge-mlf.css?v=3") !== -1);
});

var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) {
  console.log((r.ok ? "PASS" : "FAIL") + " — " + r.name + (r.error ? " :: " + r.error : ""));
});
console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed");
process.exit(failed.length ? 1 : 0);
