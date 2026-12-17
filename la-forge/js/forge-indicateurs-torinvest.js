/**
 * Indicateurs Torinvest — hub pédagogique + brouillons Pine Script.
 * Confirmation / lecture, jamais un système de signaux.
 */
(function () {
  "use strict";

  var INDICATORS = [
    {
      id: "ti-structure-liq",
      num: "TI-01",
      family: "Technique · ICT",
      title: "Structure SMC / FVG",
      tagline: "BOS = continuation, CHoCH = changement — machine d’état structure + FVG.",
      status: "live",
      rev: "v9",
      tvUrl: "https://fr.tradingview.com/script/qufscXSR/",
      tf: "H1 · H4 · D1",
      assets: "XAUUSD · indices · majors",
      moduleLinks: [
        { label: "Ouvrir sur TradingView", href: "https://fr.tradingview.com/script/qufscXSR/" },
        { label: "Atlas ICT — Structure", href: "/ict-atlas.html#structure" },
        { label: "Atlas ICT — FVG", href: "/ict-atlas.html#fvg" },
      ],
      serves:
        "Marquer la structure comme en SMC : direction 1=baissier / 2=haussier ; BOS si même sens, CHoCH si retournement ; FVG 3 bougies.",
      notFor:
        "Brouillon pédagogique inspiré des structures SMC classiques (état BOS/CHoCH). Pas un signal. Break au close (corps) par défaut.",
      how: [
        "Direction 2 = haussier, 1 = baissier. Break du high en 2 = BOS ; sinon CHoCH (et inverse sur le low).",
        "Ligne + label au milieu du segment, sur le niveau cassé (pas collé à la bougie).",
        "Lookback 10 = pivots internes de la structure courante.",
        "FVG optionnel : déséquilibre 3 bougies, gris si mitigé.",
      ],
      params: [
        { name: "lookback", def: "10", note: "Fenêtre des pivots de structure" },
        { name: "bodyBreak", def: "true", note: "Break au close (corps)" },
        { name: "hist", def: "10", note: "Nombre de BOS/CHoCH gardés" },
      ],
      pine: `//@version=6
// TI-01 Structure SMC + FVG (Torinvest) v9 — Pine Script v6 (publication TV)
// Machine d etat SMC classique :
//   structureDirection 1 = baissier, 2 = haussier
//   break LOW  + dir==1 -> BOS  | sinon -> CHoCH (passe en 1)
//   break HIGH + dir==2 -> BOS  | sinon -> CHoCH (passe en 2)
// Ligne + label au milieu du niveau casse (style_none)
indicator("TI-01 Structure SMC + FVG v9 (Torinvest)", overlay=true, max_lines_count=60, max_labels_count=60, max_boxes_count=40)

// --- Structures ---
useBody = input.bool(true, "Break au corps (close)", group="Structure")
showCurr = input.bool(true, "Structure courante", group="Structure")
lookback = input.int(10, "Lookback structure", minval=5, maxval=50, group="Structure")
histNbr = input.int(10, "Historique breaks", minval=1, maxval=40, group="Structure")
bullBosCol = input.color(color.silver, "BOS haussier", group="Structure")
bearBosCol = input.color(color.silver, "BOS baissier", group="Structure")
bullChochCol = input.color(color.yellow, "CHoCH haussier", group="Structure")
bearChochCol = input.color(color.yellow, "CHoCH baissier", group="Structure")
currCol = input.color(color.blue, "Structure courante", group="Structure")

// --- FVG ---
showFvg = input.bool(true, "Afficher FVG", group="FVG")
bullFvgCol = input.color(color.new(color.green, 50), "FVG haussier", group="FVG")
bearFvgCol = input.color(color.new(color.red, 50), "FVG baissier", group="FVG")
mitFvgCol = input.color(color.new(color.gray, 50), "FVG mitigé", group="FVG")
fvgHist = input.int(5, "Nb FVG", minval=1, maxval=30, group="FVG")
reduceMit = input.bool(false, "Reduire FVG mitigé", group="FVG")

f_del(ln, lb) =>
    line.delete(ln)
    if not na(lb)
        label.delete(lb)

get_structure_highest_bar(lb) =>
    var int idx = 0
    maxBar = bar_index > lb ? ta.highestbars(high, lb) : ta.highestbars(high, bar_index + 1)
    for i = 0 to lb - 1
        if high[i + 1] > high[i + 2] and high[i] <= high[i + 1] and ((i + 1) * -1) >= maxBar
            idx := (i + 1) * -1
    idx == 0 ? maxBar : idx

get_structure_lowest_bar(lb) =>
    var int idx = 0
    minBar = bar_index > lb ? ta.lowestbars(low, lb) : ta.lowestbars(low, bar_index + 1)
    for i = 0 to lb - 1
        if low[i + 1] < low[i + 2] and low[i] >= low[i + 1] and ((i + 1) * -1) >= minBar
            idx := (i + 1) * -1
    idx == 0 ? minBar : idx

var array<line> structLines = array.new_line()
var array<label> structLabels = array.new_label()
var array<box> fvgBoxes = array.new_box()
var array<bool> fvgTypes = array.new_bool()
var array<label> fvgLabels = array.new_label()
var array<bool> fvgMit = array.new_bool()

var float structureHigh = 0.0
var float structureLow = 0.0
var int structureHighStartIndex = 0
var int structureLowStartIndex = 0
var int structureDirection = 0
var line structureHighLine = na
var line structureLowLine = na

if bar_index == 0
    structureHighStartIndex := bar_index
    structureLowStartIndex := bar_index
    structureHigh := high
    structureLow := low

// --- FVG ---
isBullFVG = high[3] < low[1]
isBearFVG = low[3] > high[1]

if showFvg and isBullFVG
    bx = box.new(bar_index - 2, low[1], bar_index[1], high[3], border_color=color.new(color.green, 100), bgcolor=bullFvgCol)
    lb = label.new(int(math.round((bx.get_left() + bx.get_right()) / 2)), bx.get_top() - (bx.get_top() - bx.get_bottom()) / 2, "FVG", style=label.style_none, textcolor=color.white)
    array.push(fvgBoxes, bx)
    array.push(fvgTypes, true)
    array.push(fvgMit, false)
    array.push(fvgLabels, lb)
    if array.size(fvgBoxes) > fvgHist
        box.delete(array.shift(fvgBoxes))
        array.shift(fvgTypes)
        array.shift(fvgMit)
        label.delete(array.shift(fvgLabels))

if showFvg and isBearFVG
    bx = box.new(bar_index - 2, low[3], bar_index[1], high[1], border_color=color.new(color.red, 100), bgcolor=bearFvgCol)
    lb = label.new(int(math.round((bx.get_left() + bx.get_right()) / 2)), bx.get_top() - (bx.get_top() - bx.get_bottom()) / 2, "FVG", style=label.style_none, textcolor=color.white)
    array.push(fvgBoxes, bx)
    array.push(fvgTypes, false)
    array.push(fvgMit, false)
    array.push(fvgLabels, lb)
    if array.size(fvgBoxes) > fvgHist
        box.delete(array.shift(fvgBoxes))
        array.shift(fvgTypes)
        array.shift(fvgMit)
        label.delete(array.shift(fvgLabels))

if showFvg and array.size(fvgBoxes) > 0
    for i = array.size(fvgBoxes) - 1 to 0
        value = array.get(fvgBoxes, i)
        if array.get(fvgTypes, i)
            if low <= box.get_bottom(value)
                box.delete(value)
                label.delete(array.get(fvgLabels, i))
                array.remove(fvgBoxes, i)
                array.remove(fvgTypes, i)
                array.remove(fvgMit, i)
                array.remove(fvgLabels, i)
            else
                if low < box.get_top(value)
                    box.set_bgcolor(value, mitFvgCol)
                    array.set(fvgMit, i, true)
                    if reduceMit
                        box.set_top(value, low)
                box.set_right(value, bar_index)
                label.set_x(array.get(fvgLabels, i), int(math.round((box.get_left(value) + box.get_right(value)) / 2)))
                label.set_y(array.get(fvgLabels, i), box.get_top(value) - (box.get_top(value) - box.get_bottom(value)) / 2)
        else
            if high >= box.get_top(value)
                box.delete(value)
                label.delete(array.get(fvgLabels, i))
                array.remove(fvgBoxes, i)
                array.remove(fvgTypes, i)
                array.remove(fvgMit, i)
                array.remove(fvgLabels, i)
            else
                if high > box.get_bottom(value)
                    box.set_bgcolor(value, mitFvgCol)
                    array.set(fvgMit, i, true)
                    if reduceMit
                        box.set_bottom(value, high)
                box.set_right(value, bar_index)
                label.set_x(array.get(fvgLabels, i), int(math.round((box.get_left(value) + box.get_right(value)) / 2)))
                label.set_y(array.get(fvgLabels, i), box.get_top(value) - (box.get_top(value) - box.get_bottom(value)) / 2)

// --- Structure breaks ---
structureMaxBar = bar_index + get_structure_highest_bar(lookback)
structureMinBar = bar_index + get_structure_lowest_bar(lookback)
lowBreakPx = useBody ? close : low
highBreakPx = useBody ? close : high

isLowBroken = (lowBreakPx < structureLow and lowBreakPx[1] >= structureLow and lowBreakPx[2] >= structureLow and lowBreakPx[3] >= structureLow and bar_index[1] > structureLowStartIndex and bar_index[2] > structureLowStartIndex and bar_index[3] > structureLowStartIndex) or (structureDirection == 2 and lowBreakPx < structureLow)
isHighBroken = (highBreakPx > structureHigh and highBreakPx[1] <= structureHigh and highBreakPx[2] <= structureHigh and highBreakPx[3] <= structureHigh and bar_index[1] > structureHighStartIndex and bar_index[2] > structureHighStartIndex and bar_index[3] > structureHighStartIndex) or (structureDirection == 1 and highBreakPx > structureHigh)

f_trim_hist() =>
    if array.size(structLines) >= histNbr
        f_del(array.get(structLines, 0), array.get(structLabels, 0))
        array.remove(structLabels, 0)
        array.remove(structLines, 0)

if isLowBroken
    f_trim_hist()
    if structureDirection == 1
        array.push(structLines, line.new(structureLowStartIndex, structureLow, bar_index, structureLow, color=bearBosCol, width=1))
        array.push(structLabels, label.new(int(math.round((bar_index + structureLowStartIndex) / 2)), structureLow, "BOS", style=label.style_none, textcolor=bearBosCol))
    else
        array.push(structLines, line.new(structureLowStartIndex, structureLow, bar_index, structureLow, color=bearChochCol, width=1))
        array.push(structLabels, label.new(int(math.round((bar_index + structureLowStartIndex) / 2)), structureLow, "CHoCH", style=label.style_none, textcolor=bearChochCol))
    structureDirection := 1
    structureHighStartIndex := structureMaxBar
    structureLowStartIndex := bar_index
    structureHigh := high[bar_index - structureHighStartIndex]
    structureLow := low

else if isHighBroken
    f_trim_hist()
    if structureDirection == 2
        array.push(structLines, line.new(structureHighStartIndex, structureHigh, bar_index, structureHigh, color=bullBosCol, width=1))
        array.push(structLabels, label.new(int(math.round((bar_index + structureHighStartIndex) / 2)), structureHigh, "BOS", style=label.style_none, textcolor=bullBosCol))
    else
        array.push(structLines, line.new(structureHighStartIndex, structureHigh, bar_index, structureHigh, color=bullChochCol, width=1))
        array.push(structLabels, label.new(int(math.round((bar_index + structureHighStartIndex) / 2)), structureHigh, "CHoCH", style=label.style_none, textcolor=bullChochCol))
    structureDirection := 2
    structureHighStartIndex := bar_index
    structureLowStartIndex := structureMinBar
    structureHigh := high
    structureLow := low[bar_index - structureLowStartIndex]

else
    if high > structureHigh and (structureDirection == 0 or structureDirection == 2)
        if not useBody or (bar_index[1] > structureHighStartIndex and bar_index[2] > structureHighStartIndex and bar_index[3] > structureHighStartIndex)
            structureHigh := high
            structureHighStartIndex := bar_index
    else if low < structureLow and (structureDirection == 0 or structureDirection == 1)
        if not useBody or (bar_index[1] > structureLowStartIndex and bar_index[2] > structureLowStartIndex and bar_index[3] > structureLowStartIndex)
            structureLow := low
            structureLowStartIndex := bar_index

if showCurr
    if not na(structureHighLine)
        line.delete(structureHighLine)
    if not na(structureLowLine)
        line.delete(structureLowLine)
    structureHighLine := line.new(structureHighStartIndex, structureHigh, bar_index, structureHigh, color=currCol, width=1)
    structureLowLine := line.new(structureLowStartIndex, structureLow, bar_index, structureLow, color=currCol, width=1)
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
      pine: `//@version=6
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
      pine: `//@version=6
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
      pine: `//@version=6
indicator("TI-04 Régime macro proxy (Torinvest)", overlay=false)
riskSym = input.symbol("TVC:SPX", "Proxy risk")
usdSym = input.symbol("TVC:DXY", "Proxy dollar")
r = request.security(riskSym, "1D", close)
u = request.security(usdSym, "1D", close)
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
      pine: `//@version=6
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
      (ind.tvUrl
        ? '<p class="ti-tv"><a class="btn btn-primary" href="' +
          escapeHtml(ind.tvUrl) +
          '" target="_blank" rel="noopener noreferrer">Ajouter depuis TradingView</a></p>'
        : "") +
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
      '<details class="ti-pine"><summary>Code Pine Script' +
      (ind.rev ? " " + escapeHtml(ind.rev) : "") +
      (ind.status === "live"
        ? " (référence — script publié)"
        : " (brouillon — coller dans TradingView)") +
      "</summary>" +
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
