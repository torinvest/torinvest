/**
 * Calendrier économique daté pour le Desk et la page Aujourd’hui.
 * Sources : calendrier de la semaine (Forex Factory via faireconomy) + calendrier de la Fed.
 * Aucun horaire n’est inventé : une source en échec reste absente.
 */
"use strict";

const { request, getCache, setCache } = require("./http");

const FF_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
const FED_URL = "https://www.federalreserve.gov/json/calendar.json";
const TTL_MS = 20 * 60 * 1000;

function parisStamp(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => {
    const hit = parts.find((p) => p.type === type);
    return hit ? hit.value : "";
  };
  return {
    date: get("year") + "-" + get("month") + "-" + get("day"),
    time: get("hour") + ":" + get("minute"),
  };
}

function zoneOffsetMs(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => Number((parts.find((p) => p.type === type) || {}).value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - date.getTime();
}

function zonedLocalToDate(dateKey, hour, minute, timeZone) {
  const utcGuess = Date.UTC(
    Number(dateKey.slice(0, 4)),
    Number(dateKey.slice(5, 7)) - 1,
    Number(dateKey.slice(8, 10)),
    hour,
    minute,
    0
  );
  const first = utcGuess - zoneOffsetMs(new Date(utcGuess), timeZone);
  return new Date(utcGuess - zoneOffsetMs(new Date(first), timeZone));
}

function parseFedClock(raw) {
  const text = String(raw || "").trim().toLowerCase();
  const m = text.match(/^(\d{1,2})(?::(\d{2}))?\s*(a\.m\.|p\.m\.|am|pm)$/);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2] || 0);
  const pm = m[3].indexOf("p") === 0;
  if (hour === 12) hour = pm ? 12 : 0;
  else if (pm) hour += 12;
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

function shiftDate(dateKey, days) {
  const stamp = Date.parse(dateKey + "T12:00:00Z") + days * 86400000;
  return new Date(stamp).toISOString().slice(0, 10);
}

function impactRank(impact) {
  const v = String(impact || "").toLowerCase();
  if (v === "high") return 3;
  if (v === "medium") return 2;
  if (v === "holiday") return 1;
  return 0;
}

function parseForexFactory(payload) {
  const rows = Array.isArray(payload) ? payload : [];
  const items = [];
  rows.forEach((row, index) => {
    if (!row || !row.title || !row.date) return;
    const when = new Date(row.date);
    if (Number.isNaN(when.getTime())) return;
    const paris = parisStamp(when);
    const impact = String(row.impact || "");
    items.push({
      id: "ff-" + index + "-" + paris.date + "-" + String(row.country || ""),
      title: String(row.title).slice(0, 180),
      date: paris.date,
      timeParis: paris.time,
      country: String(row.country || "").slice(0, 8),
      impact: impact || "Low",
      forecast: row.forecast ? String(row.forecast).slice(0, 40) : "",
      previous: row.previous ? String(row.previous).slice(0, 40) : "",
      source: "forexfactory",
      sourceLabel: "Calendrier de la semaine",
    });
  });
  return items;
}

function parseFedCalendar(payload) {
  const events = payload && Array.isArray(payload.events) ? payload.events : [];
  const items = [];
  events.forEach((row, index) => {
    if (!row || !row.title || !row.month) return;
    const day = String(row.days || "").split("-")[0].trim();
    if (!/^\d{1,2}$/.test(day)) return;
    const dateKey = String(row.month) + "-" + day.padStart(2, "0");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    const type = String(row.type || "");
    const keep = type === "FOMC" || type === "Stat" || type === "Beige" || /holiday/i.test(String(row.title));
    if (!keep) return;
    const clock = parseFedClock(row.time);
    let timeParis = "";
    let date = dateKey;
    if (clock) {
      const instant = zonedLocalToDate(dateKey, clock.hour, clock.minute, "America/New_York");
      const paris = parisStamp(instant);
      date = paris.date;
      timeParis = paris.time;
    }
    const holiday = /holiday/i.test(String(row.title)) || type === "Other";
    items.push({
      id: "fed-" + index + "-" + dateKey,
      title: String(row.title).replace(/<[^>]+>/g, "").slice(0, 180),
      date,
      timeParis,
      country: "USD",
      impact: holiday ? "Holiday" : type === "FOMC" ? "High" : "Medium",
      forecast: "",
      previous: "",
      source: "federalreserve",
      sourceLabel: "Réserve fédérale",
      fedType: type,
    });
  });
  return items;
}

function dedupe(items) {
  const seen = new Set();
  const out = [];
  items.forEach((item) => {
    const key = [item.date, item.timeParis || "", item.country || "", String(item.title || "").toLowerCase()].join("|");
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  });
  out.sort((a, b) => String(a.date + (a.timeParis || "")).localeCompare(String(b.date + (b.timeParis || ""))));
  return out;
}

async function fetchJson(url, accept) {
  const res = await request(url, { accept: accept || "application/json", timeoutMs: 18000 });
  const text = String(res.text || "").replace(/^\uFEFF/, "");
  return JSON.parse(text);
}

async function loadSource(dataDir, key, url, parser) {
  const cached = getCache(dataDir, key, TTL_MS);
  if (cached && Array.isArray(cached.items)) {
    return { ok: true, cached: true, items: cached.items, error: null };
  }
  try {
    const payload = await fetchJson(url);
    const items = parser(payload);
    setCache(dataDir, key, { items, fetchedAt: new Date().toISOString() });
    return { ok: true, cached: false, items, error: null };
  } catch (err) {
    return { ok: false, cached: false, items: [], error: String(err && err.message ? err.message : err) };
  }
}

async function collectEconomicCalendar(dataDir, options) {
  const opts = options || {};
  const ff = opts.ffItems
    ? { ok: true, items: opts.ffItems, error: null }
    : await loadSource(dataDir, "econ-ff-week", FF_URL, parseForexFactory);
  const fed = opts.fedItems
    ? { ok: true, items: opts.fedItems, error: null }
    : await loadSource(dataDir, "econ-fed-cal", FED_URL, parseFedCalendar);
  const today = parisStamp(opts.now || new Date()).date;
  const from = opts.from || shiftDate(today, -1);
  const to = opts.to || shiftDate(today, 8);
  const items = dedupe([].concat(ff.items || [], fed.items || [])).filter((item) => item.date >= from && item.date <= to);
  return {
    ok: !!(ff.ok || fed.ok),
    items,
    sources: [
      { id: "forexfactory", ok: !!ff.ok, error: ff.error || null, count: (ff.items || []).length },
      { id: "federalreserve", ok: !!fed.ok, error: fed.error || null, count: (fed.items || []).length },
    ],
  };
}

function eventsOnDate(items, dateKey) {
  return (items || []).filter((item) => item && item.date === dateKey);
}

function studentEvents(items) {
  return (items || []).filter((item) => impactRank(item.impact) >= 1);
}

module.exports = {
  parseForexFactory,
  parseFedCalendar,
  collectEconomicCalendar,
  eventsOnDate,
  studentEvents,
  impactRank,
  parisStamp,
  FF_URL,
  FED_URL,
};
