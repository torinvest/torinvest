/**
 * CHRONOS — persistance JSON (années, événements, relations, quiz, progress).
 * Racine : {dataDir}/chronos/
 */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  mergeConfig,
  getDefaultConfig,
  computeImpactScore,
  impactBand,
  DIMENSIONS,
  RELATION_TYPES,
} = require("./config");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

function uid(prefix) {
  return (
    (prefix || "id") +
    "_" +
    crypto.randomBytes(6).toString("hex") +
    "_" +
    Date.now().toString(36)
  );
}

function createChronosStore(dataDir) {
  const root = path.join(dataDir, "chronos");
  ensureDir(root);
  ensureDir(path.join(root, "years"));
  ensureDir(path.join(root, "events"));
  ensureDir(path.join(root, "progress"));
  ensureDir(path.join(root, "revisions"));

  function configPath() {
    return path.join(root, "config.json");
  }
  function indexPath() {
    return path.join(root, "index.json");
  }
  function yearPath(year) {
    return path.join(root, "years", String(year) + ".json");
  }
  function eventPath(id) {
    return path.join(root, "events", String(id) + ".json");
  }
  function relationsPath(year) {
    return path.join(root, "years", String(year) + "-relations.json");
  }
  function progressPath(email) {
    const safe = String(email || "guest").replace(/[^a-z0-9@._-]/gi, "_");
    return path.join(root, "progress", safe + ".json");
  }

  function loadConfig() {
    return mergeConfig(readJson(configPath(), null));
  }

  function saveConfig(partial) {
    const current = readJson(configPath(), {});
    const next = Object.assign({}, current, partial || {}, {
      updatedAt: new Date().toISOString(),
    });
    writeJson(configPath(), next);
    return mergeConfig(next);
  }

  function loadIndex() {
    const idx = readJson(indexPath(), null);
    if (idx && Array.isArray(idx.years)) return idx;
    return rebuildIndex();
  }

  function rebuildIndex() {
    const years = [];
    const dir = path.join(root, "years");
    let files = [];
    try {
      files = fs.readdirSync(dir).filter((f) => /^\d{4}\.json$/.test(f));
    } catch {
      files = [];
    }
    files.forEach((f) => {
      const y = readJson(path.join(dir, f), null);
      if (!y) return;
      years.push({
        year: y.year,
        title: y.title || String(y.year),
        status: y.status || "draft",
        eventCount: (y.eventIds || []).length,
        majorCount: y.majorCount || 0,
        updatedAt: y.updatedAt || null,
      });
    });
    years.sort((a, b) => a.year - b.year);
    const index = {
      module: "chronos",
      title: "CHRONOS",
      yearCount: years.length,
      years,
      updatedAt: new Date().toISOString(),
    };
    writeJson(indexPath(), index);
    return index;
  }

  function loadYear(year) {
    return readJson(yearPath(year), null);
  }

  function saveYear(yearDoc) {
    const y = Object.assign({}, yearDoc, {
      updatedAt: new Date().toISOString(),
    });
    writeJson(yearPath(y.year), y);
    rebuildIndex();
    return y;
  }

  function loadEvent(id) {
    return readJson(eventPath(id), null);
  }

  function loadEventsForYear(year) {
    const y = loadYear(year);
    if (!y) return [];
    return (y.eventIds || [])
      .map((id) => loadEvent(id))
      .filter(Boolean)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }

  function saveEvent(event, actor) {
    const prev = event.id ? loadEvent(event.id) : null;
    const id = event.id || uid("evt");
    const impact = computeImpactScore(event.impactParts || (prev && prev.impactParts));
    const next = Object.assign({}, prev || {}, event, {
      id,
      impactParts: impact.parts,
      impactScore: impact.total,
      impactBand: impactBand(impact.total).id,
      updatedAt: new Date().toISOString(),
      updatedBy: actor || null,
    });
    if (!next.createdAt) next.createdAt = next.updatedAt;
    writeJson(eventPath(id), next);

    // Attach to year index
    if (next.year) {
      let y = loadYear(next.year);
      if (!y) {
        y = {
          year: next.year,
          title: "CHRONOS " + next.year,
          status: "draft",
          eventIds: [],
          months: {},
          regimes: [],
        };
      }
      if (!y.eventIds.includes(id)) y.eventIds.push(id);
      const majors = (y.eventIds || [])
        .map((eid) => loadEvent(eid))
        .filter((e) => e && e.role === "major");
      y.majorCount = majors.length;
      saveYear(y);
    }

    appendRevision(id, actor, prev, next);
    return next;
  }

  function deleteEvent(id, actor) {
    const ev = loadEvent(id);
    if (!ev) return false;
    try {
      fs.unlinkSync(eventPath(id));
    } catch {
      /* ignore */
    }
    if (ev.year) {
      const y = loadYear(ev.year);
      if (y) {
        y.eventIds = (y.eventIds || []).filter((x) => x !== id);
        saveYear(y);
      }
      const rel = loadRelations(ev.year);
      rel.links = (rel.links || []).filter(
        (l) => l.from !== id && l.to !== id
      );
      saveRelations(ev.year, rel);
    }
    appendRevision(id, actor, ev, null);
    return true;
  }

  function loadRelations(year) {
    return readJson(relationsPath(year), { year: Number(year), links: [] });
  }

  function saveRelations(year, doc) {
    const next = Object.assign({}, doc, {
      year: Number(year),
      updatedAt: new Date().toISOString(),
    });
    writeJson(relationsPath(year), next);
    return next;
  }

  function upsertRelation(year, link, actor) {
    const rel = loadRelations(year);
    const id = link.id || uid("rel");
    const nextLink = Object.assign({}, link, {
      id,
      updatedAt: new Date().toISOString(),
      updatedBy: actor || null,
    });
    const idx = (rel.links || []).findIndex((l) => l.id === id);
    if (idx >= 0) rel.links[idx] = Object.assign({}, rel.links[idx], nextLink);
    else {
      rel.links = rel.links || [];
      rel.links.push(nextLink);
    }
    return saveRelations(year, rel);
  }

  function appendRevision(entityId, actor, before, after) {
    const file = path.join(root, "revisions", entityId + ".jsonl");
    ensureDir(path.dirname(file));
    const row = JSON.stringify({
      at: new Date().toISOString(),
      actor: actor || null,
      before: before ? { id: before.id, status: before.status, title: before.title } : null,
      after: after ? { id: after.id, status: after.status, title: after.title } : null,
    });
    fs.appendFileSync(file, row + "\n", "utf8");
  }

  function loadProgress(email) {
    return readJson(progressPath(email), {
      email,
      quiz: {},
      visited: {},
      badges: [],
      updatedAt: null,
    });
  }

  function saveProgress(email, data) {
    const next = Object.assign({}, data, {
      email,
      updatedAt: new Date().toISOString(),
    });
    writeJson(progressPath(email), next);
    return next;
  }

  function buildGraph(year, opts) {
    const options = opts || {};
    const y = loadYear(year);
    if (!y) return null;
    let events = loadEventsForYear(year);
    if (!options.includeDrafts) {
      events = events.filter((e) => e.status === "published" || e.status === "verified");
    }
    if (options.dimensions && options.dimensions.length) {
      const set = new Set(options.dimensions);
      events = events.filter(
        (e) =>
          set.has(e.primaryDimension) ||
          (e.dimensions || []).some((d) => set.has(d))
      );
    }
    const ids = new Set(events.map((e) => e.id));
    const rel = loadRelations(year);
    const links = (rel.links || []).filter((l) => ids.has(l.from) && ids.has(l.to));
    return {
      year: y,
      events,
      links,
      taxonomy: { dimensions: DIMENSIONS, relationTypes: RELATION_TYPES },
      stats: {
        total: events.length,
        majors: events.filter((e) => e.role === "major").length,
        systemic: events.filter((e) => (e.impactScore || 0) >= 80).length,
        byDimension: DIMENSIONS.map((d) => ({
          id: d.id,
          count: events.filter(
            (e) =>
              e.primaryDimension === d.id ||
              (e.dimensions || []).includes(d.id)
          ).length,
        })),
      },
    };
  }

  return {
    root,
    dataDir,
    loadConfig,
    saveConfig,
    getDefaultConfig,
    loadIndex,
    rebuildIndex,
    loadYear,
    saveYear,
    loadEvent,
    loadEventsForYear,
    saveEvent,
    deleteEvent,
    loadRelations,
    saveRelations,
    upsertRelation,
    loadProgress,
    saveProgress,
    buildGraph,
    uid,
  };
}

module.exports = { createChronosStore };
