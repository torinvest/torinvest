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
  var ctx = vm.createContext({ window: g, globalThis: g });
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx);
  return g;
}

test("13 modules publiés, 240 h de charge d’étude", function () {
  var g = load("la-forge/js/patrimoine-course-data.js");
  assert.strictEqual(g.PATRIMOINE_MODULES.length, 13);
  assert.ok(g.PATRIMOINE_MODULES.every(function (m) { return m.ready === true; }));
  var pub = g.getPatrimoinePublishedHours();
  assert.strictEqual(pub, 240);
  var target = g.PATRIMOINE_MODULES.reduce(function (s, m) { return s + m.targetHours; }, 0);
  assert.strictEqual(target, 240);
  g.PATRIMOINE_MODULES.forEach(function (m) {
    assert.strictEqual(m.publishedHours, m.targetHours, m.id);
  });
});

test("chaque module a un cours développé, un quiz et des sources", function () {
  var cat = load("la-forge/js/patrimoine-course-data.js");
  cat.PATRIMOINE_MODULES.forEach(function (m) {
    var n = m.id.slice(-2);
    var g = {};
    var ctx = vm.createContext({ window: g, globalThis: g });
    vm.runInContext(fs.readFileSync(path.join(root, "la-forge/js/patrimoine-lessons-m" + n + ".js"), "utf8"), ctx);
    var lesson = g.PATRIMOINE_LESSONS[m.id];
    var minWords = m.id === "pat-m13" ? 1400 : 1000;
    assert.ok(lesson, m.id);
    assert.strictEqual(lesson.steps.length, m.chapters.length, m.id);
    assert.ok(lesson.steps.every(function (s) {
      return String(s.body).split(/\s+/).filter(Boolean).length >= minWords;
    }), m.id);
    assert.ok(lesson.practice.length >= 8, m.id);
    assert.ok(lesson.quiz.length >= (m.id === "pat-m13" ? 20 : 15), m.id);
    assert.ok(lesson.atelier.length >= 3, m.id);
    assert.ok(lesson.sources.length >= 2, m.id);
    if (m.id === "pat-m13") assert.ok(lesson.drills.length >= 120);
  });
});

test("module 1 a 10 chapitres, module 13 a 12 thèmes", function () {
  var g = load("la-forge/js/patrimoine-course-data.js");
  assert.strictEqual(g.PATRIMOINE_MODULES[0].chapters.length, 10);
  assert.strictEqual(g.PATRIMOINE_MODULES[12].chapters.length, 12);
});

test("matrice signale les écarts et les sources", function () {
  var g = load("la-forge/js/patrimoine-matrix.js");
  assert.ok(g.PATRIMOINE_REFS.length >= 5);
  assert.ok(g.PATRIMOINE_MATRIX.some(function (r) { return r.coverage === "insuffisant"; }));
  assert.strictEqual(g.PATRIMOINE_MATRIX_VERIFIED_AT, "2026-12-19");
});

test("hub ouvre seulement les modules prêts et porte les mentions", function () {
  var html = fs.readFileSync(path.join(root, "deploy/vps/app-shells/forge-patrimoine/index.html"), "utf8");
  var js = fs.readFileSync(path.join(root, "la-forge/js/forge-patrimoine.js"), "utf8");
  var mod = fs.readFileSync(path.join(root, "deploy/vps/app-shells/forge-patrimoine/module.html"), "utf8");
  assert.ok(html.indexOf("requirePremium: true") !== -1);
  assert.ok(html.indexOf("forge-brand.js?v=bandeau1") !== -1);
  assert.ok(js.indexOf("ne délivre pas, à lui seul, un diplôme reconnu") !== -1);
  assert.ok(js.indexOf("Cours non publié") !== -1);
  assert.ok(js.indexOf("Ouvrir le cours") !== -1);
  assert.ok(mod.indexOf("patrimoine-lessons-m01.js") !== -1);
  assert.ok(mod.indexOf("patrimoine-lessons-m13.js") !== -1);
  assert.ok(mod.indexOf("pat-chapters") !== -1);
  assert.ok(mod.indexOf("pat-atelier") !== -1);
  assert.ok(mod.indexOf("pat-drills") !== -1);
  assert.ok(html.indexOf("240 h") !== -1);
  var lessonJs = fs.readFileSync(path.join(root, "la-forge/js/forge-patrimoine-lesson.js"), "utf8");
  assert.ok(lessonJs.indexOf("pat-schema") !== -1);
  assert.ok(lessonJs.indexOf("patrimoineParseBlocks") !== -1);
  assert.ok(lessonJs.indexOf("lesson.atelier") !== -1);
  assert.ok(lessonJs.indexOf("lesson.drills") !== -1);
  assert.ok(lessonJs.indexOf("pat-mech-grid") !== -1);
  assert.ok(lessonJs.indexOf("Cas d’étude") !== -1);
  assert.ok(lessonJs.indexOf("Chronologie du module") !== -1);
  assert.ok(lessonJs.indexOf("pat-caseboard") !== -1);
  assert.ok(lessonJs.indexOf("Schéma du mécanisme") !== -1);
  assert.ok(mod.indexOf("patrimoine-diagrams.js") !== -1);
  var diagrams = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, "la-forge/js/patrimoine-diagrams.js"), "utf8"), { window: diagrams, globalThis: diagrams });
  var cat2 = load("la-forge/js/patrimoine-course-data.js");
  cat2.PATRIMOINE_MODULES.forEach(function (m) {
    assert.strictEqual((diagrams.PATRIMOINE_DIAGRAMS[m.id] || []).length, m.chapters.length, m.id);
  });
});

test("gate serveur Premium", function () {
  var mw = fs.readFileSync(path.join(root, "deploy/vps/formation-server/middleware-require-subscribed.js"), "utf8");
  assert.ok(mw.indexOf('"/forge-patrimoine/"') !== -1);
  assert.ok(mw.indexOf('"/js/patrimoine-course-data.js"') !== -1);
  assert.ok(mw.indexOf('"/js/patrimoine-matrix.js"') !== -1);
  assert.ok(mw.indexOf('"/js/patrimoine-lessons-m01.js"') !== -1);
  assert.ok(mw.indexOf('"/js/patrimoine-lessons-m13.js"') !== -1);
  assert.ok(mw.indexOf('"/js/patrimoine-diagrams.js"') !== -1);
  var prog = fs.readFileSync(path.join(root, "deploy/vps/formation-server/routes-progress.js"), "utf8");
  assert.ok(prog.indexOf("patrimoine-module-order.json") !== -1);
});

test("nav et dashboard", function () {
  var brand = fs.readFileSync(path.join(root, "la-forge/js/forge-brand.js"), "utf8");
  var dash = fs.readFileSync(path.join(root, "deploy/vps/app-shells/dashboard.html"), "utf8");
  assert.ok(brand.indexOf("/forge-patrimoine/index.html") !== -1);
  assert.ok(dash.indexOf("/forge-patrimoine/index.html") !== -1);
  assert.ok(dash.indexOf("13 modules ouverts") !== -1);
  assert.ok(dash.indexOf("240 h de cours") !== -1);
});

test("heures écosystème incluent les 240 h patrimoine", function () {
  var hours = fs.readFileSync(path.join(root, "la-forge/js/forge-ecosystem-hours.js"), "utf8");
  var brand = fs.readFileSync(path.join(root, "la-forge/js/forge-brand.js"), "utf8");
  assert.ok(hours.indexOf("FORGE_ECOSYSTEM_HOURS_EXACT = 538") !== -1);
  assert.ok(hours.indexOf("FORGE_ECOSYSTEM_HOURS = 540") !== -1);
  assert.ok(hours.indexOf("hours: 240") !== -1);
  assert.ok(brand.indexOf("Forge du Patrimoine (~240 h)") !== -1);
  assert.ok(brand.indexOf("~540 h") !== -1);
});

var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) {
  console.log((r.ok ? "PASS" : "FAIL") + " — " + r.name + (r.error ? " :: " + r.error : ""));
});
console.log("\n" + (results.length - failed.length) + "/" + results.length + " passed");
process.exit(failed.length ? 1 : 0);
