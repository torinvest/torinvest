/**
 * Sessions de marché — horloge Europe/Paris, DST via Intl.
 */
"use strict";

function parisParts(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date || new Date());
  const get = (t) => {
    const p = parts.find((x) => x.type === t);
    return p ? p.value : "";
  };
  return {
    weekday: get("weekday"),
    dateKey: get("year") + "-" + get("month") + "-" + get("day"),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
    label:
      get("weekday") +
      " " +
      get("day") +
      "/" +
      get("month") +
      "/" +
      get("year") +
      " " +
      get("hour") +
      ":" +
      get("minute") +
      ":" +
      get("second") +
      " Europe/Paris",
  };
}

function minutesNow(p) {
  return p.hour * 60 + p.minute;
}

function isWeekend(p) {
  return p.weekday === "Sat" || p.weekday === "Sun";
}

/**
 * Sessions indicatives FX/cash (pas un calendrier d'exchange officiel).
 * Sydney 23:00-08:00, Tokyo 01:00-10:00, Londres 09:00-17:30, New York 14:30-21:00 Paris (approx hiver/été via horloge locale).
 */
function marketSessions(now) {
  const p = parisParts(now);
  const m = minutesNow(p);
  const weekend = isWeekend(p);
  const defs = [
    { id: "sydney", label: "Sydney", start: 23 * 60, end: 8 * 60, wrap: true },
    { id: "tokyo", label: "Tokyo / Asie", start: 1 * 60, end: 10 * 60, wrap: false },
    { id: "london", label: "Londres", start: 9 * 60, end: 17 * 60 + 30, wrap: false },
    { id: "newyork", label: "New York", start: 14 * 60 + 30, end: 21 * 60, wrap: false },
  ];

  function inSession(s) {
    if (weekend && s.id !== "sydney") return false;
    if (s.wrap) return m >= s.start || m < s.end;
    return m >= s.start && m < s.end;
  }

  const active = defs.filter(inSession).map((s) => s.label);
  const upcoming = [];
  for (const s of defs) {
    if (inSession(s)) continue;
    upcoming.push({
      id: s.id,
      label: s.label,
      startParis: String(Math.floor(s.start / 60)).padStart(2, "0") + ":" + String(s.start % 60).padStart(2, "0"),
    });
  }

  let current = "Hors session cash principale";
  if (weekend) current = "Week-end — marchés cash fermés";
  else if (active.length) current = active.join(" + ");

  return {
    paris: p,
    weekend,
    current,
    active,
    next: upcoming.slice(0, 3),
    note: "Horaires indicatifs cash/FX en Europe/Paris. Les futures et la crypto restent ouverts hors session cash.",
  };
}

module.exports = { parisParts, marketSessions, isWeekend };
