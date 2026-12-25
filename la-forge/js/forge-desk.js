/**
 * TORINVEST DESK — cockpit membre.
 */
(function () {
  "use strict";

  var state = { view: "overview", data: null, me: null, macroIntel: null, scenarios: null };

  function studentAiError(err) {
    var s = String(err || "");
    if (!s) return "";
    if (/preview=|keys=|worker_ai_http_|texte IA illisible/.test(s)) {
      return "L’IA a répondu, mais le texte du rapport n’a pas pu être lu. Régénère le rapport.";
    }
    return s;
  }

  function studentReportMarkdown(md) {
    var text = String(md || "");
    var cut = text.search(/(?:^|\n)## Annexe déterministe/);
    if (cut >= 0) text = text.slice(0, cut);
    return text.trim() || "Donnée indisponible";
  }

  function chartNumber(n, digits) {
    var x = Number(n);
    if (!isFinite(x)) return "Donnée indisponible";
    return x.toLocaleString("fr-FR", { maximumFractionDigits: digits == null ? 2 : digits });
  }

  function renderChartSvg(chart) {
    var pts = (chart && chart.points) || [];
    if (pts.length < 2) return "";
    var w = 640;
    var h = 210;
    var padL = 8;
    var padR = 16;
    var padT = 16;
    var padB = 28;
    var values = pts.map(function (p) { return Number(p.value); }).filter(function (v) { return isFinite(v); });
    if (values.length < 2) return "";
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    var span = max - min;
    function xAt(i) {
      return padL + (i * (w - padL - padR)) / (pts.length - 1);
    }
    function yAt(v) {
      return padT + ((max - v) / span) * (h - padT - padB);
    }
    var line = pts.map(function (p, i) {
      return xAt(i).toFixed(1) + "," + yAt(Number(p.value)).toFixed(1);
    }).join(" ");
    var area = padL + "," + (h - padB) + " " + line + " " + xAt(pts.length - 1).toFixed(1) + "," + (h - padB);
    var first = pts[0];
    var last = pts[pts.length - 1];
    var stroke = chart.id === "XAUUSD" ? "#ffd700" : "#7dd3fc";
    return (
      '<svg class="desk-chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(chart.title + " " + chart.symbol) + '">' +
      '<polyline class="desk-chart-area" fill="' + stroke + '" points="' + area + '"></polyline>' +
      '<polyline fill="none" stroke="' + stroke + '" stroke-width="2.4" points="' + line + '"></polyline>' +
      '<text x="' + padL + '" y="' + (h - 8) + '">' + esc(first.day || "") + "</text>" +
      '<text x="' + (w - padR) + '" y="' + (h - 8) + '" text-anchor="end">' + esc(last.day || "") + "</text>" +
      "</svg>"
    );
  }

  function renderReportCharts(charts) {
    if (!charts || !charts.length) {
      return '<p class="desk-muted">Ce rapport n’a pas de graphique de l’or et du dollar.</p>';
    }
    var html = '<div class="desk-chart-grid">';
    charts.forEach(function (chart) {
      var ch = chart.changePct != null && isFinite(chart.changePct)
        ? (chart.changePct > 0 ? "+" : "") + chart.changePct.toFixed(2) + " %"
        : "";
      var tone = chart.changePct > 0 ? "is-up" : chart.changePct < 0 ? "is-down" : "";
      html += '<article class="desk-chart-card ' + tone + '">';
      html += '<div class="desk-chart-top"><span>' + esc(chart.title || "") + "</span><b>" + esc(chart.symbol || "") + "</b></div>";
      if (chart.ok && chart.value != null) {
        html += '<div class="desk-chart-price">' + esc(chartNumber(chart.value, chart.id === "DXY" ? 3 : 2)) + "</div>";
        html += '<div class="desk-chart-ch">' + esc(ch || "variation indisponible") + "</div>";
      } else {
        html += '<div class="desk-chart-price desk-ko">Donnée indisponible</div>';
      }
      html += renderChartSvg(chart);
      if (chart.drawable && chart.points && chart.points.length >= 2) {
        var vals = chart.points.map(function (p) { return Number(p.value); }).filter(function (v) { return isFinite(v); });
        var digits = chart.id === "DXY" ? 3 : 2;
        if (vals.length >= 2) {
          html += '<p class="desk-muted">Plus bas ' + esc(chartNumber(Math.min.apply(null, vals), digits)) +
            " · plus haut " + esc(chartNumber(Math.max.apply(null, vals), digits)) + "</p>";
        }
      }
      if (chart.reason) html += '<p class="desk-muted">' + esc(chart.reason) + "</p>";
      html += '<p class="desk-muted">' + esc(chart.seriesLabel || "") + "</p>";
      html += '<p class="desk-muted">Source : ' + esc(chart.source || "indisponible");
      if (chart.asOf) html += " · " + esc(shortDate(chart.asOf));
      html += "</p>";
      if (chart.note) html += '<p class="desk-muted">' + esc(chart.note) + "</p>";
      html += "</article>";
    });
    html += "</div>";
    return html;
  }

  function linkWikiConcepts(box) {
    if (!box) return;
    fetch("/api/wikieconomics/index", { credentials: "include", headers: { Accept: "application/json" } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !data.items) return;
        var html = box.innerHTML;
        data.items.forEach(function (item) {
          var names = [item.nameFr, item.nameEn].concat(item.synonyms || []).filter(function (name) { return name && name.length > 5; });
          names.forEach(function (name) {
            var safe = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            var re = new RegExp(safe, "i");
            if (!re.test(html) || html.indexOf("fiche=" + item.id) >= 0) return;
            html = html.replace(re, '<a href="/wikieconomics.html?fiche=' + encodeURIComponent(item.id) + '">' + name + "</a>");
          });
        });
        box.innerHTML = html;
      })
      .catch(function () {});
  }

  function renderReportHtml(md) {
    var lines = String(md || "").split(/\n/);
    var html = "";
    var inList = false;
    function closeList() {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
    }
    function inline(s) {
      return esc(s)
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");
    }
    var openBlock = false;
    lines.forEach(function (line) {
      var t = line.trim();
      if (!t) {
        closeList();
        return;
      }
      if (/^---+$/.test(t)) {
        closeList();
        html += "<hr>";
        return;
      }
      if (/^###\s+/.test(t) || /^##\s+/.test(t)) {
        closeList();
        if (openBlock) html += "</section>";
        openBlock = true;
        html += '<section class="desk-report-block"><h3>' + inline(t.replace(/^#+\s+/, "")) + "</h3>";
        return;
      }
      if (/^[-*]\s+/.test(t)) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += "<li>" + inline(t.replace(/^[-*]\s+/, "")) + "</li>";
        return;
      }
      closeList();
      var step = t.match(/^\*\*(Ce qui s['’]est passé|Pourquoi ça compte|Ce qu['’]il ne faut pas en conclure)\.\*\*\s*(.*)$/);
      if (step) {
        var kind = /passé/.test(step[1]) ? "is-fact" : /Pourquoi/.test(step[1]) ? "is-why" : "is-limit";
        html += '<div class="desk-step ' + kind + '"><b>' + esc(step[1]) + "</b><p>" + inline(step[2] || "") + "</p></div>";
        return;
      }
      html += "<p>" + inline(t) + "</p>";
    });
    closeList();
    if (openBlock) html += "</section>";
    return html || "<p>Donnée indisponible</p>";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function api(path, options) {
    var opts = Object.assign(
      { credentials: "include", headers: { "Content-Type": "application/json" } },
      options || {}
    );
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = null;
    if (ctrl && opts.timeoutMs) {
      opts.signal = ctrl.signal;
      timer = setTimeout(function () { ctrl.abort(); }, opts.timeoutMs);
    }
    return fetch(path, opts).then(function (r) {
      return r.text().then(function (text) {
        var j = null;
        try { j = JSON.parse(text); } catch (e) {
          throw new Error("Le Desk n’a pas renvoyé les données Japon.");
        }
        if (!r.ok) throw new Error(j.message || j.error || "Erreur");
        return j;
      });
    }).catch(function (err) {
      if (err && err.name === "AbortError") throw new Error("La lecture Japon a dépassé le délai. Rouvre la rubrique.");
      throw err;
    }).finally(function () {
      if (timer) clearTimeout(timer);
    });
  }

  function statusClass(p) {
    if (!p) return "desk-off";
    if (p.disabled) return "desk-off";
    return p.ok ? "desk-ok" : "desk-ko";
  }

  var SYMBOL_NAMES = {
    XAUUSD: "Or",
    XAGUSD: "Argent",
    COPPER: "Cuivre",
    DXY: "Dollar",
    EURUSD: "Euro / dollar",
    GBPUSD: "Livre / dollar",
    USDJPY: "Dollar / yen",
    USDCHF: "Dollar / franc suisse",
    USDCAD: "Dollar / dollar canadien",
    AUDUSD: "Dollar australien / dollar",
    NZDUSD: "Dollar néo-zélandais / dollar",
    EURJPY: "Euro / yen",
    GBPJPY: "Livre / yen",
    AUDJPY: "Dollar australien / yen",
    SPX: "S&P 500",
    NASDAQ: "Nasdaq",
    DOW: "Dow Jones",
    RUSSELL: "Russell 2000",
    DAX: "DAX",
    CAC40: "CAC 40",
    NIKKEI: "Nikkei",
    WTI: "Pétrole WTI",
    BRENT: "Pétrole Brent",
    NATGAS: "Gaz naturel",
    TTF: "Gaz européen",
    BTC: "Bitcoin",
    ETH: "Ether",
    SOL: "Solana",
    US02Y: "Taux US à 2 ans",
    US05Y: "Taux US à 5 ans",
    US10Y: "Taux US à 10 ans",
    US30Y: "Taux US à 30 ans",
    REAL10Y: "Taux réel US à 10 ans",
    T10Y2Y: "Écart 10 ans − 2 ans",
  };

  var MACRO_HELP = {
    cpi: "Indice des prix à la consommation aux États-Unis. Ce n’est pas encore le taux d’inflation en pourcentage.",
    coreCpi: "Même indice des prix, sans l’alimentation ni l’énergie.",
    pce: "Autre mesure officielle des prix, suivie par la Fed.",
    corePce: "PCE sans alimentation ni énergie.",
    unrate: "Part de la population active américaine au chômage.",
    payems: "Nombre d’emplois non agricoles créés ou détruits.",
    gdp: "Production totale des États-Unis, en dollars.",
    fedfunds: "Taux directeur de la Réserve fédérale.",
    sofr: "Taux du dollar au jour le jour.",
    rrp: "Argent placé pour une nuit à la Fed.",
    tga: "Compte du Trésor américain à la Fed.",
    us2y: "Rendement des obligations américaines à 2 ans.",
    us10y: "Rendement des obligations américaines à 10 ans.",
    real10y: "Taux à 10 ans une fois l’inflation attendue retirée.",
    walcl: "Taille du bilan de la Fed.",
    dxyFred: "Indice dollar de la Fed. Ce n’est pas le DXY.",
    vixFred: "Mesure de la nervosité attendue sur les actions américaines.",
    eiaCrude: "Stocks commerciaux de pétrole brut aux États-Unis.",
    eiaCushing: "Stocks de brut à Cushing, point de livraison du WTI.",
  };

  var NAV_GROUPS = [
    { label: "Aujourd’hui", ids: ["overview", "morning"] },
    { label: "Marchés", ids: ["gold", "forex", "scanner", "crypto", "energy"] },
    { label: "Contexte", ids: ["macro", "liquidity", "catalysts", "news", "calendar", "cbanks"] },
    { label: "Intelligence macroéconomique", ids: ["regimes", "policy", "flows", "systemic", "institutions"] },
    { label: "Mon travail", ids: ["scenarios", "review", "memory", "risk"] },
    { label: "Autres outils", ids: ["intermarket", "quant"] },
    { label: "Équipe", ids: ["admin"], admin: true },
  ];

  function symbolName(symbol) {
    return SYMBOL_NAMES[symbol] || symbol || "Actif";
  }

  function sourceName(source) {
    var map = {
      worker: "cours TORINVEST",
      coingecko: "CoinGecko",
      "fred-csv": "série officielle FRED",
      "fred-api": "série officielle FRED",
      fred: "série officielle FRED",
      nyfed: "Fed de New York",
      treasury: "Trésor américain",
      "treasury-yields": "courbe des taux du Trésor",
      "us-treasury-yield-curve": "courbe des taux du Trésor",
      rss: "titres officiels",
      yahoo: "Yahoo",
      cftc: "CFTC",
      bls: "BLS",
      ecb: "Banque centrale européenne",
      frankfurter: "taux de référence BCE",
      eia: "EIA",
      fed: "Fed",
      bea: "BEA",
      chronos: "CHRONOS",
    };
    return map[String(source || "").toLowerCase()] || String(source || "source indisponible");
  }

  function modeLabel(mode) {
    var s = String(mode || "");
    if (!s) return "";
    if (s.indexOf("ai+") === 0) return "lecture rédigée pour un élève";
    if (s === "deterministic") return "lecture des faits collectés";
    return s;
  }

  function findQuote(snapshot, symbol) {
    var quotes = (snapshot && snapshot.quotes) || {};
    var found = null;
    Object.keys(quotes).forEach(function (group) {
      (quotes[group] || []).forEach(function (q) {
        if (q && q.symbol === symbol) found = q;
      });
    });
    if (!found && snapshot && snapshot.chartQuotes) found = snapshot.chartQuotes[symbol] || null;
    return found;
  }

  function baselineLine(item, snap) {
    var base = item && item.baseline;
    if (!base) return "Pas encore de chiffres de départ. Ils seront notés au prochain enregistrement.";
    var bits = [];
    [["XAUUSD", "Or"], ["EURUSD", "Euro dollar"]].forEach(function (pair) {
      var q = findQuote(snap, pair[0]);
      if (!q || !q.ok || base[pair[0]] == null || !isFinite(Number(base[pair[0]])) || Number(base[pair[0]]) === 0) {
        bits.push(pair[1] + " : comparaison indisponible");
        return;
      }
      var pct = ((Number(q.value) / Number(base[pair[0]])) - 1) * 100;
      bits.push(pair[1] + " : " + (pct > 0 ? "+" : "") + pct.toFixed(2) + " % depuis ta note");
    });
    var real = findMacroRow(snap, "us10y");
    if (real && real.ok && base.US10Y != null && isFinite(Number(base.US10Y))) {
      var diff = Number(real.value) - Number(base.US10Y);
      bits.push("Taux US 10 ans : " + (diff > 0 ? "+" : "") + diff.toFixed(2) + " pt depuis ta note");
    } else bits.push("Taux US 10 ans : comparaison indisponible");
    return bits.join(" · ");
  }

  function findMacroRow(snapshot, id) {
    return ((snapshot && snapshot.macro) || []).find(function (row) {
      return row && row.id === id;
    }) || null;
  }

  function quoteCell(q) {
    if (!q || !q.ok) {
      return '<span class="desk-ko">Donnée indisponible</span><div class="desk-muted">' + esc((q && q.reason) || "") + "</div>";
    }
    var ch = q.changePct != null ? " · " + Number(q.changePct).toFixed(2) + " %" : "";
    return "<strong>" + esc(chartNumber(q.value, 3)) + "</strong>" + esc(ch) + '<div class="desk-muted">' + esc(sourceName(q.source)) + (q.period ? " · " + esc(q.period) : "") + "</div>";
  }

  function renderNav(departments) {
    var byId = {};
    (departments || []).forEach(function (d) {
      if (d && d.id) byId[d.id] = d;
    });
    var html = "";
    NAV_GROUPS.forEach(function (group) {
      if (group.admin && (!state.me || !state.me.isAdmin)) return;
      var buttons = "";
      group.ids.forEach(function (id) {
        var d = byId[id];
        if (!d) return;
        buttons +=
          '<button type="button" data-view="' +
          esc(d.id) +
          '" class="' +
          (state.view === d.id ? "active" : "") +
          '">' +
          esc(d.title) +
          "<small>" +
          esc(d.blurb || "") +
          "</small></button>";
      });
      if (!buttons) return;
      html += '<div class="desk-nav-group"><p>' + esc(group.label) + "</p>" + buttons + "</div>";
    });
    return html;
  }

  function renderQuotes(quotes) {
    var labels = {
      forex: "Forex",
      metals: "Métaux",
      indices: "Indices",
      energy: "Énergie",
      crypto: "Crypto",
      rates: "Taux",
    };
    var html = "";
    Object.keys(labels).forEach(function (g) {
      html += '<div class="desk-card desk-span-6"><h3>' + labels[g] + "</h3><table class=\"desk-table\"><tbody>";
      ((quotes && quotes[g]) || []).forEach(function (q) {
        html += "<tr><td>" + esc(q.symbol) + "</td><td>" + quoteCell(q) + "</td></tr>";
      });
      html += "</tbody></table></div>";
    });
    return html;
  }

  function quoteCard(snapshot, symbol) {
    var q = findQuote(snapshot, symbol);
    var ch = q && q.ok && q.changePct != null ? Number(q.changePct) : null;
    var tone = ch > 0 ? "is-up" : ch < 0 ? "is-down" : "";
    var width = ch == null ? 0 : Math.max(10, Math.min(100, Math.round(Math.abs(ch) * 36)));
    var html = '<article class="desk-read-card ' + tone + '">';
    html += '<div class="desk-read-top"><h3>' + esc(symbolName(symbol)) + "</h3><span>" + esc(symbol) + "</span></div>";
    if (q && q.ok) {
      html += '<div class="desk-kpi">' + esc(chartNumber(q.value, symbol === "DXY" || symbol.indexOf("USD") >= 0 ? 3 : 2)) + "</div>";
      html += '<div class="desk-move"><i style="width:' + width + '%"></i></div>';
      html += '<span class="desk-change ' + (ch > 0 ? "is-up" : ch < 0 ? "is-down" : "") + '">' +
        (ch == null ? "Variation indisponible" : (ch > 0 ? "En hausse · +" : ch < 0 ? "En baisse · " : "Stable · ") + ch.toFixed(2) + " %") +
        "</span>";
      html += '<p class="desk-muted">' + esc(sourceName(q.source)) + "</p>";
    } else {
      html += '<p class="desk-ko">Donnée indisponible</p>';
      html += '<p class="desk-muted">' + esc((q && q.reason) || "Ce cours n’a pas été collecté.") + "</p>";
    }
    html += "</article>";
    return html;
  }

  function macroCard(snapshot, id, title) {
    var row = findMacroRow(snapshot, id);
    var html = '<article class="desk-read-card">';
    html += "<h3>" + esc(title || (row && row.label) || id) + "</h3>";
    if (row && row.ok) {
      var unit = !row.unit || row.unit === "index" ? "" : " " + row.unit;
      html += '<div class="desk-kpi">' + esc(chartNumber(row.value, 2)) + esc(unit) + "</div>";
      html += '<p class="desk-muted">' + esc(row.period || "date indisponible") + " · " + esc(sourceName(row.source)) + "</p>";
    } else {
      html += '<p class="desk-ko">Donnée indisponible</p>';
      html += '<p class="desk-muted">' + esc((row && row.error) || "Cette série n’a pas été collectée.") + "</p>";
    }
    if (MACRO_HELP[id]) html += "<p>" + esc(MACRO_HELP[id]) + "</p>";
    html += "</article>";
    return html;
  }

  function parisClock(date) {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date || new Date());
    var get = function (type) {
      var hit = parts.find(function (p) { return p.type === type; });
      return hit ? hit.value : "";
    };
    return {
      weekday: get("weekday"),
      hour: Number(get("hour")),
      minute: Number(get("minute")),
      label: (date || new Date()).toLocaleString("fr-FR", { timeZone: "Europe/Paris" }),
    };
  }

  function liveSessions(date) {
    var p = parisClock(date);
    var m = p.hour * 60 + p.minute;
    var weekend = p.weekday === "Sat" || p.weekday === "Sun";
    var defs = [
      { id: "sydney", label: "Sydney", start: 23 * 60, end: 8 * 60, wrap: true },
      { id: "asia", label: "Asie", start: 0, end: 10 * 60, wrap: false },
      { id: "london", label: "Londres", start: 9 * 60, end: 17 * 60 + 30, wrap: false },
      { id: "newyork", label: "New York", start: 14 * 60 + 30, end: 21 * 60, wrap: false },
    ];
    function inSession(s) {
      if (weekend && s.id !== "sydney") return false;
      if (s.wrap) return m >= s.start || m < s.end;
      return m >= s.start && m < s.end;
    }
    var active = defs.filter(inSession).map(function (s) { return s.label; });
    var current = "Hors séance principale";
    if (weekend) current = "Week-end — marchés cash fermés";
    else if (active.length) current = active.join(" + ");
    return { parisLabel: p.label, active: active, current: current, places: defs.map(function (s) { return s.label; }) };
  }

  function renderToday(payload) {
    var snap = payload.snapshot;
    if (!snap) {
      return '<div class="desk-card desk-span-12"><h2>Aujourd’hui</h2><p>Donnée indisponible — aucune collecte n’a encore réussi.</p></div>';
    }
    var sess = liveSessions();
    var active = sess.active || [];
    var places = sess.places;
    var html = '<div class="desk-span-12 desk-path">';
    html += '<div class="desk-path-step is-on"><b>1</b><span>Séance</span></div>';
    html += '<div class="desk-path-step' + (payload.latestReport ? " is-on" : "") + '"><b>2</b><span>Rapport</span></div>';
    html += '<div class="desk-path-step is-on"><b>3</b><span>Repères</span></div>';
    html += '<div class="desk-path-step is-on"><b>4</b><span>À lire</span></div>';
    html += "</div>";
    html += '<div class="desk-card desk-span-12 desk-lesson desk-hero-read">';
    html += "<h2>Aujourd’hui</h2>";
    html += "<p>Suis le parcours : la séance, le rapport, les repères, puis les titres. Un cours dit ce qui a bougé. Il ne dit pas quoi faire.</p>";
    html += '<div class="desk-session-row" id="desk-session-row">';
    places.forEach(function (place) {
      var on = active.indexOf(place) >= 0;
      html += '<div class="desk-session' + (on ? " is-on" : "") + '"><i></i><b>' + esc(place) + "</b><span>" + (on ? "ouverte" : "fermée") + "</span></div>";
    });
    html += "</div>";
    html += '<p class="desk-muted">Horaires indicatifs, heure de Paris : Sydney dès 23h, Asie dès 00h, Londres 9h–17h30, New York 14h30–21h.</p>';
    html += '<div class="desk-today-meta">';
    html += "<div><span>Heure de Paris</span><b id=\"desk-live-paris\">" + esc(sess.parisLabel || "indisponible") + "</b></div>";
    html += "<div><span>Séance en cours</span><b id=\"desk-live-session\">" + esc(sess.current || "indisponible") + "</b></div>";
    html += "<div><span>Dernière collecte</span><b>" + esc(shortDate(snap.generatedAt)) + "</b></div>";
    html += "</div>";
    if (payload.latestReport) {
      html += '<p><button type="button" class="desk-goto" data-view="morning">Lire le rapport du matin</button></p>';
    } else {
      html += '<p class="desk-muted">Le rapport du matin n’est pas encore publié. Il est prévu vers 7h, heure de Paris.</p>';
    }
    html += "</div>";
    html += '<div class="desk-span-12"><h2 class="desk-section-title">Les repères du jour</h2><div class="desk-read-grid">';
    ["XAUUSD", "EURUSD", "US10Y", "SPX"].forEach(function (symbol) {
      html += quoteCard(snap, symbol);
    });
    html += "</div></div>";
    var todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
    var events = ((snap && snap.calendar) || []).filter(function (ev) {
      return String(ev.date || ev.start || "").slice(0, 10) === todayKey;
    });
    html += '<div class="desk-card desk-span-12 desk-dayboard"><h3>Rendez-vous du jour</h3>';
    if (!events.length) html += "<p>Donnée indisponible — aucun rendez-vous daté d’aujourd’hui dans la collecte. Aucune heure n’est inventée.</p>";
    else {
      html += '<div class="desk-day-events">';
      events.forEach(function (ev, idx) {
        html += '<article class="desk-day-event" style="animation-delay:' + idx * 60 + 'ms"><span>' + esc(ev.date || todayKey) + "</span><b>" + esc(ev.title || ev.name || "Événement") + "</b></article>";
      });
      html += "</div>";
    }
    html += '<p class="desk-muted">Cours repris ' + esc(shortDate(snap.quotesAt || snap.generatedAt)) + ".</p></div>";
    var real = findMacroRow(snap, "real10y");
    html += '<div class="desk-card desk-span-12 desk-trio-read"><h3>Or, dollar, taux réel</h3><div class="desk-trio-grid">';
    [["XAUUSD", "Or"], ["DXY", "Dollar"], ["EURUSD", "Euro dollar"]].forEach(function (pair) {
      var q = findQuote(snap, pair[0]);
      html += '<div><span>' + esc(pair[1]) + "</span><b>" + (q && q.ok ? esc(chartNumber(q.value, 2)) : "Donnée indisponible") + "</b>";
      html += "<small>" + (q && q.ok && q.changePct != null ? esc((q.changePct > 0 ? "+" : "") + Number(q.changePct).toFixed(2) + " %") : "variation indisponible") + "</small></div>";
    });
    html += '<div><span>Taux réel US 10 ans</span><b>' + (real && real.ok ? esc(chartNumber(real.value, 2)) + " %" : "Donnée indisponible") + "</b><small>" + esc((real && real.period) || "série officielle") + "</small></div>";
    html += '</div><p class="desk-muted">Ces quatre chiffres se lisent ensemble. Un seul ne dit pas pourquoi le prix a bougé.</p></div>';
    var openScenarios = (((state.scenarios && state.scenarios.scenarios) || {}).items || []).filter(function (item) { return item && item.status !== "invalidated"; }).slice(0, 3);
    html += '<div class="desk-card desk-span-12"><h3>Tes hypothèses, face aux chiffres</h3>';
    if (!openScenarios.length) html += '<p class="desk-muted">Aucun scénario ouvert. Tu peux en écrire un dans Mes scénarios.</p>';
    openScenarios.forEach(function (item) {
      html += '<article class="desk-hyp"><b>' + esc(item.title) + "</b>";
      html += "<p>" + esc(baselineLine(item, snap)) + "</p>";
      html += '<p class="desk-muted">Invalidation notée : ' + esc(item.invalidation || "Donnée indisponible") + ". L’écart ne tranche pas à ta place.</p></article>";
    });
    html += '<p><button type="button" class="desk-goto" data-view="scenarios">Ouvrir mes scénarios</button></p></div>';
    html += '<div class="desk-card desk-span-12"><h3>À lire</h3><div class="desk-news-list">';
    var news = ((payload.news && payload.news.items) || snap.news || []).slice(0, 5);
    if (!news.length) html += "<p>Donnée indisponible — aucun titre officiel collecté.</p>";
    news.forEach(function (n) {
      var href = safeUrl(n.url);
      html += '<article class="desk-news-card">';
      html += '<span class="desk-pill">' + esc(sourceLabel(n.source)) + "</span>";
      if (href) html += '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(n.title) + "</a>";
      else html += "<strong>" + esc(n.title || "Donnée indisponible") + "</strong>";
      html += "</article>";
    });
    html += "</div></div>";
    return html;
  }

  function deskDate(value) {
    var raw = String(value || "");
    var parsed = Date.parse(raw);
    if (!isFinite(parsed) && /^\d{4}-\d{2}-\d{2}$/.test(raw)) parsed = Date.parse(raw + "T00:00:00Z");
    if (!isFinite(parsed)) return raw || "Date indisponible";
    return new Date(parsed).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "short", year: "numeric" });
  }

  function factLine(row) {
    if (!row || row.ok === false || row.value == null) {
      return '<span class="desk-ko">Donnée indisponible</span><div class="desk-muted">' + esc((row && (row.reason || row.label)) || "") + "</div>";
    }
    return "<strong>" + esc(chartNumber(row.value, 3)) + "</strong>" +
      (row.unit ? " " + esc(row.unit) : "") +
      '<div class="desk-muted">' + esc(row.source || "") + (row.period || row.date ? " · " + esc(row.period || row.date) : "") + "</div>";
  }

  function layerTag(layer) {
    var map = { fait: "Fait vérifié", calcul: "Donnée calculée", interprétation: "Interprétation", hypothèse: "Hypothèse" };
    return '<span class="desk-layer">' + esc(map[layer] || layer || "Fait vérifié") + "</span>";
  }

  function curvePointValue(points, tenor) {
    var found = (points || []).find(function (p) { return p && p.tenor === tenor; });
    return found && found.value != null ? found.value : null;
  }

  function curveSvg(curve) {
    if (!curve || !curve.ok || !curve.points) return "<p>Donnée indisponible — courbe JGB.</p>";
    var pts = curve.points.filter(function (p) { return p.value != null; });
    if (pts.length < 2) return "<p>Donnée indisponible — courbe incomplète.</p>";
    var past = curve.yearAgo && curve.yearAgo.points ? curve.yearAgo.points : [];
    var vals = pts.map(function (p) { return p.value; });
    past.forEach(function (p) { if (p && p.value != null) vals.push(p.value); });
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var span = max - min || 1;
    function line(list) {
      return list.filter(function (p) { return p && p.value != null; }).map(function (p, i, arr) {
        var x = 42 + (i * 516) / Math.max(1, arr.length - 1);
        var y = 156 - ((p.value - min) / span) * 88;
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
    }
    var labels = pts.map(function (p, i) {
      var x = 42 + (i * 516) / (pts.length - 1);
      var y = 156 - ((p.value - min) / span) * 88;
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="#ffd700"></circle>' +
        '<text x="' + x.toFixed(1) + '" y="' + (y - 16).toFixed(1) + '" text-anchor="middle">' + esc(chartNumber(p.value, 2)) + "</text>" +
        '<text x="' + x.toFixed(1) + '" y="196" text-anchor="middle">' + esc(p.tenor) + "</text>";
    }).join("");
    var pastLine = past.length ? '<polyline fill="none" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="5 5" points="' + line(past) + '"></polyline>' : "";
    return '<svg class="desk-chart-svg desk-curve-svg" viewBox="0 0 600 210" role="img" aria-label="Courbe des rendements JGB">' +
      pastLine +
      '<polyline fill="none" stroke="#ffd700" stroke-width="3" points="' + line(pts) + '"></polyline>' +
      labels + "</svg>" +
      '<p class="desk-muted">Trait or : ' + esc(deskDate(curve.date)) +
      (curve.yearAgo ? " · pointillé bleu : " + esc(deskDate(curve.yearAgo.date)) : "") +
      " · Ministère des Finances</p>";
  }

  function fredOf(intel, id) {
    return ((intel && intel.fred) || []).find(function (row) { return row && row.id === id; }) || null;
  }

  function jpPeriod(raw) {
    var text = String(raw || "");
    var match = text.match(/(\d{4})[.\uFF0E](\d{1,2})[.\uFF0E](\d{1,2})\s*[～~]\s*(\d{1,2})[.\uFF0E](\d{1,2})/);
    if (!match) return text;
    return match[3] + "/" + match[2] + " → " + match[5] + "/" + match[4] + "/" + match[1];
  }

  function sparkSvg(points, key) {
    var vals = [];
    (points || []).forEach(function (point) {
      var value = key ? point && point[key] : point && point.value;
      if (value != null && isFinite(Number(value))) vals.push(Number(value));
    });
    if (vals.length < 2) return "";
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var span = max - min || 1;
    var line = vals.map(function (value, index) {
      var x = (index * 280) / (vals.length - 1);
      var y = 42 - ((value - min) / span) * 32;
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    return '<svg class="desk-jp-spark" viewBox="0 0 280 48" aria-hidden="true"><polyline fill="none" stroke="#ffd700" stroke-width="2.5" points="' + line + '"></polyline></svg>';
  }

  function pathNote(points, key, unit) {
    var rows = (points || []).filter(function (point) {
      var value = key ? point && point[key] : point && point.value;
      return point && value != null && isFinite(Number(value));
    });
    if (rows.length < 2) return "";
    var first = rows[0];
    var last = rows[rows.length - 1];
    var start = key ? first[key] : first.value;
    var end = key ? last[key] : last.value;
    return "Du " + deskDate(first.date) + " au " + deskDate(last.date) + " : " +
      chartNumber(start, 2) + " → " + chartNumber(end, 2) + (unit || "");
  }

  function flowBars(latest, prefix) {
    var rows = [
      ["Actions", latest && latest[prefix + "EquityNet"]],
      ["Obligations longues", latest && latest[prefix + "LongDebtNet"]],
      ["Court terme", latest && latest[prefix + "ShortDebtNet"]],
    ];
    var nums = rows.map(function (row) { return row[1]; }).filter(function (value) {
      return value != null && isFinite(Number(value));
    }).map(Number);
    var max = nums.length ? Math.max.apply(null, nums.map(Math.abs).concat([1])) : 1;
    return '<div class="desk-jp-bars">' + rows.map(function (row) {
      if (row[1] == null || !isFinite(Number(row[1]))) {
        return '<div class="desk-jp-bar"><span>' + esc(row[0]) + '</span><b class="desk-ko">Donnée indisponible</b></div>';
      }
      var value = Number(row[1]);
      var width = Math.min(100, (Math.abs(value) / max) * 100).toFixed(1);
      return '<div class="desk-jp-bar' + (value < 0 ? " is-out" : " is-in") + '"><span>' + esc(row[0]) +
        "</span><b>" + esc(chartNumber(value, 0)) + '</b><i><em style="width:' + width + '%"></em></i></div>';
    }).join("") + "</div>";
  }

  function spreadOf(intel, id) {
    return ((intel && intel.spreads) || []).find(function (row) { return row && row.id === id; }) || null;
  }

  function quoteOfIntel(intel, id) {
    var quotes = intel && intel.carry && intel.carry.quotes ? intel.carry.quotes : [];
    return quotes.find(function (row) { return row && row.id === id; }) || null;
  }

  function kpi(label, valueHtml, note) {
    return '<div class="desk-jp-kpi"><span>' + esc(label) + "</span><b>" + valueHtml + "</b><small>" + esc(note || "") + "</small></div>";
  }

  function kpiValue(row, digits) {
    if (!row || row.ok === false || row.value == null) return "—";
    return esc(chartNumber(row.value, digits == null ? 2 : digits));
  }

  function macroTabs(view) {
    var tabs = [
      ["regimes", "Régimes"],
      ["policy", "Politiques"],
      ["flows", "Flux"],
      ["systemic", "Risques"],
      ["institutions", "Mémoire"],
    ];
    return '<div class="desk-jp-tabs">' + tabs.map(function (tab) {
      return '<button type="button" class="desk-goto' + (view === tab[0] ? " active" : "") + '" data-view="' + tab[0] + '">' + tab[1] + "</button>";
    }).join("") + "</div>";
  }

  function scoreName(score) {
    var names = {
      monetary: "Pression monétaire",
      debt: "Stress de la dette",
      carry: "Pression du carry",
      contagion: "Contagion de liquidité",
    };
    return names[score && score.id] || (score && score.label) || "Score";
  }

  function renderMacroIntel(view, intel) {
    if (!intel || intel.ok === false) {
      return '<div class="desk-card desk-span-12"><p>Donnée indisponible — observatoire Japon.</p></div>';
    }
    var curve = intel.curve || {};
    var jgb10 = curve.ok ? { ok: curvePointValue(curve.points, "10Y") != null, value: curvePointValue(curve.points, "10Y") } : null;
    var spread = spreadOf(intel, "jgb10_2");
    var usdjpy = quoteOfIntel(intel, "USDJPY");
    var unemp = fredOf(intel, "jpUnemp");
    var regime = intel.regime || {};
    var asks = {
      regimes: "Où en sont les taux, l’inflation et le PIB japonais ?",
      policy: "Que fait la Banque du Japon, et que sait-on du budget ?",
      flows: "Qui a acheté ou vendu des titres cette semaine ?",
      systemic: "Quels risques sont mesurables avec les données du jour ?",
      institutions: "Qu’a publié la Banque du Japon, et quand ?",
    };
    var html = '<div class="desk-span-12 desk-jp">';
    html += '<div class="desk-jp-hero">';
    html += "<div><p class=\"desk-kicker\">Japon · lecture rapide</p><h2>Les chiffres d’abord, le détail ensuite</h2>";
    html += "<p>Une donnée absente reste écrite. Rien ici n’est un ordre d’achat ou de vente.</p></div>";
    html += '<div class="desk-jp-status"><span>Régime</span><strong>' + esc(regime.label || "Non classé") + "</strong><small>" + esc(deskDate(intel.collectedAt)) + "</small></div>";
    html += "</div>";
    html += macroTabs(view);
    html += '<p class="desk-jp-ask">' + esc(asks[view] || "") + "</p>";

    if (view === "regimes") {
      html += '<div class="desk-jp-kpis">';
      html += kpi("JGB 10 ans", kpiValue(jgb10, 2) + (jgb10 && jgb10.ok ? " %" : ""), curve.ok ? deskDate(curve.date) : "courbe indisponible");
      html += kpi("Écart 10 ans − 2 ans", kpiValue(spread, 2) + (spread && spread.ok ? " pt" : ""), "calcul sur la courbe");
      html += kpi("Chômage", kpiValue(unemp, 1) + (unemp && unemp.ok ? " %" : ""), unemp && unemp.ok ? deskDate(unemp.period) : "indisponible");
      html += kpi("USDJPY", kpiValue(usdjpy, 1), usdjpy && usdjpy.ok ? "cours collecté" : "indisponible");
      html += kpi("Inflation sur un an", intel.inflation && intel.inflation.ok ? esc(chartNumber(intel.inflation.value, 1)) + " %" : "—", intel.inflation && intel.inflation.ok ? intel.inflation.period : "indisponible");
      html += kpi("PIB réel", intel.growth && intel.growth.ok ? esc(chartNumber(intel.growth.value, 1)) + " %" : "—", intel.growth && intel.growth.ok ? intel.growth.period + " · trimestre" : "indisponible");
      html += "</div>";
      html += '<div class="desk-jp-grid">';
      html += '<section class="desk-card">' + layerTag("fait") + "<h3>Courbe des taux japonais</h3>" + curveSvg(curve);
      if (curve.history && curve.history.length) {
        html += sparkSvg(curve.history, "y10");
        html += '<p class="desk-muted">JGB 10 ans. ' + esc(pathNote(curve.history, "y10", " %")) + "</p>";
      }
      html += "</section>";
      html += '<section class="desk-card">' + layerTag(regime.layer) + "<h3>" + (regime.label && regime.label !== "Non classé" ? "Lecture du régime" : "Pourquoi le régime n’est pas classé") + "</h3>";
      html += "<p>" + (regime.label && regime.label !== "Non classé" ? "La lecture s’appuie sur l’inflation et le PIB officiels. Elle reste une interprétation." : "Il manque la croissance ou l’inflation à jour. Le Desk n’invente pas un régime à leur place.") + "</p>";
      html += '<div class="desk-jp-pills">';
      html += '<span class="is-ok">Taux 10 ans visibles</span>';
      html += intel.inflation && intel.inflation.ok ? '<span class="is-ok">Inflation ' + esc(chartNumber(intel.inflation.value, 1)) + " %</span>" : '<span class="is-miss">Inflation indisponible</span>';
      html += intel.growth && intel.growth.ok ? '<span class="is-ok">PIB ' + esc(chartNumber(intel.growth.value, 1)) + " %</span>" : '<span class="is-miss">PIB indisponible</span>';
      html += "</div>";
      if (intel.inflation && intel.inflation.note) html += '<p class="desk-muted">' + esc(intel.inflation.note) + "</p>";
      html += '<p class="desk-muted">' + esc(regime.reason || "") + "</p>";
      html += "</section></div>";
      html += '<div class="desk-jp-spreads">';
      (intel.spreads || []).forEach(function (row) {
        html += kpi(row.label, row.ok && row.value != null ? esc(chartNumber(row.value, 2)) + " pt" : "—", row.ok ? "calcul, pas un flux" : (row.reason || "indisponible"));
      });
      html += "</div>";
      html += '<div class="desk-jp-scenarios">';
      (intel.scenarios || []).forEach(function (sc, idx) {
        html += '<article class="desk-jp-scenario">';
        html += "<header><span>0" + (idx + 1) + "</span><strong>" + esc(String(sc.title || "").replace("Scénario ", "")) + "</strong></header>";
        html += "<p>" + esc(sc.hypothesis) + "</p>";
        html += '<p class="desk-muted">' + esc(sc.status) + " · " + esc(sc.horizon) + "</p>";
        html += "<details><summary>Ce qui l’invaliderait</summary><p>" + esc((sc.invalidation || []).join(" · ")) + "</p></details>";
        html += "</article>";
      });
      html += "</div>";
    }

    if (view === "policy") {
      var mix = intel.policyMix || {};
      var bojAssets = intel.boj && intel.boj.ok && intel.boj.value != null ? chartNumber(Number(intel.boj.value) / 1e9, 1) : "—";
      var bojJgb = intel.boj && intel.boj.ok && intel.boj.jgbHoldings != null ? chartNumber(Number(intel.boj.jgbHoldings) / 1e9, 1) : "—";
      var rateHist = fredOf(intel, "jpPolicy");
      html += '<div class="desk-jp-kpis">';
      html += kpi("Taux court", kpiValue(intel.policyRate, 2) + (intel.policyRate && intel.policyRate.ok ? " %" : ""), intel.policyRate && intel.policyRate.ok ? deskDate(intel.policyRate.period) : "indisponible");
      html += kpi("Bilan BoJ", bojAssets === "—" ? "—" : esc(bojAssets), bojAssets === "—" ? "indisponible" : "mille milliards de yens");
      html += kpi("Dont JGB", bojJgb === "—" ? "—" : esc(bojJgb), bojJgb === "—" ? "indisponible" : "mille milliards de yens");
      html += kpi("Chômage", kpiValue(unemp, 1) + (unemp && unemp.ok ? " %" : ""), unemp && unemp.ok ? deskDate(unemp.period) : "indisponible");
      html += "</div>";
      html += '<div class="desk-jp-grid">';
      html += '<section class="desk-card">' + layerTag("fait") + "<h3>Le taux court, mois après mois</h3>";
      html += rateHist && rateHist.ok ? sparkSvg(rateHist.history) + '<p class="desk-muted">' + esc(pathNote(rateHist.history, null, " %")) + "</p>" : "<p>Donnée indisponible — historique du taux court.</p>";
      html += "<p>" + esc(mix.monetaryFact || "") + "</p>";
      html += '<p class="desk-muted">Bilan au ' + esc((intel.boj && intel.boj.period) || "date indisponible") + " · Banque du Japon · affichage depuis les milliers de yens</p>";
      html += "</section>";
      html += '<section class="desk-card">' + layerTag("fait") + "<h3>Budget</h3>";
      (intel.fiscal || []).forEach(function (row) {
        html += '<div class="desk-jp-missing"><b>' + esc(row.label) + "</b>";
        html += row.ok && row.value != null ? factLine(row) : '<span class="desk-ko">Donnée indisponible</span><div class="desk-muted">' + esc(row.reason || "") + "</div>";
        html += "</div>";
      });
      html += "</section></div>";
      html += '<section class="desk-card desk-span-12">' + layerTag("interprétation") + "<h3>Comment lire banque centrale et budget</h3><p>" + esc(mix.interpretation || "") + "</p></section>";
    }

    if (view === "flows") {
      var flows = intel.flows || {};
      var tic = intel.tic || {};
      html += '<div class="desk-jp-kpis">';
      html += kpi("Résidents", flows.ok && flows.latest && flows.latest.residentTotalNet != null ? esc(chartNumber(flows.latest.residentTotalNet, 0)) : "—", flows.ok ? "achat net de la semaine" : "indisponible");
      html += kpi("Non-résidents", flows.ok && flows.latest && flows.latest.foreignTotalNet != null ? esc(chartNumber(flows.latest.foreignTotalNet, 0)) : "—", flows.ok ? "achat net de la semaine" : "indisponible");
      html += kpi("Treasuries détenus", tic.ok && tic.latest && tic.latest.value != null ? esc(chartNumber(tic.latest.value, 1)) : "—", tic.ok ? (tic.unit || "encours") : "indisponible");
      html += kpi("USDJPY", kpiValue(usdjpy, 1), "cours collecté");
      html += "</div>";
      html += '<div class="desk-jp-grid">';
      html += '<section class="desk-card">' + layerTag("fait") + "<h3>Résidents</h3>";
      if (!flows.ok) html += "<p>Donnée indisponible — " + esc(flows.reason || "") + "</p>";
      else {
        html += '<p class="desk-jp-big">' + esc(chartNumber(flows.latest.residentTotalNet, 0)) + "</p>";
        html += flowBars(flows.latest, "resident");
      }
      html += "</section>";
      html += '<section class="desk-card">' + layerTag("fait") + "<h3>Non-résidents</h3>";
      if (!flows.ok) html += "<p>Donnée indisponible — " + esc(flows.reason || "") + "</p>";
      else {
        html += '<p class="desk-jp-big">' + esc(chartNumber(flows.latest.foreignTotalNet, 0)) + "</p>";
        html += flowBars(flows.latest, "foreign");
      }
      html += "</section></div>";
      if (flows.ok) html += '<p class="desk-muted">Semaine ' + esc(jpPeriod(flows.latest.period)) + " · " + esc(flows.unit) + " · plus = achat net, moins = vente nette</p>";
      html += '<section class="desk-card desk-span-12">' + layerTag("fait") + "<h3>Treasuries détenus par le Japon</h3>";
      if (!tic.ok) html += "<p>Donnée indisponible — " + esc(/timeout|aborted/i.test(tic.reason || "") ? "la source Treasuries n’a pas répondu à temps" : (tic.reason || "source absente")) + "</p>";
      else {
        html += '<p class="desk-jp-big">' + esc(chartNumber(tic.latest.value, 1)) + " <small>" + esc(tic.unit) + "</small></p>";
        html += '<p class="desk-muted">' + esc(tic.latest.period) + " · encours, pas un flux de la semaine</p>";
      }
      html += "</section>";
      var quotes = (intel.carry && intel.carry.quotes) || [];
      var shown = quotes.filter(function (row) { return row && row.ok && row.value != null; });
      var hidden = quotes.filter(function (row) { return !row || row.ok === false || row.value == null; });
      html += '<section class="desk-card desk-span-12">' + layerTag("interprétation") + "<h3>Indices autour du yen</h3>";
      html += "<p>" + esc((intel.carry && intel.carry.note) || "Ces cours ne mesurent pas l’encours réel du carry.") + "</p>";
      html += '<div class="desk-jp-spreads">';
      shown.forEach(function (row) {
        html += kpi(row.label, esc(chartNumber(row.value, row.id === "NIKKEI" || row.id === "SPX" ? 0 : 1)), row.source || "cours collecté");
      });
      html += "</div>";
      if (hidden.length) {
        html += '<details class="desk-jp-gaps"><summary>Cours absents (' + hidden.length + ")</summary><ul>";
        hidden.forEach(function (row) { html += "<li>" + esc(row.label || row.id) + " — " + esc(row.reason || "Donnée indisponible") + "</li>"; });
        html += "</ul></details>";
      }
      html += "</section>";
    }

    if (view === "systemic") {
      html += '<div class="desk-jp-scores">';
      (intel.scores || []).forEach(function (score) {
        var ok = score.ok && score.value != null && isFinite(Number(score.value));
        html += '<article class="desk-jp-score">';
        html += "<span>" + esc(scoreName(score)) + "</span>";
        html += "<strong>" + esc(ok ? chartNumber(score.value, 0) : "Non calculable") + "</strong>";
        if (ok) html += '<div class="desk-jp-meter" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, Number(score.value))).toFixed(0) + '%"></i></div>';
        html += "<details><summary>Comment c’est lu</summary>";
        html += "<p>" + esc(score.method || "") + "</p>";
        html += '<p class="desk-muted">' + esc(score.confidence || "") + "</p>";
        if (score.missing && score.missing.length) html += "<p>Manque : " + esc(score.missing.join(", ")) + "</p>";
        html += "</details></article>";
      });
      html += "</div>";
      var links = intel.transmission || [];
      html += '<section class="desk-card desk-span-12">' + layerTag("interprétation") + "<h3>Où ça peut se transmettre</h3><div class=\"desk-jp-links\">";
      links.slice(0, 4).forEach(function (row) {
        html += '<div class="desk-jp-link"><b>' + esc(row.asset) + "</b><p>" + esc(row.mechanism) + '</p><div class="desk-muted">' + esc(row.confirmation) + "</div></div>";
      });
      html += "</div>";
      if (links.length > 4) {
        html += '<details class="desk-jp-gaps"><summary>Autres canaux (' + (links.length - 4) + ")</summary><ul>";
        links.slice(4).forEach(function (row) {
          html += "<li><b>" + esc(row.asset) + "</b> — " + esc(row.mechanism) + "</li>";
        });
        html += "</ul></details>";
      }
      html += "</section>";
    }

    if (view === "institutions") {
      var memory = intel.memory || [];
      var latest = memory[0];
      html += '<div class="desk-jp-kpis">';
      html += kpi("Dernière publication", latest ? esc(deskDate(latest.date)) : "—", latest ? "Banque du Japon" : "mémoire vide");
      html += kpi("Titres gardés", memory.length ? String(memory.length) : "—", "depuis 2022, sans réécriture");
      html += kpi("Décisions repérées", String(memory.filter(function (item) {
        return /décision|guideline|directive/i.test(String(item.kind || "") + " " + String(item.title || ""));
      }).length), "dans cette mémoire");
      html += kpi("Régime", esc(regime.label || "Non classé"), "lecture du jour");
      html += "</div>";
      if (latest) {
        html += '<section class="desk-card desk-span-12 desk-jp-latest">' + layerTag("fait") + "<h3>Dernier texte retenu</h3>";
        html += "<p class=\"desk-muted\">" + esc(deskDate(latest.date)) + " · Banque du Japon</p>";
        if (latest.sourceUrl) html += '<a href="' + esc(latest.sourceUrl) + '" target="_blank" rel="noopener">' + esc(latest.title) + "</a>";
        else html += "<strong>" + esc(latest.title) + "</strong>";
        html += "</section>";
      }
      html += '<section class="desk-card desk-span-12">' + layerTag("fait") + "<h3>Frise</h3>";
      html += "<p>Le titre officiel reste tel quel. La date seule sert à le retrouver.</p><ol class=\"desk-jp-time\">";
      memory.slice(0, 10).forEach(function (item) {
        var decision = /décision|guideline|directive/i.test(String(item.kind || "") + " " + String(item.title || ""));
        html += '<li class="' + (decision ? "is-decision" : "") + '"><span>' + esc(deskDate(item.date)) + "</span>";
        if (item.sourceUrl) html += '<a href="' + esc(item.sourceUrl) + '" target="_blank" rel="noopener">' + esc(item.title) + "</a>";
        else html += "<strong>" + esc(item.title) + "</strong>";
        html += "</li>";
      });
      html += "</ol>";
      if (memory.length > 10) {
        html += '<details class="desk-jp-gaps"><summary>Voir les publications plus anciennes</summary><ol class="desk-jp-time">';
        memory.slice(10).forEach(function (item) {
          html += "<li><span>" + esc(deskDate(item.date)) + "</span>";
          if (item.sourceUrl) html += '<a href="' + esc(item.sourceUrl) + '" target="_blank" rel="noopener">' + esc(item.title) + "</a>";
          else html += "<strong>" + esc(item.title) + "</strong>";
          html += "</li>";
        });
        html += "</ol></details>";
      }
      html += "</section>";
    }

    if (intel.gaps && intel.gaps.length) {
      html += '<details class="desk-card desk-span-12 desk-jp-gaps"><summary>Ce qui manque encore (' + intel.gaps.length + ")</summary><ul>";
      intel.gaps.slice(0, 8).forEach(function (gap) { html += "<li>" + esc(gap) + "</li>"; });
      html += "</ul></details>";
    }
    html += "</div>";
    return html;
  }

  function renderTopic(dep, payload) {
    var snap = payload.snapshot;
    var html = '<div class="desk-card desk-span-12 desk-lesson"><h2>' + esc(dep.title) + "</h2><p>" + esc(dep.blurb || "") + "</p></div>";
    if (!snap && dep.id !== "memory") {
      return html + '<div class="desk-card desk-span-12"><p>Donnée indisponible — aucune collecte.</p></div>';
    }
    if (dep.id === "gold") {
      html += '<div class="desk-span-12 desk-read-grid">';
      html += quoteCard(snap, "XAUUSD") + quoteCard(snap, "XAGUSD") + quoteCard(snap, "DXY");
      html += macroCard(snap, "real10y", "Taux réel US à 10 ans");
      html += "</div>";
      html += '<div class="desk-card desk-span-12"><div class="desk-trio"><div>Or</div><span>se lit avec</span><div>Dollar</div><span>et</span><div>Taux réel</div></div>';
      html += "<p>Une hausse de l’or, seule, ne dit pas pourquoi le prix a bougé. Regarde aussi le dollar et le taux réel.</p></div>";
      return html;
    }
    if (dep.id === "forex") {
      html += '<div class="desk-span-12 desk-read-grid">';
      ["EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD"].forEach(function (symbol) {
        html += quoteCard(snap, symbol);
      });
      html += "</div>";
      return html;
    }
    if (dep.id === "crypto") {
      html += '<div class="desk-span-12 desk-read-grid">';
      ["BTC", "ETH", "SOL"].forEach(function (symbol) { html += quoteCard(snap, symbol); });
      html += '</div><div class="desk-card desk-span-12"><p>Un cours crypto agrégé ne vient pas d’une seule plateforme.</p></div>';
      return html;
    }
    if (dep.id === "energy") {
      html += '<div class="desk-span-12 desk-read-grid">';
      html += quoteCard(snap, "WTI") + quoteCard(snap, "BRENT");
      html += macroCard(snap, "eiaCrude", "Stocks de brut US");
      html += macroCard(snap, "eiaCushing", "Stocks à Cushing");
      html += "</div>";
      return html;
    }
    if (dep.id === "macro") {
      html += '<div class="desk-span-12 desk-read-grid">';
      [
        ["cpi", "Prix à la consommation"],
        ["pce", "Prix PCE"],
        ["unrate", "Chômage"],
        ["payems", "Emploi"],
        ["gdp", "PIB"],
        ["fedfunds", "Taux directeur de la Fed"],
      ].forEach(function (item) { html += macroCard(snap, item[0], item[1]); });
      html += "</div>";
      return html;
    }
    if (dep.id === "liquidity") {
      html += '<div class="desk-span-12 desk-read-grid">';
      [
        ["sofr", "SOFR"],
        ["rrp", "RRP"],
        ["tga", "Compte du Trésor"],
        ["walcl", "Bilan de la Fed"],
        ["us2y", "Taux US à 2 ans"],
        ["us10y", "Taux US à 10 ans"],
      ].forEach(function (item) { html += macroCard(snap, item[0], item[1]); });
      html += "</div>";
      return html;
    }
    if (dep.id === "news" || dep.id === "cbanks") {
      var news = ((payload.news && payload.news.items) || (snap && snap.news) || []).filter(function (n) {
        if (dep.id !== "cbanks") return true;
        var src = String(n.source || "").toLowerCase();
        return src === "fed" || src === "ecb";
      }).slice(0, 12);
      html += '<div class="desk-card desk-span-12">';
      if (!news.length) html += "<p>Donnée indisponible — aucun titre collecté pour cette page.</p>";
      news.forEach(function (n) {
        var href = safeUrl(n.url);
        html += "<p>";
        if (href) html += '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(n.title) + "</a>";
        else html += esc(n.title || "Donnée indisponible");
        html += '<br><span class="desk-muted">' + esc(sourceLabel(n.source)) + " · " + esc(shortDate(n.publishedAt)) + "</span></p>";
      });
      html += "</div>";
      return html;
    }
    if (dep.id === "calendar") {
      var events = (snap && snap.calendar) || [];
      html += '<div class="desk-card desk-span-12">';
      if (!events.length) html += "<p>Donnée indisponible — le calendrier n’a pas fourni d’événement. Aucune heure n’est inventée.</p>";
      events.slice(0, 12).forEach(function (ev) {
        html += "<p><b>" + esc(ev.title || ev.name || ev.label || "Événement") + "</b><br><span class=\"desk-muted\">" + esc(ev.date || ev.start || ev.when || "date indisponible") + "</span></p>";
      });
      html += "</div>";
      return html;
    }
    if (dep.id === "memory") {
      html += '<div class="desk-card desk-span-12"><h3>Rapports publiés</h3><ul class="desk-archive">';
      (payload.reports || []).forEach(function (r) {
        html += '<li><a href="#" class="desk-open-report" data-date="' + esc(r.dateKey) + '">' + esc(r.dateKey) + "</a></li>";
      });
      if (!(payload.reports || []).length) html += "<li>Aucun rapport archivé.</li>";
      html += "</ul></div>";
      return html;
    }
    if (dep.id === "intermarket") {
      html += '<div class="desk-card desk-span-12"><p>Cette page sert à voir comment l’or, le dollar et les taux bougent ensemble. L’outil dédié est Macro Edge.</p><p><a class="desk-goto" href="/macro-edge.html">Ouvrir Macro Edge</a></p></div>';
      return html;
    }
    if (dep.id === "quant") {
      html += '<div class="desk-card desk-span-12"><p>La recherche quantitative se travaille dans Quant Academy. Le Desk ne calcule pas de stratégie ici.</p><p><a class="desk-goto" href="/quant-academy/index.html">Ouvrir Quant Academy</a></p></div>';
      return html;
    }
    return html;
  }

  function renderCockpit(payload) {
    var snap = payload.snapshot;
    if (!snap) {
      return (
        '<div class="desk-card desk-span-12"><h2>Cockpit</h2><p>Donnée indisponible — aucune collecte n’a encore réussi. Un admin peut lancer une collecte.</p></div>'
      );
    }
    var sess = snap.sessions || {};
    var paris = sess.paris || {};
    var html = "";
    html += '<div class="desk-card desk-span-3"><h3>Paris</h3><div class="desk-kpi">' + esc(paris.label || "—") + "</div></div>";
    html += '<div class="desk-card desk-span-3"><h3>Session</h3><div class="desk-kpi">' + esc(sess.current || "—") + '</div><p class="desk-muted">' + esc(sess.note || "") + "</p></div>";
    html +=
      '<div class="desk-card desk-span-3"><h3>Dernière collecte</h3><div class="desk-kpi">' +
      esc(snap.generatedAt || "—") +
      "</div></div>";
    html +=
      '<div class="desk-card desk-span-3"><h3>Rapport du jour</h3><div class="desk-kpi">' +
      esc((payload.latestReport && payload.latestReport.dateKey) || "Pas encore publié") +
      '</div><p class="desk-muted">' +
      esc((payload.latestReport && payload.latestReport.mode) || "") +
      "</p></div>";

    html += '<div class="desk-card desk-span-6"><h3>Fournisseurs</h3><table class="desk-table"><tbody>';
    (snap.providers || []).forEach(function (p) {
      html +=
        "<tr><td>" +
        esc(p.id) +
        '</td><td class="' +
        statusClass(p) +
        '">' +
        esc(p.disabled ? "désactivé" : p.ok ? "ok" : "indisponible") +
        '</td><td class="desk-muted">' +
        esc(p.error || "") +
        "</td></tr>";
    });
    html += "</tbody></table></div>";

    html += '<div class="desk-card desk-span-6"><h3>IA</h3><p>' + esc((payload.ai && payload.ai.available) ? ("Worker Cloudflare · " + (payload.ai.provider || "mistral")) : (payload.ai && payload.ai.reason) || "IA indisponible") + "</p>";
    html += '<p class="desk-muted">Le Desk appelle /ai/research du Worker existant. Les calculs restent côté serveur.</p></div>';

    html += '<div class="desk-card desk-span-6"><h3>Macro essentielle</h3><table class="desk-table"><tbody>';
    (snap.macro || []).slice(0, 20).forEach(function (m) {
      html +=
        "<tr><td>" +
        esc(m.label || m.id) +
        "</td><td>" +
        (m.ok ? esc(m.value) + " " + esc(m.unit || "") + '<div class="desk-muted">' + esc(m.period || "") + " · " + esc(m.source) + "</div>" : '<span class="desk-ko">Donnée indisponible</span><div class="desk-muted">' + esc(m.error || "") + "</div>") +
        "</td></tr>";
    });
    html += "</tbody></table></div>";

    html += '<div class="desk-card desk-span-6"><h3>Actualités officielles</h3>';
    ((payload.news && payload.news.items) || snap.news || []).slice(0, 8).forEach(function (n) {
      html +=
        '<p><a href="' +
        esc(n.url || "#") +
        '" target="_blank" rel="noopener" style="color:#ffd700">' +
        esc(n.title) +
        '</a><br><span class="desk-muted">' +
        esc(n.source) +
        " · " +
        esc(n.theme || "") +
        "</span></p>";
    });
    html += "</div>";

    html += renderQuotes(snap.quotes);

    html +=
      '<div class="desk-card desk-span-12"><h3>Outils Torinvest</h3><div class="desk-links">' +
      '<a href="/course/index.html">Formation</a>' +
      '<a href="/mlf/index.html">MLF</a>' +
      '<a href="/macro-edge.html">Macro Edge</a>' +
      '<a href="/chronos.html">CHRONOS</a>' +
      '<a href="/atlas.html">Atlas</a>' +
      '<a href="/quant-academy/index.html">Quant</a>' +
      '<a href="/journal.html">Journal</a>' +
      '<a href="/strategies.html">Stratégies</a>' +
      '<a href="/calendar.html">Calendrier</a>' +
      "</div></div>";
    return html;
  }

  function safeUrl(url) {
    var s = String(url || "");
    return /^https?:\/\//i.test(s) ? s : "";
  }

  function snapshotOrEmpty(payload) {
    return (payload && payload.snapshot) || null;
  }

  function shortDate(value) {
    var d = new Date(value);
    if (!value || isNaN(d.getTime())) return value ? String(value) : "date indisponible";
    return d.toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  function sourceLabel(source) {
    var map = { fed: "Fed", ecb: "BCE", bea: "BEA", chronos: "CHRONOS" };
    return map[String(source || "").toLowerCase()] || String(source || "Source");
  }

  function renderCatalyst(payload) {
    var snap = snapshotOrEmpty(payload);
    var news = ((payload.news && payload.news.items) || (snap && snap.news) || []).slice(0, 16);
    var events = ((snap && snap.calendar) || []).slice(0, 12);
    var counts = { fed: 0, ecb: 0, bea: 0 };
    news.forEach(function (n) {
      var key = String(n.source || "").toLowerCase();
      if (counts[key] != null) counts[key] += 1;
    });
    var html = '<div class="desk-card desk-span-12 desk-hero">';
    html += '<div class="desk-radar" aria-hidden="true"><span></span><span></span><span></span><i></i></div>';
    html += '<div><h2>Publications</h2><p class="desk-muted">Les titres officiels déjà collectés. Aucune heure d’annonce future n’est inventée.</p>';
    html += '<div class="desk-statrow">';
    html += '<div class="desk-stat"><b>' + news.length + "</b><span>titres</span></div>";
    html += '<div class="desk-stat"><b>' + counts.fed + "</b><span>Fed</span></div>";
    html += '<div class="desk-stat"><b>' + counts.ecb + "</b><span>BCE</span></div>";
    html += '<div class="desk-stat"><b>' + counts.bea + "</b><span>BEA</span></div>";
    html += '<div class="desk-stat"><b>' + events.length + "</b><span>CHRONOS</span></div>";
    html += "</div></div></div>";
    html += '<div class="desk-span-12 desk-timeline">';
    if (!news.length) html += '<div class="desk-card"><p>Donnée indisponible — aucun titre RSS collecté.</p></div>';
    news.forEach(function (n, idx) {
      var href = safeUrl(n.url);
      var hot = n.importance === "high" ? " is-hot" : "";
      html += '<article class="desk-beat' + hot + '" style="animation-delay:' + idx * 45 + 'ms">';
      html += '<div class="desk-beat-dot"></div><div class="desk-beat-card">';
      html += '<div class="desk-beat-meta"><span class="desk-pill">' + esc(sourceLabel(n.source)) + "</span>";
      html += "<span>" + esc(shortDate(n.publishedAt)) + "</span>";
      if (n.importance === "high") html += '<span class="desk-hot">à lire</span>';
      html += "</div>";
      if (href) html += '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(n.title) + "</a>";
      else html += "<strong>" + esc(n.title || "Donnée indisponible") + "</strong>";
      html += "</div></article>";
    });
    html += "</div>";
    html += '<div class="desk-card desk-span-12"><h3>CHRONOS</h3>';
    if (!events.length) html += '<p class="desk-muted">Donnée indisponible — aucun événement CHRONOS dans la dernière collecte.</p>';
    else {
      html += '<div class="desk-chiprow">';
      events.forEach(function (ev) {
        html += '<div class="desk-chip"><b>' + esc(ev.title || ev.name || ev.label || "Événement") + "</b><span>" + esc(ev.date || ev.start || ev.when || "date indisponible") + "</span></div>";
      });
      html += "</div>";
    }
    html += "</div>";
    return html;
  }

  function renderScanner(payload) {
    var snap = snapshotOrEmpty(payload);
    var rows = [];
    var quotes = (snap && snap.quotes) || {};
    Object.keys(quotes).forEach(function (group) {
      (quotes[group] || []).forEach(function (q) {
        rows.push({ group: group, q: q });
      });
    });
    rows.sort(function (a, b) {
      var av = a.q && a.q.ok && a.q.changePct != null ? Math.abs(Number(a.q.changePct)) : -1;
      var bv = b.q && b.q.ok && b.q.changePct != null ? Math.abs(Number(b.q.changePct)) : -1;
      return bv - av;
    });
    var html = '<div class="desk-card desk-span-12"><h2>Ce qui a bougé</h2>';
    html += '<p class="desk-muted">Les mouvements déjà collectés, du plus ample au plus calme. Ce classement ne dit pas quoi faire.</p></div>';
    if (!snap) return html + '<div class="desk-card desk-span-12"><p>Donnée indisponible — aucune collecte.</p></div>';
    var maxAbs = 0.01;
    rows.forEach(function (row) {
      if (row.q && row.q.ok && row.q.changePct != null) maxAbs = Math.max(maxAbs, Math.abs(Number(row.q.changePct)));
    });
    html += '<div class="desk-span-12 desk-scan">';
    rows.forEach(function (row, idx) {
      var q = row.q || {};
      var ch = q.ok && q.changePct != null ? Number(q.changePct) : null;
      var width = ch == null ? 0 : Math.max(8, Math.round((Math.abs(ch) / maxAbs) * 100));
      var cls = ch == null ? "is-miss" : ch > 0 ? "is-up" : ch < 0 ? "is-down" : "is-flat";
      html += '<article class="desk-scan-card ' + cls + '" style="animation-delay:' + idx * 30 + 'ms">';
      html += '<div class="desk-scan-top"><b>' + esc(symbolName(q.symbol)) + "</b><span>" + esc(q.symbol || "") + "</span></div>";
      html += '<div class="desk-scan-price">' + (q.ok ? esc(q.value) : "Donnée indisponible") + "</div>";
      html += '<div class="desk-scan-bar"><i style="width:' + width + '%"></i></div>';
      html += '<div class="desk-scan-ch">' + (ch == null ? "—" : (ch > 0 ? "+" : "") + ch.toFixed(2) + " %") + "</div>";
      html += '<div class="desk-muted">' + esc(q.ok ? sourceName(q.source) : q.reason || "") + "</div>";
      html += "</article>";
    });
    html += "</div>";
    return html;
  }

  function renderRisk(payload) {
    var snap = snapshotOrEmpty(payload);
    var html = '<div class="desk-card desk-span-12"><h2>Ce qui manque</h2>';
    html += '<p class="desk-muted">Cette page dit si la collecte est fraîche, quelle séance est ouverte, et quelles données sont absentes. Ce n’est pas un score de risque.</p></div>';
    if (!snap) return html + '<div class="desk-card desk-span-12"><p>Donnée indisponible — aucune collecte.</p></div>';
    var ageMin = snap.generatedAt ? Math.round((Date.now() - Date.parse(snap.generatedAt)) / 60000) : null;
    var sess = snap.sessions || {};
    html += '<div class="desk-card desk-span-4"><h3>Collecte</h3><div class="desk-kpi">' + esc(ageMin == null ? "—" : ageMin + " min") + '</div><p class="desk-muted">' + esc(snap.generatedAt || "Donnée indisponible") + "</p></div>";
    html += '<div class="desk-card desk-span-4"><h3>Séance</h3><div class="desk-kpi">' + esc(sess.current || "Donnée indisponible") + '</div><p class="desk-muted">' + esc(sess.weekend ? "Week-end" : "Séance calculée à la collecte") + "</p></div>";
    html += '<div class="desk-card desk-span-4"><h3>Rapport du jour</h3><div class="desk-kpi">' + esc(modeLabel(payload.latestReport && payload.latestReport.mode) || "Donnée indisponible") + "</div></div>";
    html += '<div class="desk-card desk-span-6"><h3>Sources</h3><div class="desk-chiprow">';
    (snap.providers || []).forEach(function (p) {
      var label = p.disabled ? "désactivé" : p.ok ? "ok" : "indisponible";
      var cls = p.disabled ? "is-off" : p.ok ? "is-ok" : "is-ko";
      html += '<div class="desk-chip ' + cls + '"><b>' + esc(sourceName(p.id)) + "</b><span>" + esc(label) + (p.error ? " · " + p.error : "") + "</span></div>";
    });
    html += '</div></div><div class="desk-card desk-span-6"><h3>Données manquantes</h3>';
    var missing = snap.missing || [];
    if (!missing.length) html += "<p>Aucune donnée manquante dans la dernière collecte.</p>";
    else {
      html += '<div class="desk-chiprow">';
      missing.slice(0, 16).forEach(function (m) {
        html += '<div class="desk-chip is-ko"><b>' + esc(m.label || m.id) + "</b><span>" + esc(m.reason || "Donnée indisponible") + "</span></div>";
      });
      html += "</div>";
    }
    if (missing.length > 16) html += '<p class="desk-muted">' + (missing.length - 16) + " autres éléments manquants.</p>";
    html += "</div>";
    return html;
  }

  function renderScenarios(payload) {
    var items = (payload && payload.items) || [];
    var html = '<div class="desk-card desk-span-12 desk-scenario-form"><h2>Mes scénarios</h2>';
    html += '<p class="desk-muted">Un scénario est une hypothèse de travail, visible seulement par toi. Écris les faits, puis la condition qui ferait tomber l’hypothèse.</p>';
    html += '<label>Titre<input id="sc-title" maxlength="180"></label>';
    html += '<label>Faits observés<textarea id="sc-facts" rows="3"></textarea></label>';
    html += '<label>Invalidation<textarea id="sc-inv" rows="2"></textarea></label>';
    html += '<button type="button" id="sc-save">Enregistrer le scénario</button></div>';
    html += '<div class="desk-span-12 desk-scenario-grid">';
    if (!items.length) html += '<div class="desk-card"><p>Aucun scénario enregistré.</p></div>';
    items.forEach(function (item, idx) {
      var dead = item.status === "invalidated";
      html += '<article class="desk-scenario-card' + (dead ? " is-dead" : "") + '" style="animation-delay:' + idx * 50 + 'ms">';
      html += '<div class="desk-beat-meta"><span class="desk-pill">' + esc(dead ? "invalidé" : "ouvert") + "</span></div>";
      html += "<h3>" + esc(item.title) + "</h3>";
      html += "<p>" + esc(item.facts || "Faits non renseignés") + "</p>";
      html += '<p class="desk-muted">Invalidation : ' + esc(item.invalidation || "Donnée indisponible") + "</p>";
      html += "<p>" + esc(baselineLine(item, payload && payload.snapshot ? payload.snapshot : (state.data && state.data.snapshot))) + "</p>";
      html += '<div class="desk-scenario-actions">';
      if (!dead) html += '<button type="button" class="sc-invalidate" data-id="' + esc(item.id) + '">Marquer invalidé</button>';
      html += '<button type="button" class="sc-delete" data-id="' + esc(item.id) + '">Retirer</button></div></article>';
    });
    html += "</div>";
    return html;
  }

  function renderPlanned(dep) {
    return (
      '<div class="desk-card desk-span-12"><h2>' +
      esc(dep.title) +
      "</h2><p>Ce département n’est pas encore opérationnel. La V1 pose le cockpit, la collecte, le rapport quotidien et les archives.</p><p class=\"desk-muted\">" +
      esc(dep.blurb) +
      "</p></div>"
    );
  }

  function renderMorning(payload) {
    var latest = payload.latestReport;
    var html = '<div class="desk-card desk-span-12"><h2>Rapport du matin</h2>';
    html += '<p class="desk-muted">Lis d’abord ce qui s’est passé, puis pourquoi ça compte, puis ce qu’il ne faut pas en conclure. Ce texte n’est pas un signal de trading.</p>';
    if (!latest) {
      html += "<p>Donnée indisponible — aucun rapport publié. Génération auto à 7h Europe/Paris.</p></div>";
      return html;
    }
    html +=
      '<p class="desk-muted">' +
      esc(latest.title || latest.dateKey) +
      " · " +
      esc(modeLabel(latest.mode)) +
      (latest.aiError ? " · " + esc(studentAiError(latest.aiError)) : "") +
      '</p><div id="desk-report-body" class="desk-report"></div></div>';
    html += '<div class="desk-card desk-span-12"><h3>Archives</h3><ul>';
    (payload.reports || []).forEach(function (r) {
      html +=
        '<li><a href="#" class="desk-open-report" data-date="' +
        esc(r.dateKey) +
        '" style="color:#ffd700">' +
        esc(r.dateKey) +
        "</a></li>";
    });
    html += "</ul></div>";
    return html;
  }

  function renderAdmin(admin) {
    if (!admin) return '<div class="desk-card desk-span-12"><p>Chargement admin…</p></div>';
    var html = '<div class="desk-card desk-span-12"><h2>Administration Desk</h2><div class="desk-admin-actions">';
    html += '<button type="button" id="desk-collect">Collecter maintenant</button>';
    html += '<button type="button" id="desk-report">Générer le rapport</button>';
    html += "</div>";
    html += "<h3>Clés serveur</h3><p class=\"desk-muted\">FRED " + (admin.keys.fred ? "présente" : "absente") + " · Worker IA " + (admin.keys.workerAi ? "présente" : "absente") + " · EIA " + (admin.keys.eia ? "présente" : "absente") + "</p>";
    html += "<h3>Erreurs récentes</h3><ul>";
    ((admin.errors && admin.errors.items) || []).slice(0, 12).forEach(function (e) {
      html += "<li>" + esc(e.at) + " · " + esc(e.kind) + " · " + esc(e.message) + "</li>";
    });
    html += "</ul><h3>Consommation</h3><pre class=\"desk-muted\">" + esc(JSON.stringify(admin.usage, null, 2)) + "</pre>";
    html += "<h3>Rapports</h3><ul>";
    (admin.reports || []).forEach(function (r) {
      html +=
        "<li>" +
        esc(r.dateKey) +
        " · " +
        esc(r.status) +
        ' <button type="button" class="desk-retract" data-date="' +
        esc(r.dateKey) +
        '">Retirer</button></li>';
    });
    html += "</ul></div>";
    return html;
  }

  function renderPlan(plan) {
    plan = plan || {};
    return (
      '<div class="desk-card desk-span-12 desk-plan"><h2>Mon plan</h2><p class="desk-muted">Notes privées. Une hypothèse de travail, et ce qui la ferait tomber. Pas un ordre de marché.</p>' +
      '<label>Hypothèses<textarea id="plan-hyp" rows="4">' +
      esc(plan.hypotheses || "") +
      "</textarea></label>" +
      '<label>Invalidation<textarea id="plan-inv" rows="3">' +
      esc(plan.invalidation || "") +
      "</textarea></label>" +
      '<label>Notes<textarea id="plan-notes" rows="3">' +
      esc(plan.notes || "") +
      "</textarea></label>" +
      '<button type="button" id="plan-save">Enregistrer</button></div>'
    );
  }

  function currentDep(departments) {
    return (departments || []).find(function (d) {
      return d.id === state.view;
    });
  }

  async function openReport(date) {
    var box = document.getElementById("desk-report-body");
    if (!box) {
      state.view = "morning";
      await paint();
      box = document.getElementById("desk-report-body");
    }
    if (!box) return;
    box.textContent = "Chargement…";
    try {
      var data = await api("/api/desk/reports/" + date);
      var report = data.report || {};
      box.innerHTML =
        renderReportCharts(report.charts) +
        renderReportHtml(studentReportMarkdown(report.markdown || "Donnée indisponible"));
      linkWikiConcepts(box);
    } catch (e) {
      box.textContent = "Donnée indisponible — " + e.message;
    }
  }

  async function paint() {
    var nav = document.getElementById("desk-nav");
    var main = document.getElementById("desk-main");
    if (!state.data) {
      main.innerHTML = '<p class="desk-muted">Chargement du Desk…</p>';
      state.data = await api("/api/desk/cockpit");
    }
    nav.innerHTML = renderNav(state.data.departments);
    var dep = currentDep(state.data.departments) || { id: "overview", title: "Aujourd’hui", status: "v1" };
    var html = "";
    if (dep.id === "overview") {
      if (!state.scenarios) {
        try { state.scenarios = await api("/api/desk/scenarios"); }
        catch (e) { state.scenarios = { scenarios: { items: [] } }; }
      }
      html = '<div class="desk-grid">' + renderToday(state.data) + "</div>";
    } else if (dep.id === "macro" || dep.id === "liquidity" || dep.id === "forex" || dep.id === "gold" || dep.id === "crypto" || dep.id === "energy" || dep.id === "news" || dep.id === "cbanks" || dep.id === "calendar" || dep.id === "memory" || dep.id === "intermarket" || dep.id === "quant") {
      html = '<div class="desk-grid">' + renderTopic(dep, state.data) + "</div>";
    } else if (dep.id === "morning") {
      html = '<div class="desk-grid">' + renderMorning(state.data) + "</div>";
    } else if (dep.id === "catalysts") {
      html = '<div class="desk-grid">' + renderCatalyst(state.data) + "</div>";
    } else if (dep.id === "scanner") {
      html = '<div class="desk-grid">' + renderScanner(state.data) + "</div>";
    } else if (dep.id === "risk") {
      html = '<div class="desk-grid">' + renderRisk(state.data) + "</div>";
    } else if (dep.id === "scenarios") {
      var scenarios = await api("/api/desk/scenarios");
      html = '<div class="desk-grid">' + renderScenarios(scenarios.scenarios) + "</div>";
    } else if (dep.id === "review") {
      var plan = await api("/api/desk/plan");
      html = '<div class="desk-grid">' + renderPlan(plan.plan) + "</div>";
    } else if (dep.id === "regimes" || dep.id === "policy" || dep.id === "flows" || dep.id === "systemic" || dep.id === "institutions") {
      if (!state.macroIntel) {
        main.innerHTML = '<p class="desk-muted">Lecture des sources officielles…</p>';
        state.macroIntel = await api("/api/desk/macro", { timeoutMs: 25000 });
      }
      html = '<div class="desk-grid">' + renderMacroIntel(dep.id, state.macroIntel) + "</div>";
    } else if (dep.id === "admin") {
      if (!state.me || !state.me.isAdmin) {
        html = '<div class="desk-card"><p>Réservé admin.</p></div>';
      } else {
        var admin = await api("/api/desk/admin/status");
        html = '<div class="desk-grid">' + renderAdmin(admin) + "</div>";
      }
    } else {
      html = '<div class="desk-grid">' + renderPlanned(dep) + "</div>";
    }
    main.innerHTML = html;
    animateDesk();
    bind();
    if (dep.id === "morning" && state.data && state.data.latestReport && document.getElementById("desk-report-body")) {
      await openReport(state.data.latestReport.dateKey);
    }
  }

  function animateDesk() {
    var nodes = document.querySelectorAll("#desk-main .desk-card, #desk-main .desk-read-card, #desk-main .desk-jp-kpi, #desk-main .desk-scan-card, #desk-main .desk-scenario-card, #desk-main .desk-chart-card, #desk-main .desk-day-event, #desk-main .desk-jp-scenario, #desk-main .desk-news-card, #desk-main .desk-report-block, #desk-main .desk-beat, #desk-main .desk-session");
    nodes.forEach(function (node, index) {
      node.style.setProperty("--desk-i", String(index % 12));
      node.classList.add("desk-anim");
    });
  }

  function bind() {
    document.querySelectorAll("#desk-nav button, .desk-goto[data-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.view = btn.getAttribute("data-view");
        paint().catch(fail);
      });
    });
    document.querySelectorAll(".desk-open-report").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        openReport(a.getAttribute("data-date"));
      });
    });
    var save = document.getElementById("plan-save");
    if (save) {
      save.addEventListener("click", function () {
        api("/api/desk/plan", {
          method: "PUT",
          body: JSON.stringify({
            hypotheses: document.getElementById("plan-hyp").value,
            invalidation: document.getElementById("plan-inv").value,
            notes: document.getElementById("plan-notes").value,
          }),
        }).then(function () {
          save.textContent = "Enregistré";
        });
      });
    }
    var scenarioSave = document.getElementById("sc-save");
    if (scenarioSave) {
      scenarioSave.addEventListener("click", function () {
        var title = (document.getElementById("sc-title").value || "").trim();
        if (!title) return;
        api("/api/desk/scenarios")
          .then(function (data) {
            var items = ((data.scenarios && data.scenarios.items) || []).slice();
            items.unshift({
              id: "s" + Date.now().toString(36),
              title: title,
              facts: document.getElementById("sc-facts").value,
              invalidation: document.getElementById("sc-inv").value,
              status: "open",
              createdAt: new Date().toISOString(),
            });
            return api("/api/desk/scenarios", { method: "PUT", body: JSON.stringify({ items: items }) });
          })
          .then(function () {
            state.scenarios = null;
            return paint();
          })
          .catch(fail);
      });
    }
    document.querySelectorAll(".sc-invalidate, .sc-delete").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var remove = btn.classList.contains("sc-delete");
        api("/api/desk/scenarios")
          .then(function (data) {
            var items = ((data.scenarios && data.scenarios.items) || []).filter(function (item) {
              return !(remove && item.id === id);
            }).map(function (item) {
              if (!remove && item.id === id) item.status = "invalidated";
              return item;
            });
            return api("/api/desk/scenarios", { method: "PUT", body: JSON.stringify({ items: items }) });
          })
          .then(function () {
            state.scenarios = null;
            return paint();
          })
          .catch(fail);
      });
    });
    var collect = document.getElementById("desk-collect");
    if (collect) {
      collect.addEventListener("click", function () {
        collect.textContent = "Collecte…";
        api("/api/desk/admin/collect", { method: "POST", body: "{}" })
          .then(function () {
            state.data = null;
            return paint();
          })
          .catch(fail);
      });
    }
    var reportBtn = document.getElementById("desk-report");
    if (reportBtn) {
      reportBtn.addEventListener("click", function () {
        reportBtn.textContent = "Génération…";
        api("/api/desk/admin/report", { method: "POST", body: JSON.stringify({ collect: false }) })
          .then(function (data) {
            state.data = null;
            state.view = "morning";
            return paint().then(function () {
              var mode = data && data.report && data.report.mode;
              var err = data && data.report && data.report.ai && data.report.ai.error;
              if (mode === "deterministic" && err) {
                var box = document.getElementById("desk-report-body");
                if (box) box.textContent = "Rapport de secours. " + studentAiError(err);
              }
            });
          })
          .catch(fail);
      });
    }
    document.querySelectorAll(".desk-retract").forEach(function (btn) {
      btn.addEventListener("click", function () {
        api("/api/desk/admin/reports/" + btn.getAttribute("data-date") + "/retract", {
          method: "POST",
          body: JSON.stringify({ reason: "retrait admin" }),
        }).then(function () {
          state.data = null;
          paint().catch(fail);
        });
      });
    });
  }

  function fail(err) {
    var main = document.getElementById("desk-main");
    if (main) main.innerHTML = '<p class="desk-ko">' + esc(err && err.message ? err.message : err) + "</p>";
  }

  window.initTorinvestDesk = async function initTorinvestDesk(me) {
    state.me = me;
    try {
      await paint();
      setInterval(function () {
        var clock = document.getElementById("desk-clock");
        if (clock) {
          clock.textContent = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" }) + " Paris";
        }
        var liveParis = document.getElementById("desk-live-paris");
        var liveSession = document.getElementById("desk-live-session");
        var row = document.getElementById("desk-session-row");
        if (!liveParis || !liveSession || !row) return;
        var sess = liveSessions();
        liveParis.textContent = sess.parisLabel;
        liveSession.textContent = sess.current;
        row.innerHTML = sess.places.map(function (place) {
          var on = sess.active.indexOf(place) >= 0;
          return '<div class="desk-session' + (on ? " is-on" : "") + '"><i></i><b>' + esc(place) + "</b><span>" + (on ? "ouverte" : "fermée") + "</span></div>";
        }).join("");
      }, 1000);
    } catch (e) {
      fail(e);
    }
  };
})();
