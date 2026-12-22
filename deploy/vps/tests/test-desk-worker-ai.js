#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const ai = require("../formation-server/desk/ai");
const { aiStatus, synthesizeWithAi, extractResearchText, inventedNumberGuard } = ai;

async function main() {
  delete process.env.FORGE_WORKER_AI_SECRET;
  delete process.env.AI_CHAT_SECRET;
  delete process.env.AI_DECISION_SECRET;
  delete process.env.OPENAI_API_KEY;
  delete process.env.FORGE_RADAR_CONFIG;
  const off = aiStatus();
  assert.strictEqual(off.available, false);

  const tmpCfg = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "desk-ai-")), "config.local.php");
  fs.writeFileSync(
    tmpCfg,
    "<?php\nreturn ['ai_chat_secret' => 'from-radar-config'];\n"
  );
  process.env.FORGE_RADAR_CONFIG = tmpCfg;
  // reset module cache by re-require after env path set — secretFromExistingFiles caches empty first
  delete require.cache[require.resolve("../formation-server/desk/ai")];
  const ai2 = require("../formation-server/desk/ai");
  assert.strictEqual(ai2.workerAiSecret(), "from-radar-config");
  delete process.env.FORGE_RADAR_CONFIG;

  const secretFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "desk-sec-")), "worker-ai.secret");
  fs.writeFileSync(secretFile, "from-desk-secret-file\n");
  process.env.FORGE_DESK_SECRET_FILE = secretFile;
  delete require.cache[require.resolve("../formation-server/desk/ai")];
  const ai3 = require("../formation-server/desk/ai");
  assert.strictEqual(ai3.workerAiSecret(), "from-desk-secret-file");
  delete process.env.FORGE_DESK_SECRET_FILE;

  const extracted = extractResearchText({
    choices: [{ message: { content: "Synthèse factuelle US10Y 4.99" } }],
  });
  assert.ok(extracted.includes("4.99"));
  assert.ok(
    extractResearchText({
      choices: [{ message: { content: [{ type: "text", text: "Bloc A" }, { type: "text", text: "Bloc B" }] } }],
    }).includes("Bloc B")
  );
  assert.strictEqual(extractResearchText("Rapport brut suffisamment long pour être lu."), "Rapport brut suffisamment long pour être lu.");
  const chunked = extractResearchText({
    model: "mistral-large-latest",
    choices: [
      {
        finish_reason: "stop",
        message: {
          role: "assistant",
          content: [
            { type: "thinking", thinking: [{ type: "text", text: "trace interne à ne pas publier" }] },
            { type: "text", text: "Rapport élève US10Y 4.99" },
          ],
        },
      },
    ],
  });
  assert.ok(chunked.includes("Rapport élève"));
  assert.ok(!chunked.includes("trace interne"));
  assert.strictEqual(
    extractResearchText({
      choices: [{ message: { content: [{ type: "thinking", thinking: [{ type: "text", text: "seulement le raisonnement" }] }] } }],
    }),
    ""
  );

  const server = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/ai/research") {
      const auth = String(req.headers.authorization || "");
      if (auth !== "Bearer test-secret") {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "AI_CHAT_SECRET invalide" }));
        return;
      }
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        const body = JSON.parse(raw || "{}");
        assert.ok(String(body.prompt || "").includes("ÉLÈVE de La Forge"));
        assert.ok(String(body.prompt || "").includes("pas de CHOCH"));
        assert.equal(body.max_tokens, 8000);
        assert.equal(body.reasoning_effort, "low");
        assert.ok(!/\/ai\/decision/.test(req.url));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: [
                    { type: "thinking", thinking: [{ type: "text", text: "trace interne" }] },
                    {
                      type: "text",
                      text: "US 10Y 4.99. Donnée indisponible pour le chômage. Lecture pédagogique.",
                    },
                  ],
                },
              },
            ],
          })
        );
      });
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  process.env.FORGE_WORKER_URL = "http://127.0.0.1:" + port;
  process.env.FORGE_WORKER_AI_SECRET = "test-secret";

  const on = aiStatus();
  assert.strictEqual(on.available, true);
  assert.strictEqual(on.provider, "worker-mistral");

  const snapshot = {
    generatedAt: new Date().toISOString(),
    sessions: {},
    macro: [{ id: "us10y", ok: true, value: 4.99 }],
    quotes: {},
    news: [],
    missing: [{ id: "unrate" }],
    providers: [],
  };
  const ai = await synthesizeWithAi(snapshot, { markdown: "annexe" });
  assert.ok(ai.ok, ai.error || "ai failed");
  assert.ok(ai.text.includes("4.99"));
  assert.strictEqual(ai.provider, "worker-mistral");

  const manyNums = inventedNumberGuard(
    "Niveaux 111.11 222.22 333.33 444.44 hors snapshot.",
    snapshot
  );
  assert.ok(manyNums.length >= 4);

  process.env.FORGE_WORKER_AI_SECRET = "wrong";
  const bad = await synthesizeWithAi(snapshot, { markdown: "annexe" });
  assert.strictEqual(bad.ok, false);

  server.close();
  console.log("OK desk-worker-ai");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
