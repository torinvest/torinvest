#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const express = require("express");
const { createWikiStore } = require("../formation-server/wikieconomics/store");
const { searchFiches, fold } = require("../formation-server/wikieconomics/search");
const createWikiRouter = require("../formation-server/routes-wikieconomics");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

function get(port, url, headers) {
  return new Promise((resolve, reject) => {
    http.get({ port, path: url, headers: headers || {} }, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => resolve({ status: res.statusCode, body: JSON.parse(body || "{}") }));
    }).on("error", reject);
  });
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wiki-"));
  const store = createWikiStore(tmp);
  const all = store.listFiches();
  assert.strictEqual(all.length, 40);
  assert.strictEqual(fold("Épargne"), "epargne");
  const found = searchFiches(all, "epargne");
  assert.ok(found.some((fiche) => fiche.id === "paradoxe-epargne"));
  const typo = searchFiches(all, "phillps");
  assert.ok(typo.some((fiche) => fiche.id === "courbe-phillips"));
  const accent = searchFiches(all, "eviction");
  assert.ok(accent.some((fiche) => fiche.id === "effet-eviction"));

  store.saveFiche({
    id: "fiche-membre",
    nameFr: "Fiche membre",
    shortDef: "Réservée",
    status: "published",
    visibility: "member",
  }, "test", "create");
  store.saveFiche({
    id: "brouillon-cache",
    nameFr: "Brouillon caché",
    shortDef: "Invisible",
    status: "draft",
    visibility: "public",
  }, "test", "create");

  const app = express();
  app.use((req, _res, next) => {
    const role = req.headers["x-role"];
    if (role === "member") req.user = { email: "membre@example.com", subscribed: true };
    if (role === "admin") req.user = { email: "admin@example.com", subscribed: true, isAdmin: true };
    next();
  });
  app.use(createWikiRouter({ dataDir: tmp }));
  const server = await listen(app);
  const port = server.address().port;

  const catalog = await get(port, "/api/wikieconomics/catalog");
  assert.strictEqual(catalog.status, 200);
  assert.ok(catalog.body.count >= 20);
  assert.strictEqual(catalog.body.items.length, 40);
  assert.ok(!catalog.body.items.some((item) => item.id === "fiche-membre"));
  assert.ok(!catalog.body.items.some((item) => item.id === "brouillon-cache"));

  const search = await get(port, "/api/wikieconomics/catalog?q=cantillon");
  assert.ok(search.body.items.some((item) => item.id === "effet-cantillon"));

  const fiche = await get(port, "/api/wikieconomics/fiches/loi-okun");
  assert.strictEqual(fiche.status, 200);
  assert.ok(fiche.body.fiche.deepDef.length > 80);

  const locked = await get(port, "/api/wikieconomics/fiches/fiche-membre");
  assert.strictEqual(locked.status, 401);

  const member = await get(port, "/api/wikieconomics/fiches/fiche-membre", { "x-role": "member" });
  assert.strictEqual(member.status, 200);

  const map = await get(port, "/api/wikieconomics/map");
  assert.ok(map.body.relations.length >= 10);
  assert.ok(map.body.relations.every((row) => row.conditional && row.explanation));

  const denied = await get(port, "/api/wikieconomics/admin/fiches");
  assert.strictEqual(denied.status, 401);
  const admin = await get(port, "/api/wikieconomics/admin/fiches", { "x-role": "admin" });
  assert.strictEqual(admin.status, 200);
  assert.ok(admin.body.items.length >= 42);

  server.close();
  console.log("test-wikieconomics ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
