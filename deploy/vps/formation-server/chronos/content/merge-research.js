/**
 * Convertit research/2026-market-events.json → fiches CHRONOS (IDs stables evt_r2026_*).
 * Évite les doublons avec le corpus kb-2026-v1 (même date + proximité de titre).
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { event, relation, source, CONSULTED_AT } = require("./helpers");

const RESEARCH_PATH = path.join(__dirname, "research", "2026-market-events.json");

function slugify(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 48);
}

function normTitle(t) {
  return String(t || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function titleOverlap(a, b) {
  const wa = new Set(normTitle(a).split(" ").filter((w) => w.length > 3));
  const wb = new Set(normTitle(b).split(" ").filter((w) => w.length > 3));
  if (!wa.size || !wb.size) return 0;
  let hit = 0;
  wa.forEach((w) => {
    if (wb.has(w)) hit++;
  });
  return hit / Math.min(wa.size, wb.size);
}

/** Événements déjà couverts comme majeurs / secondaires kb-2026-v1 (date+thème). */
function isDuplicateOfExisting(researchEv, existingEvents) {
  const date = researchEv.date;
  const title = researchEv.title;
  for (const ex of existingEvents) {
    if (String(ex.date) !== String(date)) continue;
    if (titleOverlap(ex.title, title) >= 0.45) return true;
    // mêmes catalyseurs connus
    const pair = (normTitle(ex.title) + " " + normTitle(title)).toLowerCase();
    if (
      (pair.includes("warsh") && pair.includes("sworn")) ||
      (pair.includes("jackson") && pair.includes("hole")) ||
      (pair.includes("fomc") && pair.includes("hike") && date.startsWith("2026-09")) ||
      (pair.includes("fomc") && pair.includes("hike") && date.startsWith("2026-12")) ||
      (pair.includes("midterm") && date.startsWith("2026-11")) ||
      (pair.includes("iran") && pair.includes("strike") && date.startsWith("2026-02-28")) ||
      (pair.includes("ceasefire") && date.startsWith("2026-04")) ||
      (pair.includes("hormuz") && date.startsWith("2026-04-17"))
    ) {
      return true;
    }
  }
  return false;
}

function mapSources(arr) {
  return (arr || []).map((s) =>
    source({
      title: s.title || s.org || "Source",
      org: s.org || "",
      url: s.url || "",
      publishedAt: s.publishedAt || null,
      eventDate: s.eventDate || null,
      consultedAt: s.consultedAt || CONSULTED_AT,
      verifies: s.notes || s.verifies || "",
    })
  );
}

function buildFromResearch(existingEvents) {
  if (!fs.existsSync(RESEARCH_PATH)) {
    return { events: [], relations: [], skipped: 0, added: 0 };
  }
  const raw = JSON.parse(fs.readFileSync(RESEARCH_PATH, "utf8"));
  const months = raw.months || {};
  const events = [];
  const relations = [];
  let skipped = 0;
  let added = 0;

  // Major IDs by month from existing corpus (for parentMajorId)
  const majorByMonth = {};
  (existingEvents || []).forEach((e) => {
    if (e.role === "major" && e.month) majorByMonth[e.month] = e.id;
  });

  Object.keys(months)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((monthNum) => {
      const block = months[String(monthNum)] || months[monthNum];
      if (!block || !Array.isArray(block.events)) return;
      block.events.forEach((re, idx) => {
        if (isDuplicateOfExisting(re, existingEvents || [])) {
          skipped++;
          return;
        }
        if (isDuplicateOfExisting(re, events)) {
          skipped++;
          return;
        }
        const id =
          "evt_r2026_" +
          String(monthNum).padStart(2, "0") +
          "_" +
          slugify(re.title || "event") +
          (idx ? "_" + idx : "");
        const role = idx === 0 && !majorByMonth[monthNum] ? "major" : "secondary";
        const parentMajorId =
          role === "secondary" ? majorByMonth[monthNum] || null : null;
        const impactParts = re.suggestedImpactParts ||
          re.impactParts || {
            macro: 8,
            monetary: 6,
            intermarket: 8,
            geopolitics: 3,
            persistence: 5,
          };
        const keyFacts = re.keyFacts || [];
        const what =
          re.whatHappened ||
          (keyFacts.length ? keyFacts.join(" ") : re.summary || "");
        events.push(
          event({
            id,
            month: monthNum,
            role: role === "major" ? "major" : "secondary",
            parentMajorId,
            status: "draft",
            verification: re.verification || "sources_collected",
            title: re.title,
            subtitle: re.subtitle || "",
            date: re.date,
            region: re.region || "Global",
            primaryDimension: re.primaryDimension || "macro",
            dimensions: re.dimensions || [re.primaryDimension || "macro"],
            assets: re.assets || [],
            summary: re.summary || "",
            whatHappened: what,
            historicalContext: re.historicalContext || "",
            whyItMatters: re.whyItMatters || "",
            economicMechanics: re.economicMechanics || keyFacts.slice(0, 4),
            intermarket: re.intermarket || [],
            consequences: {
              immediate: keyFacts.slice(0, 2),
              shortTerm: [],
              medium: [],
              structural: [],
              uncertain: re.openQuestions || [],
            },
            pedagogy: re.pedagogy || {
              question: (re.openQuestions && re.openQuestions[0]) || "",
              answer: "",
              distinctions: [],
            },
            sources: mapSources(re.sources),
            impactParts,
            impactRationale:
              re.impactRationale ||
              "Score issu du lot recherche Chronos (à valider éditorialement).",
            openQuestions: re.openQuestions || [],
            missingData: re.missingData || [],
            contentBatch: "kb-2026-research-v1",
            contentVersion: 1,
          })
        );
        if (!majorByMonth[monthNum] && role === "major") {
          majorByMonth[monthNum] = id;
        } else if (parentMajorId) {
          // light link secondary → month major
          relations.push(
            relation({
              id: "rel_r_" + id.slice(0, 40),
              from: parentMajorId,
              to: id,
              type: "correlation",
              subtype: "amplification",
              label: "Contexte mensuel (recherche)",
              explanation: "Événement secondaire rattaché au majeur du mois.",
              confidence: 0.4,
              strength: 0.4,
              status: "draft",
              chainId: null,
            })
          );
        }
        added++;
      });
    });

  return {
    events,
    relations,
    skipped,
    added,
    notes: raw.notes || "",
  };
}

module.exports = { buildFromResearch, RESEARCH_PATH };
