#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const discord = require("../formation-server/desk/discord");

async function main() {
  const long = Array.from({ length: 40 }, (_, i) => "Paragraphe " + i + " " + "mot ".repeat(40)).join("\n\n");
  const chunks = discord.splitDiscordText(long, 400);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.length <= 400));
  const joined = chunks.join("\n");
  for (let i = 0; i < 40; i++) assert.ok(joined.includes("Paragraphe " + i + " "));

  const messages = discord.reportMessages({
    dateKey: "2026-12-23",
    markdown: "## En 5 lignes\n\nOr collecté.\n\n## Annexe déterministe\n\nTexte interne.",
  });
  assert.strictEqual(messages.length, 1);
  assert.ok(messages[0].includes("Or collecté."));
  assert.ok(!messages[0].includes("Texte interne."));
  assert.ok(messages[0].includes("desk.html"));

  const longReport = discord.reportMessages({
    dateKey: "2026-12-23",
    markdown: Array.from({ length: 80 }, (_, i) => "Paragraphe " + i + " " + "mot ".repeat(30)).join("\n\n"),
  });
  assert.ok(longReport.length > 1);
  assert.ok(longReport.every((message) => message.length <= 2000));
  assert.ok(longReport[0].includes("Rapport Desk"));
  const longJoined = longReport.join("\n");
  for (let i = 0; i < 80; i++) assert.ok(longJoined.includes("Paragraphe " + i + " "));

  const received = [];
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      received.push(JSON.parse(raw));
      res.writeHead(204);
      res.end();
    });
  });
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "desk-discord-"));
  const report = {
    dateKey: "2026-12-23",
    status: "published",
    markdown: "## En 5 lignes\n\n" + "Phrase du rapport. ".repeat(80),
  };
  const first = await discord.publishReportToDiscord({
    dataDir,
    report,
    webhook: "http://127.0.0.1:" + port + "/hook",
    allowTestWebhook: true,
  });
  assert.strictEqual(first.ok, true);
  assert.ok(first.parts >= 1);
  assert.strictEqual(received.length, first.parts);
  assert.ok(received.map((row) => row.content).join("\n").includes("Phrase du rapport."));
  assert.ok(received.every((row) => String(row.content || "").length <= 2000));
  const second = await discord.publishReportToDiscord({
    dataDir,
    report,
    webhook: "http://127.0.0.1:" + port + "/hook",
    allowTestWebhook: true,
  });
  assert.strictEqual(second.reason, "deja_publie");
  assert.strictEqual(received.length, first.parts);
  server.close();
  console.log("ok desk discord");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
