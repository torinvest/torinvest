/**
 * News marchés de l’accueil : sélection, puis titres en français.
 * Source = Worker /news/latest. Traduction = MyMemory, sans clé.
 * Si la traduction échoue, le titre d’origine est renvoyé tel quel.
 */
const NEWS_URL = "https://morning-hall-d8f6.onzerimes.workers.dev/news/latest";

const MARKET_RE =
  /\b(fed|bce|ecb|boe|rate|rates|inflation|gold|oil|opec|dollar|yen|yuan|china|chine|tariff|export|chip|market|stocks|bond|yield|treasury|bitcoin|crypto|bank|recession|gdp|hike|japan|japon|saudi|iran|ukraine|russia|war|missile|houthi|trade|sanction|port)\b/i;
const SKIP_RE =
  /\b(abuse|roblox|child safety|immigration|academics|hospitalisation|hospitalization)\b/i;

function decodeEntities(text) {
  return String(text || "")
    .replace(/&#(\d+);/g, function (_, n) {
      return String.fromCharCode(Number(n));
    })
    .replace(/&#x([0-9a-f]+);/gi, function (_, n) {
      return String.fromCharCode(parseInt(n, 16));
    })
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function newsScore(item) {
  const title = String((item && item.title) || "");
  let score = Number(item && item.score) || 0;
  if (item && item.impact === "HIGH") score += 20;
  else if (item && item.impact === "MEDIUM") score += 8;
  if (item && (item.category === "MACRO" || item.category === "MARKETS")) score += 12;
  else if (item && item.category === "GEOPOLITICS") score += 4;
  else if (item && item.category === "POLITICS") score -= 8;
  if (MARKET_RE.test(title)) score += 6;
  if (SKIP_RE.test(title)) score -= 30;
  return score;
}

function selectNews(items, limit) {
  const list = Array.isArray(items) ? items.slice() : [];
  list.sort(function (a, b) {
    return newsScore(b) - newsScore(a);
  });
  const picked = [];
  const seen = {};
  for (let i = 0; i < list.length && picked.length < (limit || 5); i++) {
    const item = list[i];
    const key = String((item && (item.id || item.title)) || "");
    if (!key || seen[key]) continue;
    seen[key] = true;
    picked.push(item);
  }
  return picked;
}

async function translateTitle(title) {
  const source = String(title || "").trim();
  if (!source) return { titleFr: "", translated: false };
  const url =
    "https://api.mymemory.translated.net/get?q=" +
    encodeURIComponent(source) +
    "&langpair=en|fr";
  const resp = await fetch(url, { headers: { Accept: "application/json" } });
  if (!resp.ok) return { titleFr: source, translated: false };
  const data = await resp.json();
  const raw =
    data && data.responseData && data.responseData.translatedText
      ? decodeEntities(data.responseData.translatedText).trim()
      : "";
  if (!raw || /MYMEMORY WARNING|INVALID LANGUAGE/i.test(raw)) {
    return { titleFr: source, translated: false };
  }
  if (raw.toLowerCase() === source.toLowerCase()) {
    return { titleFr: source, translated: false };
  }
  return { titleFr: raw, translated: true };
}

async function buildNewsPayload() {
  const resp = await fetch(NEWS_URL, { headers: { Accept: "application/json" } });
  if (!resp.ok) {
    const err = new Error("news_http_" + resp.status);
    err.status = 502;
    throw err;
  }
  const data = await resp.json();
  const selected = selectNews(data.items, 5);
  const items = await Promise.all(selected.map(async function (item) {
    item = item || {};
    let translated = { titleFr: item.title || "", translated: false };
    try {
      translated = await translateTitle(item.title);
    } catch (e) {
      translated = { titleFr: item.title || "", translated: false };
    }
    return {
      id: item.id || "",
      source: item.source || "",
      title: item.title || "",
      titleFr: translated.titleFr || item.title || "",
      translated: !!translated.translated,
      url: item.url || item.link || "",
      publishedAt: item.publishedAt || "",
      impact: item.impact || "",
      category: item.category || "",
    };
  }));
  return {
    ok: true,
    updatedAt: data.updatedAt || null,
    risk: data.risk || null,
    items: items,
  };
}

exports.newsScore = newsScore;
exports.selectNews = selectNews;
exports.translateTitle = translateTitle;
exports.buildNewsPayload = buildNewsPayload;

exports.handler = async function () {
  try {
    const payload = await buildNewsPayload();
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
      body: JSON.stringify(payload),
    };
  } catch (e) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ ok: false, error: "news_unavailable" }),
    };
  }
};
