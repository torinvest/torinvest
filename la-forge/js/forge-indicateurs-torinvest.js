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
      tagline: "Dernier SH/SL — BOS = continuation, CHoCH = break contre le biais. Sans spam HH/HL.",
      status: "draft",
      tf: "H1 · H4 · D1 (swing length plus large = structure externe)",
      assets: "XAUUSD · indices · majors",
      moduleLinks: [
        { label: "F5 — Price Action", href: "/course/index.html" },
        { label: "Atlas ICT", href: "/ict-atlas.html" },
      ],
      serves:
        "Lire la structure externe : BOS dans le sens du biais, CHoCH contre. Outil pédagogique, pas un labeler SMC pro.",
      notFor:
        "Ne remplace pas la lecture manuelle. Pas de HH/HL/LH/LL automatiques (volontaire) — trop de faux tags. Sur D1/W1 augmente swing length (10–20).",
      how: [
        "Swing length = taille de structure (10+ sur D1, 5–8 sur H1).",
        "BOS = close qui casse le dernier swing DANS le sens du biais déjà établi.",
        "CHoCH = close qui casse le dernier swing CONTRE le biais (premier retournement).",
        "Labels au niveau cassé. Pivots H/L optionnels (off par défaut).",
      ],
      params: [
        { name: "swingLen", def: "10", note: "Structure externe (plus grand = moins de bruit)" },
        { name: "showPivot", def: "false", note: "Afficher H/L (pas HH/HL)" },
      ],
      pine: `//@version=5
// TI-01 Structure ICT-lite v5 (Torinvest)
// Regle simple (SMC/ICT pedagogique) :
//  - On ne tague PAS chaque pivot en HH/HL/LH/LL (spam)
//  - Dernier swing high / swing low seulement
//  - Close > dernier SH : BOS si deja haussier, CHoCH si on etait baissier
//  - Close < dernier SL : BOS si deja baissier, CHoCH si on etait haussier
//  - Labels places AU NIVEAU casse (pas au low/high de la bougie)
indicator("TI-01 Structure ICT v5 (Torinvest)", overlay=true, max_lines_count=20, max_labels_count=40)

swingLen  = input.int(10, "Swing length (externe)", minval=3, maxval=40)
showPivot = input.bool(false, "Marquer les pivots (H/L)")
showLines = input.bool(true, "Lignes du dernier SH / SL")
showBos   = input.bool(true, "Labels BOS")
showChoch = input.bool(true, "Labels CHoCH")

ph = ta.pivothigh(high, swingLen, swingLen)
pl = ta.pivotlow(low, swingLen, swingLen)

var float sh = na
var float sl = na
var int   shBar = na
var int   slBar = na
var bool  shUsed = false
var bool  slUsed = false
var int   trend = 0
var line  shLine = na
var line  slLine = na

if not na(ph)
    piv = bar_index - swingLen
    sh := ph
    shBar := piv
    shUsed := false
    if showPivot
        label.new(piv, ph, "H",
             style=label.style_label_down,
             color=color.new(#ffd700, 30),
             textcolor=#111111,
             size=size.tiny)
    if showLines
        if not na(shLine)
            line.delete(shLine)
        shLine := line.new(piv, ph, bar_index + 30, ph,
             color=color.new(#e07a6a, 45),
             style=line.style_dotted,
             width=1)

if not na(pl)
    piv = bar_index - swingLen
    sl := pl
    slBar := piv
    slUsed := false
    if showPivot
        label.new(piv, pl, "L",
             style=label.style_label_up,
             color=color.new(#5eead4, 25),
             textcolor=#111111,
             size=size.tiny)
    if showLines
        if not na(slLine)
            line.delete(slLine)
        slLine := line.new(piv, pl, bar_index + 30, pl,
             color=color.new(#3dcf8e, 45),
             style=line.style_dotted,
             width=1)

if showLines and not na(shLine)
    line.set_x2(shLine, bar_index + 5)
if showLines and not na(slLine)
    line.set_x2(slLine, bar_index + 5)

bullBreak = not na(sh) and not shUsed and close[1] <= sh and close > sh
bearBreak = not na(sl) and not slUsed and close[1] >= sl and close < sl

if bullBreak
    shUsed := true
    isChoch = trend == -1
    txt = isChoch ? "CHoCH" : "BOS"
    col = isChoch ? color.new(#5eead4, 15) : color.new(#3dcf8e, 20)
    if (isChoch and showChoch) or (not isChoch and showBos)
        label.new(bar_index, sh, txt,
             style=label.style_label_down,
             color=col,
             textcolor=#111111,
             size=size.small)
    trend := 1

if bearBreak
    slUsed := true
    isChoch = trend == 1
    txt = isChoch ? "CHoCH" : "BOS"
    col = isChoch ? color.new(#f0a0a0, 15) : color.new(#e07a6a, 20)
    if (isChoch and showChoch) or (not isChoch and showBos)
        label.new(bar_index, sl, txt,
             style=label.style_label_up,
             color=col,
             textcolor=#111111,
             size=size.small)
    trend := -1

plot(showLines ? sh : na, "Last SH", color=color.new(#e07a6a, 70), style=plot.style_linebr)
plot(showLines ? sl : na, "Last SL", color=color.new(#3dcf8e, 70), style=plot.style_linebr)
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
      tagline: "Range roulant 50 % — premium / discount qui suit le marché.",
      status: "draft",
      tf: "H1 · H4 (D1 = contexte seulement)",
      assets: "Tous liquides",
      moduleLinks: [
        { label: "Atlas ICT — PD arrays", href: "/ict-atlas.html" },
        { label: "F5 — Price Action", href: "/course/index.html" },
      ],
      serves:
        "Situer le prix vs equilibrium d’une fenêtre récente (premium / discount) pour filtrer — le range se recalcule, il ne reste pas collé au ATH.",
      notFor:
        "Acheter « parce que discount » sans biais ni structure. Sur un crash D1, baisse len ou passe H1/H4.",
      how: [
        "Choisis une fenêtre (ex. 40–80 bars sur H1/H4) = dealing range roulant.",
        "Equilibrium = milieu high/low de la fenêtre ; premium au-dessus, discount en-dessous.",
        "Longs plutôt en discount si biais haussier (et inverse) — filtre, pas trigger.",
        "Si le marché trend fort, le range suit : ce n’est plus un range « mort » figé.",
      ],
      params: [
        { name: "len", def: "60", note: "Fenêtre du dealing range (bars)" },
      ],
      pine: `//@version=5
// TI-03 — Premium / Discount v2 (range roulant = suit le marché)
indicator("TI-03 Premium / Discount v2 (Torinvest)", overlay=true)
len = input.int(60, "Fenêtre range (bars)", minval=10, maxval=300)
rngHi = ta.highest(high, len)
rngLo = ta.lowest(low, len)
eq = math.avg(rngHi, rngLo)
pHi = plot(rngHi, "Range High", color=color.new(#e07a6a, 25))
pEq = plot(eq, "Equilibrium", color=#ffd700, linewidth=2)
pLo = plot(rngLo, "Range Low", color=color.new(#3dcf8e, 25))
fill(pHi, pEq, color=color.new(#e07a6a, 92), title="Premium")
fill(pEq, pLo, color=color.new(#3dcf8e, 92), title="Discount")
inDiscount = close < eq
plotshape(inDiscount, title="Discount", style=shape.circle, location=location.belowbar, color=color.new(#3dcf8e, 70), size=size.tiny)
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
