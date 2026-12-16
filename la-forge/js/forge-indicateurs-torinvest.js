/**
 * Indicateurs Torinvest — hub pédagogique + brouillons Pine Script v5.
 * Confirmation / lecture, jamais un système de signaux.
 */
(function () {
  "use strict";

  var INDICATORS = [
    {
      id: "ti-structure-liq",
      num: "TI-01",
      family: "Technique · ICT",
      title: "Structure & liquidité (ICT-lite)",
      tagline: "BOS / MSS stylisés + zones de liquidité proches des swings.",
      status: "draft",
      tf: "M15 · H1 · H4",
      assets: "XAUUSD · indices · majors",
      moduleLinks: [
        { label: "F5 — Price Action", href: "/course/index.html" },
        { label: "Atlas ICT", href: "/ict-atlas.html" },
      ],
      serves:
        "Visualiser rapidement les swings et les poches de liquidité au-dessus/au-dessous des extrêmes récents — pour appuyer une lecture structure, pas pour entrer au hasard.",
      notFor:
        "Ce n’est pas un détecteur de BOS « officiel ICT » ni un signal buy/sell. Les labels sont heuristiques ; la validation reste humaine.",
      how: [
        "Identifier le dernier swing haut / bas pertinent sur ton TF de biais.",
        "Noter où la liquidité est susceptible d’être (equal highs/lows, stop pools).",
        "Attendre une réaction structurelle (MSS / displacement) avant tout plan.",
        "Utiliser l’outil comme check-list visuelle, pas comme déclencheur.",
      ],
      params: [
        { name: "lookback", def: "20", note: "Fenêtre des swings" },
        { name: "liqPad", def: "0.05%", note: "Marge autour des extrêmes" },
      ],
      pine: `//@version=5
indicator("TI-01 Structure & liquidité (Torinvest)", overlay=true, max_boxes_count=50)
lookback = input.int(20, "Lookback swings", minval=5)
padPct = input.float(0.05, "Pad liquidité %", step=0.01) / 100
ph = ta.pivothigh(high, lookback, lookback)
pl = ta.pivotlow(low, lookback, lookback)
var float lastPh = na
var float lastPl = na
if not na(ph)
    lastPh := ph
if not na(pl)
    lastPl := pl
plot(lastPh, "Swing High", color=color.new(#ffd700, 30), style=plot.style_stepline)
plot(lastPl, "Swing Low", color=color.new(#5eead4, 30), style=plot.style_stepline)
if not na(lastPh)
    line.new(bar_index-1, lastPh*(1+padPct), bar_index, lastPh*(1+padPct), color=color.new(#e07a6a, 60), width=1)
if not na(lastPl)
    line.new(bar_index-1, lastPl*(1-padPct), bar_index, lastPl*(1-padPct), color=color.new(#3dcf8e, 60), width=1)
`,
    },
    {
      id: "ti-sessions",
      num: "TI-02",
      family: "Technique · Sessions",
      title: "Sessions & killzones",
      tagline: "Asie · Londres · New York — fenêtres horaires Torinvest.",
      status: "draft",
      tf: "M5 · M15 · M30",
      assets: "XAUUSD · FX · US100",
      moduleLinks: [
        { label: "F3 — Timeframes / sessions", href: "/course/index.html" },
        { label: "Calendrier lives", href: "/calendar.html" },
      ],
      serves:
        "Mettre en évidence les sessions et killzones pour cadrer l’attention et le risque — surtout sur métaux et indices.",
      notFor:
        "Une killzone n’est pas un ordre d’achat. Hors session, le bruit et les spreads peuvent invalider le plan.",
      how: [
        "Fixe ton fuseau (souvent Europe/Paris ou exchange).",
        "Trade prioritaire dans ta killzone définie en formation.",
        "Hors zone : taille réduite ou no-trade.",
        "Combine avec structure (TI-01), jamais seul.",
      ],
      params: [
        { name: "tz", def: "Europe/Paris", note: "Fuseau d’affichage" },
        { name: "london", def: "08:00–11:00", note: "Killzone Londres (exemple)" },
        { name: "ny", def: "14:30–17:00", note: "Killzone NY (exemple)" },
      ],
      pine: `//@version=5
indicator("TI-02 Sessions & killzones (Torinvest)", overlay=true)
tz = input.string("Europe/Paris", "Fuseau")
lOpen = input.session("0800-1100", "Killzone Londres")
nOpen = input.session("1430-1700", "Killzone New York")
aOpen = input.session("0100-0600", "Session Asie")
inL = not na(time(timeframe.period, lOpen, tz))
inN = not na(time(timeframe.period, nOpen, tz))
inA = not na(time(timeframe.period, aOpen, tz))
bgcolor(inL ? color.new(#ffd700, 90) : na, title="Londres")
bgcolor(inN ? color.new(#5eead4, 90) : na, title="New York")
bgcolor(inA ? color.new(#9aa3b5, 93) : na, title="Asie")
`,
    },
    {
      id: "ti-premium-discount",
      num: "TI-03",
      family: "Technique · Dealing range",
      title: "Premium / Discount",
      tagline: "Équilibre 50 % du range range — zone chère vs bon marché (ICT).",
      status: "draft",
      tf: "H1 · H4 · D1",
      assets: "Tous liquides",
      moduleLinks: [
        { label: "Atlas ICT — PD arrays", href: "/ict-atlas.html" },
        { label: "F5 — Price Action", href: "/course/index.html" },
      ],
      serves:
        "Situer le prix dans le dealing range (premium / equilibrium / discount) pour filtrer les entrées dans le sens du biais.",
      notFor:
        "Acheter systématiquement en discount ou vendre en premium sans biais et sans structure = erreur classique.",
      how: [
        "Définis le range (swing bas → swing haut) du cycle en cours.",
        "Equilibrium ≈ 50 % ; au-dessus = premium, en-dessous = discount.",
        "Cherche les setups longs plutôt en discount si biais haussier (et inverse).",
        "Recalcule le range après un vrai break de structure.",
      ],
      params: [
        { name: "left/right", def: "10 / 10", note: "Pivots du range" },
      ],
      pine: `//@version=5
indicator("TI-03 Premium / Discount (Torinvest)", overlay=true)
lb = input.int(10, "Pivot left")
rb = input.int(10, "Pivot right")
ph = ta.pivothigh(high, lb, rb)
pl = ta.pivotlow(low, lb, rb)
var float rngHi = na
var float rngLo = na
if not na(ph)
    rngHi := ph
if not na(pl)
    rngLo := pl
eq = (rngHi + rngLo) / 2
plot(rngHi, "Range High", color=color.new(#e07a6a, 20))
plot(eq, "Equilibrium", color=color.new(#ffd700, 0), style=plot.style_stepline)
plot(rngLo, "Range Low", color=color.new(#3dcf8e, 20))
fill(plot(rngHi), plot(eq), color=color.new(#e07a6a, 92), title="Premium")
fill(plot(eq), plot(rngLo), color=color.new(#3dcf8e, 92), title="Discount")
`,
    },
    {
      id: "ti-macro-regime",
      num: "TI-04",
      family: "Macro · Régime",
      title: "Régime macro (proxy desk)",
      tagline: "Lecture conditionnelle via symboles liés (DXY, yields, risk) — pas un timer.",
      status: "draft",
      tf: "H4 · D1",
      assets: "XAU · equities · DXY",
      moduleLinks: [
        { label: "Intelligence Économique", href: "/intelligence-economique/index.html" },
        { label: "Macro Edge", href: "/macro-edge.html" },
        { label: "IE28 — Intermarchés", href: "/intelligence-economique/index.html" },
      ],
      serves:
        "Afficher un bandeau de régime simplifié (risk-on / risk-off / mixte) à partir de proxies — pour cadrer le biais, pas pour timer une entrée M5.",
      notFor:
        "Les corrélations cassent. Ce n’est ni FRED temps réel ni un scoring monétariste complet. Toujours confronter aux données officielles (desk / IE29).",
      how: [
        "Choisis des symboles proxies disponibles sur ton compte TV (ex. DXY, US10Y, ES).",
        "Interprète le régime comme hypothèse conditionnelle.",
        "Invalide si les proxies divergent ou si un print macro change le récit.",
        "Croise avec TI-01/03 et ta thèse IE30.",
      ],
      params: [
        { name: "riskSym", def: "à configurer", note: "Ex. indice / equities" },
        { name: "dollarSym", def: "à configurer", note: "Ex. DXY / USD" },
      ],
      pine: `//@version=5
indicator("TI-04 Régime macro proxy (Torinvest)", overlay=false)
riskSym = input.symbol("TVC:SPX", "Proxy risk")
usdSym = input.symbol("TVC:DXY", "Proxy dollar")
r = request.security(riskSym, "D", close)
u = request.security(usdSym, "D", close)
rMom = ta.roc(r, 10)
uMom = ta.roc(u, 10)
// Heuristique pédagogique : risk↑ + dollar↓ ≈ risk-on ; inverse ≈ risk-off
score = 0
score := rMom > 0 ? score + 1 : score - 1
score := uMom < 0 ? score + 1 : score - 1
regime = score >= 1 ? "Risk-on (hyp.)" : score <= -1 ? "Risk-off (hyp.)" : "Mixte / transition"
plot(score, "Score régime", color=#ffd700)
hline(0, "Neutre", color=color.new(#9aa3b5, 40))
var table t = table.new(position.top_right, 1, 1)
if barstate.islast
    table.cell(t, 0, 0, regime, bgcolor=color.new(#12121a, 20), text_color=#ffd700)
`,
    },
    {
      id: "ti-confluence",
      num: "TI-05",
      family: "Process · Checklist",
      title: "Confluence checklist Torinvest",
      tagline: "Score pédagogique : session + structure + PD + régime — pas un automatisme.",
      status: "draft",
      tf: "Tous (filtre avant exécution)",
      assets: "Tous",
      moduleLinks: [
        { label: "Formation ÉLITE", href: "/course/index.html" },
        { label: "Journal", href: "/journal.html" },
      ],
      serves:
        "Compter combien de conditions Torinvest sont alignées avant d’envisager un trade — discipline et journalisation.",
      notFor:
        "Un score élevé ≠ ordre marché. Pas de sizing automatique, pas de promesse de rendement.",
      how: [
        "Coche mentalement : killzone OK ? Structure claire ? PD aligné au biais ? Régime non contradictoire ?",
        "En dessous de ton seuil (ex. 3/4) : passe ou réduis fortement.",
        "Note le score dans le Journal après chaque trade.",
        "Revois les faux positifs en revue hebdo.",
      ],
      params: [
        { name: "seuil", def: "3 / 4", note: "Seuil discipline personnel" },
      ],
      pine: `//@version=5
indicator("TI-05 Confluence checklist (Torinvest)", overlay=false)
inKz = input.bool(true, "Killzone active ? (manuel)")
structOk = input.bool(true, "Structure claire ? (manuel)")
pdOk = input.bool(true, "Premium/Discount aligné ? (manuel)")
macroOk = input.bool(false, "Régime macro OK ? (manuel)")
score = (inKz ? 1 : 0) + (structOk ? 1 : 0) + (pdOk ? 1 : 0) + (macroOk ? 1 : 0)
plot(score, "Score confluence", color=#ffd700, style=plot.style_columns)
hline(3, "Seuil discipline", color=color.new(#5eead4, 40))
`,
    },
  ];

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusBadge(st) {
    if (st === "live") return '<span class="ti-badge ti-badge--live">Publié TV</span>';
    return '<span class="ti-badge ti-badge--draft">Brouillon Pine · à publier</span>';
  }

  function renderCard(ind) {
    var links = (ind.moduleLinks || [])
      .map(function (l) {
        return '<a class="ti-chip" href="' + escapeHtml(l.href) + '">' + escapeHtml(l.label) + "</a>";
      })
      .join("");
    var how = (ind.how || [])
      .map(function (h) {
        return "<li>" + escapeHtml(h) + "</li>";
      })
      .join("");
    var params = (ind.params || [])
      .map(function (p) {
        return (
          "<tr><td><code>" +
          escapeHtml(p.name) +
          "</code></td><td>" +
          escapeHtml(p.def) +
          "</td><td>" +
          escapeHtml(p.note) +
          "</td></tr>"
        );
      })
      .join("");
    return (
      '<article class="ti-card" id="' +
      escapeHtml(ind.id) +
      '" data-family="' +
      escapeHtml(ind.family) +
      '">' +
      '<header class="ti-card-head">' +
      '<div><span class="ti-num">' +
      escapeHtml(ind.num) +
      "</span> " +
      statusBadge(ind.status) +
      '<h2>' +
      escapeHtml(ind.title) +
      "</h2>" +
      '<p class="ti-tagline">' +
      escapeHtml(ind.tagline) +
      "</p></div>" +
      '<div class="ti-meta">' +
      "<div><strong>TF</strong> " +
      escapeHtml(ind.tf) +
      "</div>" +
      "<div><strong>Actifs</strong> " +
      escapeHtml(ind.assets) +
      "</div>" +
      "<div><strong>Famille</strong> " +
      escapeHtml(ind.family) +
      "</div></div></header>" +
      '<div class="ti-links">' +
      links +
      "</div>" +
      '<div class="ti-grid">' +
      '<section><h3>À quoi ça sert</h3><p>' +
      escapeHtml(ind.serves) +
      "</p></section>" +
      '<section class="ti-warn"><h3>Ce que ça ne fait pas</h3><p>' +
      escapeHtml(ind.notFor) +
      "</p></section></div>" +
      "<h3>Process Torinvest</h3><ol class=\"ti-how\">" +
      how +
      "</ol>" +
      "<h3>Paramètres</h3>" +
      '<table class="ti-params"><thead><tr><th>Param</th><th>Défaut</th><th>Note</th></tr></thead><tbody>' +
      params +
      "</tbody></table>" +
      '<details class="ti-pine"><summary>Code Pine Script v5 (brouillon — coller dans TradingView)</summary>' +
      '<pre class="ti-code"><code>' +
      escapeHtml(ind.pine) +
      "</code></pre>" +
      '<button type="button" class="btn btn-secondary btn-sm ti-copy" data-copy="' +
      escapeHtml(ind.id) +
      '">Copier le script</button></details>' +
      "</article>"
    );
  }

  function filterFamily(list, fam) {
    if (!fam || fam === "all") return list;
    return list.filter(function (i) {
      return i.family.indexOf(fam) === 0 || i.family.indexOf(fam) >= 0;
    });
  }

  window.TORINVEST_INDICATORS = INDICATORS;
  window.getTorinvestIndicatorById = function (id) {
    return INDICATORS.find(function (i) {
      return i.id === id;
    }) || null;
  };

  window.renderTorinvestIndicators = function renderTorinvestIndicators() {
    var root = document.getElementById("ti-root");
    if (!root) return;
    var search = document.getElementById("ti-search");
    var filter = document.getElementById("ti-filter");
    var count = document.getElementById("ti-count");

    function paint() {
      var q = (search && search.value ? search.value : "").trim().toLowerCase();
      var fam = filter && filter.value ? filter.value : "all";
      var rows = filterFamily(INDICATORS, fam === "all" ? null : fam);
      if (q) {
        rows = rows.filter(function (i) {
          return (
            (i.title + " " + i.tagline + " " + i.family + " " + i.num)
              .toLowerCase()
              .indexOf(q) >= 0
          );
        });
      }
      if (count) count.textContent = rows.length + " / " + INDICATORS.length + " outils";
      root.innerHTML = rows.map(renderCard).join("") ||
        '<p class="ti-empty">Aucun indicateur pour ce filtre.</p>';
      root.querySelectorAll(".ti-copy").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ind = getTorinvestIndicatorById(btn.getAttribute("data-copy"));
          if (!ind || !navigator.clipboard) return;
          navigator.clipboard.writeText(ind.pine).then(function () {
            btn.textContent = "Copié ✓";
            setTimeout(function () {
              btn.textContent = "Copier le script";
            }, 1600);
          });
        });
      });
    }

    if (search) search.addEventListener("input", paint);
    if (filter) filter.addEventListener("change", paint);
    paint();
  };

  document.addEventListener("DOMContentLoaded", async function () {
    if (!document.getElementById("ti-root")) return;
    if (typeof initForgeGate === "function") {
      var me = await initForgeGate({ requirePremium: true });
      if (!me) return;
    }
    renderTorinvestIndicators();
  });
})();
