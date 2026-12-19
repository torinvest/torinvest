#!/usr/bin/env node
"use strict";

var assert = require("assert");
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var root = path.join(__dirname, "..");
var results = [];

function test(name, fn) {
  try {
    fn();
    results.push({ name: name, ok: true });
  } catch (e) {
    results.push({ name: name, ok: false, error: e.message });
  }
}

function load(file) {
  var g = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, file), "utf8"), { window: g, globalThis: g });
  return g;
}

test("une seule étude publiée, sans brouillon", function () {
  var cat = load("la-forge/js/etudes-data.js").TORINVEST_ETUDES;
  assert.strictEqual(cat.etudes.length, 1);
  assert.strictEqual(cat.etudes[0].statut, "publie");
  assert.strictEqual(cat.etudes[0].slug, "les-limites-a-la-croissance-rapport-meadows");
  assert.ok(JSON.stringify(cat).indexOf("brouillon") === -1);
  assert.strictEqual(cat.categories.join("|"), "Macroéconomie");
});

test("le cours Meadows garde texte, visuels, exercices, quiz et sources", function () {
  var md = fs.readFileSync(path.join(root, "docs/etudes/sources/Cours_Rapport_Meadows.md"), "utf8");
  var study = load("la-forge/js/etudes-data.js").TORINVEST_ETUDES.etudes[0];
  var blob = JSON.stringify(study);
  [
    "Nous apprenons habituellement à lire la croissance",
    "100 × (1,02)^t",
    "World3 est un modèle informatique",
    "BAU2",
    "corrigendum",
    "découplage absolu",
    "quelles hypothèses déterminent la trajectoire"
  ].forEach(function (phrase) {
    assert.ok(md.indexOf(phrase) !== -1, "source " + phrase);
    assert.ok(blob.indexOf(phrase) !== -1, "donnée " + phrase);
  });
  var figures = 0;
  study.sections.forEach(function (section) {
    section.blocks.forEach(function (block) {
      if (block.type === "figure") figures += 1;
    });
  });
  assert.strictEqual(figures, 6);
  assert.strictEqual(study.exercices.length, 5);
  assert.strictEqual(study.corrections.length, 5);
  assert.strictEqual(study.quiz.length, 8);
  assert.strictEqual(study.quiz.map(function (q) { return q.answer; }).join(""), "BABBABAB");
  assert.strictEqual(study.sources.length, 8);
  assert.ok(study.sources[4].doi === "10.1111/jiec.13084");
  assert.ok(study.sources[6].dois.indexOf("10.1111/jiec.13442") !== -1);
  assert.ok(study.sources[6].dois.indexOf("10.1111/jiec.70042") !== -1);
  [
    "01-les-limites-a-la-croissance.png",
    "02-origines-du-rapport.png",
    "03-comprendre-world3.png",
    "04-boucles-de-retroaction.png",
    "05-trois-experiences-world3.png",
    "06-verifications-et-critiques.png"
  ].forEach(function (name) {
    assert.ok(fs.existsSync(path.join(root, "la-forge/img/etudes/meadows", name)), name);
  });
});

test("les pages, la navigation et le gate Premium sont branchés", function () {
  var index = fs.readFileSync(path.join(root, "deploy/vps/app-shells/etudes/index.html"), "utf8");
  var detail = fs.readFileSync(path.join(root, "deploy/vps/app-shells/etudes/etude.html"), "utf8");
  var js = fs.readFileSync(path.join(root, "la-forge/js/forge-etudes.js"), "utf8");
  var mw = fs.readFileSync(path.join(root, "deploy/vps/formation-server/middleware-require-subscribed.js"), "utf8");
  var brand = fs.readFileSync(path.join(root, "la-forge/js/forge-brand.js"), "utf8");
  var dash = fs.readFileSync(path.join(root, "deploy/vps/app-shells/dashboard.html"), "utf8");
  var pull = fs.readFileSync(path.join(root, "deploy/vps/pull-forge-all.sh"), "utf8");
  var assets = fs.readFileSync(path.join(root, "deploy/vps/pull-forge-assets.sh"), "utf8");
  assert.ok(index.indexOf("requirePremium: true") !== -1);
  assert.ok(detail.indexOf("bootEtudesDetail") !== -1);
  assert.ok(index.indexOf("Les Études Torinvest") !== -1);
  assert.ok(js.indexOf("Aucune étude ne correspond") !== -1);
  assert.ok(js.indexOf("Valider le quiz") !== -1);
  assert.ok(js.indexOf("noopener noreferrer") !== -1);
  assert.ok(mw.indexOf('"/etudes/"') !== -1);
  assert.ok(mw.indexOf('"/js/etudes-data.js"') !== -1);
  assert.ok(mw.indexOf('"/img/etudes/"') !== -1);
  assert.ok(brand.indexOf("/etudes/index.html") !== -1);
  assert.ok(dash.indexOf("/etudes/index.html") !== -1);
  assert.ok(pull.indexOf("public/etudes/index.html") !== -1);
  assert.ok(assets.indexOf("etudes-data.js") !== -1);
  assert.ok(assets.indexOf("etudes/meadows/06-verifications-et-critiques.png") !== -1);
});

test("le pack de travail n’est pas dans les shells publics", function () {
  var index = fs.readFileSync(path.join(root, "deploy/vps/app-shells/etudes/index.html"), "utf8");
  assert.ok(index.indexOf("Prompt_Cursor") === -1);
  assert.ok(index.indexOf(".zip") === -1);
  assert.ok(!fs.existsSync(path.join(root, "la-forge/js/Prompt_Cursor_Rubrique_Etudes.txt")));
});

var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) {
  console.log((r.ok ? "PASS" : "FAIL") + " — " + r.name + (r.error ? " :: " + r.error : ""));
});
console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed");
process.exit(failed.length ? 1 : 0);
