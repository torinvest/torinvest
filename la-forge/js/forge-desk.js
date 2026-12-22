/**
 * TORINVEST DESK — cockpit membre.
 */
(function () {
  "use strict";

  var state = { view: "overview", data: null, me: null };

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
      return '<p class="desk-muted">Graphiques or et dollar absents de ce rapport archivé.</p>';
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
        html += "<h3>" + inline(t.replace(/^#+\s+/, "")) + "</h3>";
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
      html += "<p>" + inline(t) + "</p>";
    });
    closeList();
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
    return fetch(path, opts).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error(j.error || j.message || "Erreur");
        return j;
      });
    });
  }

  function statusClass(p) {
    if (!p) return "desk-off";
    if (p.disabled) return "desk-off";
    return p.ok ? "desk-ok" : "desk-ko";
  }

  function quoteCell(q) {
    if (!q || !q.ok) {
      return '<span class="desk-ko">Donnée indisponible</span><div class="desk-muted">' + esc((q && q.reason) || "") + "</div>";
    }
    var ch = q.changePct != null ? " · " + Number(q.changePct).toFixed(2) + "%" : "";
    return "<strong>" + esc(q.value) + "</strong>" + esc(ch) + '<div class="desk-muted">' + esc(q.source) + " · " + esc(q.quoteType || "") + "</div>";
  }

  function renderNav(departments) {
    var html = "";
    (departments || []).forEach(function (d) {
      html +=
        '<button type="button" data-view="' +
        esc(d.id) +
        '" class="' +
        (state.view === d.id ? "active" : "") +
        '">' +
        esc(d.num + ". " + d.title) +
        "<small>" +
        esc(d.status === "planned" ? "Non opérationnel" : d.blurb) +
        "</small></button>";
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
    html += '<div><h2>Catalyst Radar</h2><p class="desk-muted">Les publications officielles déjà collectées. Aucune heure d’annonce future n’est inventée.</p>';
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
    var html = '<div class="desk-card desk-span-12"><h2>Market Scanner</h2>';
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
      html += '<div class="desk-scan-top"><b>' + esc(q.symbol || "") + "</b><span>" + esc(row.group) + "</span></div>";
      html += '<div class="desk-scan-price">' + (q.ok ? esc(q.value) : "Donnée indisponible") + "</div>";
      html += '<div class="desk-scan-bar"><i style="width:' + width + '%"></i></div>';
      html += '<div class="desk-scan-ch">' + (ch == null ? "—" : (ch > 0 ? "+" : "") + ch.toFixed(2) + " %") + "</div>";
      html += '<div class="desk-muted">' + esc(q.ok ? q.source || "" : q.reason || "") + "</div>";
      html += "</article>";
    });
    html += "</div>";
    return html;
  }

  function renderRisk(payload) {
    var snap = snapshotOrEmpty(payload);
    var html = '<div class="desk-card desk-span-12"><h2>Risk Intelligence</h2>';
    html += '<p class="desk-muted">Faits de collecte uniquement. Aucun score de risque n’est inventé.</p></div>';
    if (!snap) return html + '<div class="desk-card desk-span-12"><p>Donnée indisponible — aucune collecte.</p></div>';
    var ageMin = snap.generatedAt ? Math.round((Date.now() - Date.parse(snap.generatedAt)) / 60000) : null;
    var sess = snap.sessions || {};
    html += '<div class="desk-card desk-span-4"><h3>Collecte</h3><div class="desk-kpi">' + esc(ageMin == null ? "—" : ageMin + " min") + '</div><p class="desk-muted">' + esc(snap.generatedAt || "Donnée indisponible") + "</p></div>";
    html += '<div class="desk-card desk-span-4"><h3>Séance</h3><div class="desk-kpi">' + esc(sess.current || "Donnée indisponible") + '</div><p class="desk-muted">' + esc(sess.weekend ? "Week-end" : "Séance calculée à la collecte") + "</p></div>";
    html += '<div class="desk-card desk-span-4"><h3>Rapport du jour</h3><div class="desk-kpi">' + esc((payload.latestReport && payload.latestReport.mode) || "Donnée indisponible") + "</div></div>";
    html += '<div class="desk-card desk-span-6"><h3>Sources</h3><div class="desk-chiprow">';
    (snap.providers || []).forEach(function (p) {
      var label = p.disabled ? "désactivé" : p.ok ? "ok" : "indisponible";
      var cls = p.disabled ? "is-off" : p.ok ? "is-ok" : "is-ko";
      html += '<div class="desk-chip ' + cls + '"><b>' + esc(p.id) + "</b><span>" + esc(label) + (p.error ? " · " + p.error : "") + "</span></div>";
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
    var html = '<div class="desk-card desk-span-12 desk-scenario-form"><h2>Scenario Tracker</h2>';
    html += '<p class="desk-muted">Scénarios privés, isolés par compte. Un scénario reste une hypothèse pédagogique, avec une condition d’invalidation.</p>';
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
    html += '<p class="desk-muted">Lecture pour un élève : ce qui s’est passé, pourquoi ça compte, et ce qu’il ne faut pas en conclure. Pas un signal de trading.</p>';
    if (!latest) {
      html += "<p>Donnée indisponible — aucun rapport publié. Génération auto à 7h Europe/Paris.</p></div>";
      return html;
    }
    html +=
      '<p class="desk-muted">' +
      esc(latest.title || latest.dateKey) +
      " · " +
      esc(latest.mode || "") +
      (latest.aiError ? " · IA: " + esc(studentAiError(latest.aiError)) : "") +
      '</p><p><button type="button" class="desk-open-report" data-date="' +
      esc(latest.dateKey) +
      '">Ouvrir le rapport</button></p><div id="desk-report-body" class="desk-report"></div></div>';
    html += '<div class="desk-card desk-span-12"><h3>Archives</h3><ul>';
    (payload.reports || []).forEach(function (r) {
      html +=
        '<li><a href="#" class="desk-open-report" data-date="' +
        esc(r.dateKey) +
        '" style="color:#ffd700">' +
        esc(r.dateKey) +
        "</a> · " +
        esc(r.status) +
        " · " +
        esc(r.mode || "") +
        "</li>";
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
      '<div class="desk-card desk-span-12 desk-plan"><h2>Plan de trading quotidien</h2><p class="desk-muted">Privé — isolé par compte. Pas un conseil d’exécution.</p>' +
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
    var dep = currentDep(state.data.departments) || { id: "overview", title: "Overview", status: "v1" };
    var html = "";
    if (dep.id === "overview" || dep.id === "macro" || dep.id === "liquidity" || dep.id === "forex" || dep.id === "gold" || dep.id === "crypto" || dep.id === "energy" || dep.id === "news" || dep.id === "cbanks" || dep.id === "calendar" || dep.id === "memory") {
      html = '<div class="desk-grid">' + renderCockpit(state.data) + "</div>";
      if (dep.id !== "overview") {
        html =
          '<p class="desk-muted" style="margin-bottom:0.75rem">Vue V1 partielle : les données réelles du cockpit alimentent ce département. Le moteur dédié arrive ensuite.</p>' +
          html;
      }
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
    } else if (dep.id === "admin") {
      if (!state.me || !state.me.isAdmin) {
        html = '<div class="desk-card"><p>Réservé admin.</p></div>';
      } else {
        var admin = await api("/api/desk/admin/status");
        html = '<div class="desk-grid">' + renderAdmin(admin) + "</div>";
      }
    } else if (dep.status === "link") {
      html = '<div class="desk-grid">' + renderCockpit(state.data) + "</div>";
    } else {
      html = '<div class="desk-grid">' + renderPlanned(dep) + "</div>";
    }
    main.innerHTML = html;
    bind();
    if (dep.id === "morning" && state.data && state.data.latestReport && document.getElementById("desk-report-body")) {
      await openReport(state.data.latestReport.dateKey);
    }
  }

  function bind() {
    document.querySelectorAll("#desk-nav button").forEach(function (btn) {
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
      }, 1000);
    } catch (e) {
      fail(e);
    }
  };
})();
