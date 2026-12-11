/**
 * TORINVEST CHRONOS — machine temporelle interactive (exploration + lecture).
 */
(function () {
  "use strict";

  var MONTHS_FR = [
    "",
    "Janvier",
    "Février",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Août",
    "Septembre",
    "Octobre",
    "Novembre",
    "Décembre",
  ];

  var state = {
    me: null,
    catalog: null,
    year: 2026,
    graph: null,
    mode: "explore",
    filters: {},
    selectedId: null,
    transform: { x: 0, y: 0, k: 1 },
    playback: { idx: 0, timer: null, speed: 1, playing: false },
    positions: {},
    publicationStatus: "preview",
  };

  function eventStatusLabel(ev) {
    if (!ev) return "";
    var v = ev.verification || "";
    var st = ev.status || "";
    if (st === "published") return "Publié";
    if (st === "verified" || v === "sources_collected" || v === "data_verified") {
      return "Documenté";
    }
    if (v === "research_pending" || v === "unverified" || st === "draft") {
      return "Brouillon";
    }
    return st || v || "";
  }

  function yearStatusSuffix(y) {
    if (!y) return "";
    if (y.status === "draft") return " (brouillon)";
    if (y.status === "preview") return " · documenté";
    return "";
  }

  function filteredEvents() {
    var events = (state.graph && state.graph.events) || [];
    return events.filter(function (e) {
      var dims = [e.primaryDimension].concat(e.dimensions || []);
      for (var i = 0; i < dims.length; i++) {
        if (dims[i] && state.filters[dims[i]] === false) return false;
      }
      return true;
    });
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function api(path, options) {
    var res = await fetch(path, {
      credentials: "same-origin",
      headers: { Accept: "application/json", ...(options && options.headers) },
      ...options,
    });
    var data = await res.json().catch(function () {
      return {};
    });
    if (!res.ok) {
      var err = new Error(data.message || data.error || "HTTP " + res.status);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function dimColor(id, taxonomy) {
    var dims = (taxonomy && taxonomy.dimensions) || [];
    for (var i = 0; i < dims.length; i++) {
      if (dims[i].id === id) return dims[i].color;
    }
    return "#ffb400";
  }

  function impactRadius(score, role) {
    var s = Number(score) || 30;
    var base = role === "major" ? 28 : 14;
    return base + (s / 100) * (role === "major" ? 18 : 10);
  }

  function layoutGraph(graph) {
    var cx = 520;
    var cy = 420;
    var R = 280;
    var positions = {};
    var majorsByMonth = {};
    (graph.events || []).forEach(function (e) {
      if (e.role === "major" && e.month) majorsByMonth[e.month] = e;
    });

    for (var m = 1; m <= 12; m++) {
      var ang = -Math.PI / 2 + ((m - 1) / 12) * Math.PI * 2;
      var mx = cx + Math.cos(ang) * R;
      var my = cy + Math.sin(ang) * R;
      var major = majorsByMonth[m];
      if (major) {
        positions[major.id] = {
          x: mx,
          y: my,
          month: m,
          role: "major",
          angle: ang,
        };
      }
    }

    (graph.events || []).forEach(function (e) {
      if (e.role === "major") return;
      var parent = e.parentMajorId && positions[e.parentMajorId];
      var monthPos = null;
      if (parent) monthPos = parent;
      else if (e.month && majorsByMonth[e.month]) {
        monthPos = positions[majorsByMonth[e.month].id];
      }
      if (!monthPos) {
        var a = Math.random() * Math.PI * 2;
        positions[e.id] = {
          x: cx + Math.cos(a) * 80,
          y: cy + Math.sin(a) * 80,
          role: "secondary",
        };
        return;
      }
      var siblings = (graph.events || []).filter(function (x) {
        return (
          x.role !== "major" &&
          (x.parentMajorId === e.parentMajorId ||
            (!e.parentMajorId && x.month === e.month))
        );
      });
      var idx = siblings.indexOf(e);
      if (idx < 0) idx = 0;
      var n = Math.max(siblings.length, 1);
      var orbit = 58 + (idx % 3) * 16;
      var sa = monthPos.angle + ((idx - (n - 1) / 2) / Math.max(n, 1)) * 0.7;
      positions[e.id] = {
        x: monthPos.x + Math.cos(sa) * orbit,
        y: monthPos.y + Math.sin(sa) * orbit,
        role: "secondary",
        month: e.month,
      };
    });

    state.positions = positions;
    return positions;
  }

  function gearPath(cx, cy, r, teeth) {
    var t = teeth || 10;
    var outer = r;
    var inner = r * 0.78;
    var hub = r * 0.32;
    var d = "";
    for (var i = 0; i < t; i++) {
      var a0 = (i / t) * Math.PI * 2;
      var a1 = ((i + 0.35) / t) * Math.PI * 2;
      var a2 = ((i + 0.5) / t) * Math.PI * 2;
      var a3 = ((i + 0.85) / t) * Math.PI * 2;
      var cmd = i === 0 ? "M" : "L";
      d +=
        cmd +
        (cx + Math.cos(a0) * outer).toFixed(1) +
        "," +
        (cy + Math.sin(a0) * outer).toFixed(1) +
        " L" +
        (cx + Math.cos(a1) * outer).toFixed(1) +
        "," +
        (cy + Math.sin(a1) * outer).toFixed(1) +
        " L" +
        (cx + Math.cos(a2) * inner).toFixed(1) +
        "," +
        (cy + Math.sin(a2) * inner).toFixed(1) +
        " L" +
        (cx + Math.cos(a3) * inner).toFixed(1) +
        "," +
        (cy + Math.sin(a3) * inner).toFixed(1) +
        " ";
    }
    d += "Z";
    d +=
      " M" +
      (cx + hub) +
      "," +
      cy +
      " A" +
      hub +
      "," +
      hub +
      " 0 1 0 " +
      (cx - hub) +
      "," +
      cy +
      " A" +
      hub +
      "," +
      hub +
      " 0 1 0 " +
      (cx + hub) +
      "," +
      cy +
      " Z";
    return d;
  }

  function strokeForLink(type) {
    if (type === "causality") return "4,0";
    if (type === "correlation") return "8,6";
    if (type === "hypothesis") return "3,5";
    if (type === "scenario") return "10,4,2,4";
    return "2,3";
  }

  function renderMachine() {
    var graph = state.graph;
    if (!graph) return "";
    var pos = layoutGraph(graph);
    var tax = graph.taxonomy;
    var linksSvg = "";
    (graph.links || []).forEach(function (l) {
      var a = pos[l.from];
      var b = pos[l.to];
      if (!a || !b) return;
      var mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.12;
      var my = (a.y + b.y) / 2 - (b.x - a.x) * 0.12;
      var active =
        state.selectedId &&
        (l.from === state.selectedId || l.to === state.selectedId);
      linksSvg +=
        '<path class="ch-link' +
        (active ? " is-active" : "") +
        (l.type === "torinvest" ? " ch-link--torinvest" : "") +
        '" data-from="' +
        esc(l.from) +
        '" data-to="' +
        esc(l.to) +
        '" d="M' +
        a.x.toFixed(1) +
        "," +
        a.y.toFixed(1) +
        " Q" +
        mx.toFixed(1) +
        "," +
        my.toFixed(1) +
        " " +
        b.x.toFixed(1) +
        "," +
        b.y.toFixed(1) +
        '" stroke-dasharray="' +
        strokeForLink(l.type) +
        '" />';
    });

    var gears = "";
    (graph.events || []).forEach(function (e) {
      var p = pos[e.id];
      if (!p) return;
      if (state.filters[e.primaryDimension] === false) return;
      var r = impactRadius(e.impactScore, e.role);
      var color = dimColor(e.primaryDimension, tax);
      var selected = state.selectedId === e.id;
      var related =
        state.selectedId &&
        (graph.links || []).some(function (l) {
          return (
            (l.from === state.selectedId && l.to === e.id) ||
            (l.to === state.selectedId && l.from === e.id)
          );
        });
      var cls =
        "ch-gear ch-gear--" +
        (e.role || "secondary") +
        (selected ? " is-selected" : "") +
        (related ? " is-related" : "") +
        (eventStatusLabel(e) === "Brouillon" ? " is-draft" : "");
      gears +=
        '<g class="' +
        cls +
        '" data-id="' +
        esc(e.id) +
        '" transform="translate(0,0)">' +
        '<path class="ch-gear-body" d="' +
        gearPath(p.x, p.y, r, e.role === "major" ? 12 : 8) +
        '" style="--ch-dim:' +
        color +
        '" />' +
        '<circle class="ch-gear-hub" cx="' +
        p.x +
        '" cy="' +
        p.y +
        '" r="' +
        (r * 0.22).toFixed(1) +
        '" />' +
        (e.role === "major"
          ? '<text class="ch-gear-month" x="' +
            p.x +
            '" y="' +
            (p.y - r - 10) +
            '">' +
            esc(MONTHS_FR[e.month] || "") +
            "</text>"
          : "") +
        '<title>' +
        esc(e.title) +
        " · Impact " +
        esc(String(e.impactScore || 0)) +
        "</title></g>";
    });

    // Centre mécanique
    var core =
      '<g class="ch-core">' +
      '<circle cx="520" cy="420" r="54" class="ch-core-ring" />' +
      '<circle cx="520" cy="420" r="28" class="ch-core-hub" />' +
      '<text x="520" y="416" class="ch-core-year">' +
      esc(String(state.year)) +
      '</text>' +
      '<text x="520" y="434" class="ch-core-label">CHRONOS</text></g>';

    return (
      '<svg class="ch-svg" viewBox="0 0 1040 840" role="img" aria-label="Machine temporelle CHRONOS">' +
      '<defs><radialGradient id="chGlow" cx="50%" cy="50%"><stop offset="0%" stop-color="#ffb400" stop-opacity="0.25"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="520" cy="420" r="340" fill="url(#chGlow)" opacity="0.55" />' +
      '<g class="ch-viewport" transform="translate(' +
      state.transform.x +
      "," +
      state.transform.y +
      ") scale(" +
      state.transform.k +
      ')">' +
      '<g class="ch-links">' +
      linksSvg +
      "</g>" +
      core +
      '<g class="ch-gears">' +
      gears +
      "</g></g></svg>"
    );
  }

  function renderToolbar() {
    var years = (((state.catalog && state.index) || {}).years) || [];
    if (state.index && state.index.years) years = state.index.years;
    var yearOpts = years
      .map(function (y) {
        return (
          '<option value="' +
          y.year +
          '"' +
          (y.year === state.year ? " selected" : "") +
          ">" +
          y.year +
          yearStatusSuffix(y) +
          "</option>"
        );
      })
      .join("");
    if (!yearOpts) {
      yearOpts = '<option value="2026">2026 · documenté</option>';
    }

    var dims = ((state.catalog && state.catalog.taxonomy) || {}).dimensions || [];
    if (state.graph && state.graph.taxonomy) dims = state.graph.taxonomy.dimensions;
    var filters = dims
      .map(function (d) {
        var on = state.filters[d.id] !== false;
        return (
          '<button type="button" class="ch-filter' +
          (on ? " is-on" : "") +
          '" data-dim="' +
          esc(d.id) +
          '" style="--ch-dim:' +
          esc(d.color) +
          '">' +
          esc(d.short || d.label) +
          "</button>"
        );
      })
      .join("");

    function modeBtn(id, label) {
      return (
        '<button type="button" class="ch-mode' +
        (state.mode === id ? " is-active" : "") +
        '" data-mode="' +
        id +
        '">' +
        label +
        "</button>"
      );
    }

    return (
      '<div class="ch-toolbar">' +
      '<div class="ch-brand-block">' +
      '<p class="ch-kicker">TORINVEST</p>' +
      "<h1>CHRONOS</h1>" +
      '<p class="ch-sub">' +
      esc(
        (state.catalog && state.catalog.catalog && state.catalog.catalog.subtitle) ||
          "La mécanique de l'histoire financière"
      ) +
      "</p>" +
      '<p class="ch-slogan">' +
      esc(
        (state.catalog && state.catalog.catalog && state.catalog.catalog.slogan) ||
          ""
      ) +
      "</p></div>" +
      '<div class="ch-controls">' +
      '<label class="ch-label">Année <select id="ch-year">' +
      yearOpts +
      "</select></label>" +
      '<div class="ch-modes" role="tablist">' +
      modeBtn("explore", "Exploration") +
      modeBtn("playback", "Machine temporelle") +
      modeBtn("seismo", "Sismographe") +
      modeBtn("causality", "Causalités") +
      modeBtn("academy", "Académie") +
      "</div>" +
      '<div class="ch-filters">' +
      filters +
      "</div>" +
      '<div class="ch-nav-tools">' +
      '<button type="button" class="btn btn-secondary btn-sm" id="ch-zoom-in">Zoom +</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="ch-zoom-out">Zoom −</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="ch-recenter">Recentrer</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="ch-fs">Plein écran</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="ch-legend-btn">Légende</button>' +
      "</div>" +
      (state.mode === "playback"
        ? '<div class="ch-playback">' +
          '<button type="button" id="ch-play" class="btn btn-primary btn-sm">Lecture</button>' +
          '<button type="button" id="ch-pause" class="btn btn-secondary btn-sm">Pause</button>' +
          '<button type="button" id="ch-prev" class="btn btn-secondary btn-sm">◀</button>' +
          '<button type="button" id="ch-next" class="btn btn-secondary btn-sm">▶</button>' +
          '<select id="ch-speed"><option value="0.5">×0,5</option><option value="1" selected>×1</option><option value="2">×2</option><option value="4">×4</option></select>' +
          '<div class="ch-progress"><div id="ch-progress-bar"></div></div></div>'
        : "") +
      "</div></div>"
    );
  }

  function renderDrawer() {
    if (!state.selectedId || !state.graph) {
      return '<aside class="ch-drawer" id="ch-drawer" hidden></aside>';
    }
    var ev = null;
    for (var i = 0; i < state.graph.events.length; i++) {
      if (state.graph.events[i].id === state.selectedId) {
        ev = state.graph.events[i];
        break;
      }
    }
    if (!ev) return '<aside class="ch-drawer" id="ch-drawer" hidden></aside>';

    var related = (state.graph.links || []).filter(function (l) {
      return l.from === ev.id || l.to === ev.id;
    });
    var relatedHtml = related
      .map(function (l) {
        var otherId = l.from === ev.id ? l.to : l.from;
        var other = state.graph.events.find(function (e) {
          return e.id === otherId;
        });
        return (
          '<button type="button" class="ch-related" data-id="' +
          esc(otherId) +
          '"><span class="ch-rel-type">' +
          esc(l.type) +
          "</span> " +
          esc((other && other.title) || otherId) +
          "</button>"
        );
      })
      .join("");

    var dims = [ev.primaryDimension]
      .concat(ev.dimensions || [])
      .filter(function (v, i, a) {
        return v && a.indexOf(v) === i;
      })
      .map(function (d) {
        return (
          '<span class="ch-chip" style="--ch-dim:' +
          esc(dimColor(d, state.graph.taxonomy)) +
          '">' +
          esc(d) +
          "</span>"
        );
      })
      .join("");

    return (
      '<aside class="ch-drawer is-open" id="ch-drawer">' +
      '<button type="button" class="ch-drawer-close" id="ch-drawer-close">✕</button>' +
      '<p class="ch-drawer-kicker">' +
      esc(ev.role === "major" ? "Événement majeur" : "Événement secondaire") +
      " · " +
      esc(eventStatusLabel(ev)) +
      " · Impact " +
      esc(String(ev.impactScore || 0)) +
      "/100</p>" +
      "<h2>" +
      esc(ev.title) +
      "</h2>" +
      '<p class="ch-drawer-meta">' +
      esc(ev.date || "") +
      " · " +
      esc(ev.region || "") +
      "</p>" +
      '<div class="ch-chips">' +
      dims +
      "</div>" +
      '<section><h3>Présentation</h3><p>' +
      esc(ev.summary || "—") +
      "</p></section>" +
      (ev.centralQuestion
        ? '<section><h3>Question centrale</h3><p class="ch-question">' +
          esc(ev.centralQuestion) +
          "</p></section>"
        : "") +
      '<section><h3>Que s’est-il passé ?</h3><p>' +
      esc(ev.whatHappened || "Contenu à documenter.") +
      "</p></section>" +
      '<section><h3>Contexte historique</h3><p>' +
      esc(ev.historicalContext || "—") +
      "</p></section>" +
      '<section><h3>Pourquoi c’est important</h3><p>' +
      esc(ev.whyItMatters || "—") +
      "</p></section>" +
      (ev.economicMechanics && ev.economicMechanics.length
        ? "<section><h3>Mécanique économique</h3><ol class=\"ch-mechanics\">" +
          ev.economicMechanics
            .map(function (step) {
              return "<li>" + esc(step) + "</li>";
            })
            .join("") +
          "</ol></section>"
        : "") +
      (ev.pedagogy && (ev.pedagogy.question || ev.pedagogy.answer)
        ? "<section><h3>Enseignement pédagogique</h3><p><strong>Q.</strong> " +
          esc(ev.pedagogy.question || "") +
          "</p><p><strong>R.</strong> " +
          esc(ev.pedagogy.answer || "") +
          "</p></section>"
        : "") +
      '<section><h3>CHRONOS IMPACT SCORE</h3>' +
      '<div class="ch-score"><strong>' +
      esc(String(ev.impactScore || 0)) +
      '</strong><span>' +
      esc(ev.impactBand || "") +
      '</span></div><p class="ch-muted">' +
      esc(ev.impactRationale || "Évaluation éditoriale Torinvest.") +
      "</p>" +
      (ev.impactParts
        ? '<ul class="ch-score-parts"><li>Macro ' +
          esc(String(ev.impactParts.macro || 0)) +
          "/25</li><li>Monétaire " +
          esc(String(ev.impactParts.monetary || 0)) +
          "/20</li><li>Intermarket " +
          esc(String(ev.impactParts.intermarket || 0)) +
          "/25</li><li>Géo " +
          esc(String(ev.impactParts.geopolitics || 0)) +
          "/15</li><li>Persistance " +
          esc(String(ev.impactParts.persistence || 0)) +
          "/15</li></ul>"
        : "") +
      '<p class="ch-muted">Vérification : ' +
      esc(ev.verification || "unverified") +
      "</p></section>" +
      '<section><h3>Événements associés</h3><div class="ch-related-list">' +
      (relatedHtml || '<p class="ch-muted">Aucune relation publiée.</p>') +
      "</div></section>" +
      '<section class="ch-analysis"><h3>Analyse Torinvest</h3><p>' +
      (ev.torinvestAnalysis && ev.torinvestAnalysis.locked
        ? esc(ev.torinvestAnalysis.message)
        : esc(
            (ev.torinvestAnalysis && ev.torinvestAnalysis.text) ||
              (ev.torinvestAnalysis && ev.torinvestAnalysis.message) ||
              "Emplacement réservé aux archives Torinvest."
          )) +
      "</p></section>" +
      '<section><h3>Sources</h3><ul class="ch-sources">' +
      ((ev.sources || [])
        .map(function (s) {
          return (
            "<li><a href=\"" +
            esc(s.url || "#") +
            '" target="_blank" rel="noopener">' +
            esc(s.title || s.url || "Source") +
            "</a>" +
            (s.org ? ' <span class="ch-muted">(' + esc(s.org) + ")</span>" : "") +
            (s.verifies
              ? '<div class="ch-muted">' + esc(s.verifies) + "</div>"
              : "") +
            "</li>"
          );
        })
        .join("") ||
        "<li class=\"ch-muted\">Aucune source — brouillon.</li>") +
      "</ul></section>" +
      "</aside>"
    );
  }

  function renderLegend() {
    return (
      '<div class="ch-legend" id="ch-legend" hidden>' +
      "<h3>Légende</h3>" +
      "<ul>" +
      "<li><strong>Engrenage large</strong> — événement majeur du mois</li>" +
      "<li><strong>Engrenage satellite</strong> — événement secondaire</li>" +
      "<li><strong>Trait plein</strong> — causalité documentée</li>" +
      "<li><strong>Tirets</strong> — corrélation observée</li>" +
      "<li><strong>Pointillés</strong> — hypothèse / brouillon</li>" +
      "<li><strong>Score</strong> — CHRONOS IMPACT (éditorial Torinvest)</li>" +
      "</ul>" +
      '<p class="ch-muted">Ne confondez pas corrélation et causalité. « Documenté » = sources collectées ; pas encore validation éditoriale finale.</p>' +
      "</div>"
    );
  }

  function renderStats() {
    var s = (state.graph && state.graph.stats) || {};
    var events = (state.graph && state.graph.events) || [];
    var documented = events.filter(function (e) {
      return (
        e.status === "verified" ||
        e.status === "published" ||
        e.verification === "sources_collected" ||
        e.verification === "data_verified"
      );
    }).length;
    var pending = events.length - documented;
    return (
      '<div class="ch-stats">' +
      "<div><span>" +
      esc(String(s.total || 0)) +
      "</span>événements</div>" +
      "<div><span>" +
      esc(String(s.majors || 0)) +
      "</span>majeurs</div>" +
      "<div><span>" +
      esc(String(s.systemic || 0)) +
      "</span>systémiques</div>" +
      "<div><span>" +
      esc(String(documented)) +
      "</span>documentés</div>" +
      (pending > 0
        ? '<div><span class="ch-draft-tag">À vérifier</span>' +
          esc(String(pending)) +
          "</div>"
        : '<div><span class="ch-ok-tag">OK</span>corpus sourcé</div>') +
      "</div>"
    );
  }

  function renderSeismo() {
    var events = filteredEvents().slice().sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date));
    });
    var byMonth = {};
    for (var m = 1; m <= 12; m++) byMonth[m] = { max: 0, sum: 0, n: 0, events: [] };
    events.forEach(function (e) {
      var mo = Number(e.month) || Number(String(e.date || "").slice(5, 7)) || 0;
      if (!byMonth[mo]) return;
      var sc = Number(e.impactScore) || 0;
      byMonth[mo].max = Math.max(byMonth[mo].max, sc);
      byMonth[mo].sum += sc;
      byMonth[mo].n += 1;
      byMonth[mo].events.push(e);
    });
    var bars = "";
    for (var i = 1; i <= 12; i++) {
      var row = byMonth[i];
      var h = Math.max(4, Math.round((row.max / 100) * 160));
      var avg = row.n ? Math.round(row.sum / row.n) : 0;
      bars +=
        '<button type="button" class="ch-seismo-bar" data-month="' +
        i +
        '" title="' +
        esc(MONTHS_FR[i] + " — pic " + row.max + " · moy " + avg) +
        '">' +
        '<span class="ch-seismo-fill" style="height:' +
        h +
        'px"></span>' +
        "<em>" +
        esc(MONTHS_FR[i].slice(0, 3)) +
        "</em>" +
        "<small>" +
        esc(String(row.max || "—")) +
        "</small></button>";
    }
    var top = events
      .slice()
      .sort(function (a, b) {
        return (b.impactScore || 0) - (a.impactScore || 0);
      })
      .slice(0, 8)
      .map(function (e) {
        return (
          '<button type="button" class="ch-related" data-id="' +
          esc(e.id) +
          '"><span class="ch-rel-type">' +
          esc(String(e.impactScore || 0)) +
          "</span>" +
          esc(e.title) +
          "</button>"
        );
      })
      .join("");
    return (
      '<div class="ch-panel ch-seismo" id="ch-panel">' +
      "<h2>Sismographe 2026</h2>" +
      '<p class="ch-muted">Intensité CHRONOS Impact Score par mois (pic mensuel). Cliquez une barre pour ouvrir le majeur du mois.</p>' +
      '<div class="ch-seismo-chart">' +
      bars +
      "</div>" +
      "<h3>Plus fortes secousses</h3>" +
      '<div class="ch-related-list">' +
      (top || '<p class="ch-muted">Aucun événement.</p>') +
      "</div></div>"
    );
  }

  function renderCausality() {
    var events = filteredEvents();
    var byId = {};
    events.forEach(function (e) {
      byId[e.id] = e;
    });
    var links = ((state.graph && state.graph.links) || []).filter(function (l) {
      return byId[l.from] && byId[l.to];
    });
    var rows = links
      .slice()
      .sort(function (a, b) {
        return (b.confidence || b.strength || 0) - (a.confidence || a.strength || 0);
      })
      .map(function (l) {
        var a = byId[l.from];
        var b = byId[l.to];
        return (
          '<article class="ch-cause-card">' +
          '<p class="ch-cause-type">' +
          esc(l.type || "") +
          (l.subtype ? " · " + esc(l.subtype) : "") +
          "</p>" +
          '<button type="button" class="ch-related" data-id="' +
          esc(a.id) +
          '">' +
          esc(a.title) +
          "</button>" +
          '<p class="ch-cause-arrow">→ ' +
          esc(l.label || l.explanation || "lien") +
          "</p>" +
          '<button type="button" class="ch-related" data-id="' +
          esc(b.id) +
          '">' +
          esc(b.title) +
          "</button>" +
          '<p class="ch-muted">Confiance ' +
          esc(String(Math.round((l.confidence || l.strength || 0) * 100))) +
          "%</p></article>"
        );
      })
      .join("");
    var chains = ((state.graph && state.graph.year && state.graph.year.chains) || [])
      .map(function (c) {
        return (
          "<li><strong>" +
          esc(c.label || c.id) +
          "</strong> — " +
          esc(c.steps || "") +
          "</li>"
        );
      })
      .join("");
    return (
      '<div class="ch-panel ch-causality" id="ch-panel">' +
      "<h2>Causalités & corrélations</h2>" +
      '<p class="ch-muted">' +
      esc(String(links.length)) +
      " relations visibles (filtres dimensions appliqués).</p>" +
      (chains
        ? "<h3>Parcours macro</h3><ul class=\"ch-chain-list\">" + chains + "</ul>"
        : "") +
      '<div class="ch-cause-grid">' +
      (rows || '<p class="ch-muted">Aucune relation pour ces filtres.</p>') +
      "</div></div>"
    );
  }

  function renderAcademy() {
    var year = (state.graph && state.graph.year) || {};
    var months = year.months || {};
    var events = filteredEvents();
    var pedagogy = events
      .filter(function (e) {
        return e.pedagogy && (e.pedagogy.question || e.pedagogy.answer);
      })
      .slice(0, 12)
      .map(function (e) {
        return (
          '<details class="ch-academy-item"><summary>' +
          esc(e.pedagogy.question || e.title) +
          "</summary>" +
          "<p>" +
          esc(e.pedagogy.answer || "") +
          '</p><button type="button" class="ch-related" data-id="' +
          esc(e.id) +
          '">Voir l’événement</button></details>'
        );
      })
      .join("");
    var synth = "";
    for (var m = 1; m <= 12; m++) {
      var s = months[String(m)] || months[m];
      if (!s) continue;
      synth +=
        '<article class="ch-month-synth"><h3>' +
        esc(MONTHS_FR[m]) +
        (s.theme ? " — " + esc(s.theme) : "") +
        "</h3>" +
        (s.closingLine ? "<p>" + esc(s.closingLine) + "</p>" : "") +
        (s.majorEventId
          ? '<button type="button" class="ch-related" data-id="' +
            esc(s.majorEventId) +
            '">Événement majeur</button>'
          : "") +
        "</article>";
    }
    var annual = year.annualSynthesis
      ? "<h3>Synthèse annuelle</h3><ul>" +
        ((year.annualSynthesis.regimeChanges || [])
          .map(function (x) {
            return "<li>" + esc(x) + "</li>";
          })
          .join("") ||
          "<li class=\"ch-muted\">—</li>") +
        "</ul>" +
        ((year.annualSynthesis.breakPoints || []).length
          ? "<p class=\"ch-muted\">Ruptures : " +
            esc((year.annualSynthesis.breakPoints || []).join(" · ")) +
            "</p>"
          : "")
      : "";
    return (
      '<div class="ch-panel ch-academy" id="ch-panel">' +
      "<h2>Académie CHRONOS</h2>" +
      '<p class="ch-muted">Questions pédagogiques et synthèses — comprendre les mécanismes, pas trader un signal.</p>' +
      "<h3>Questions</h3>" +
      '<div class="ch-academy-list">' +
      (pedagogy || '<p class="ch-muted">Pas encore de Q/R sur les filtres actifs.</p>') +
      "</div>" +
      "<h3>Synthèses mensuelles</h3>" +
      '<div class="ch-month-synth-grid">' +
      (synth || '<p class="ch-muted">Re-seed requis pour les synthèses.</p>') +
      "</div>" +
      annual +
      "</div>"
    );
  }

  function renderAdmin() {
    if (!state.catalog || !state.catalog.access || !state.catalog.access.isAdmin) {
      return "";
    }
    return (
      '<details class="ch-admin"><summary>Administration CHRONOS</summary>' +
      '<form id="ch-admin-form" class="ch-admin-form">' +
      '<input name="title" placeholder="Titre de l’événement" required />' +
      '<input name="date" type="date" required />' +
      '<select name="month">' +
      MONTHS_FR.slice(1)
        .map(function (m, i) {
          return '<option value="' + (i + 1) + '">' + m + "</option>";
        })
        .join("") +
      '</select>' +
      '<select name="role"><option value="secondary">Secondaire</option><option value="major">Majeur</option></select>' +
      '<select name="primaryDimension">' +
      (
        (state.graph && state.graph.taxonomy && state.graph.taxonomy.dimensions) ||
        []
      )
        .map(function (d) {
          return (
            '<option value="' + esc(d.id) + '">' + esc(d.label) + "</option>"
          );
        })
        .join("") +
      '</select>' +
      '<textarea name="summary" rows="3" placeholder="Résumé"></textarea>' +
      '<select name="status"><option value="draft">Brouillon</option><option value="published">Publié</option></select>' +
      '<button type="submit" class="btn btn-primary btn-sm">Créer l’événement</button>' +
      "</form>" +
      '<p class="ch-muted">Les événements créés apparaissent après rechargement du graphe. Seed 2026 déjà injecté si la base était vide.</p>' +
      "</details>"
    );
  }

  function paint() {
    var root = document.getElementById("chronos-root");
    if (!root) return;
    var stageBody = "";
    if (state.mode === "seismo") {
      stageBody = renderSeismo() + renderDrawer();
    } else if (state.mode === "causality") {
      stageBody = renderCausality() + renderDrawer();
    } else if (state.mode === "academy") {
      stageBody = renderAcademy() + renderDrawer();
    } else {
      stageBody =
        '<div class="ch-machine" id="ch-machine">' +
        renderMachine() +
        "</div>" +
        renderDrawer() +
        renderLegend();
    }
    root.innerHTML =
      '<div class="ch-shell" id="ch-shell">' +
      renderToolbar() +
      renderStats() +
      '<div class="ch-stage" id="ch-stage">' +
      stageBody +
      "</div>" +
      renderAdmin() +
      '<p class="ch-footnote">Ne subis plus l’histoire des marchés. Comprends sa mécanique.</p>' +
      "</div>";
    bindUi();
  }

  function selectEvent(id) {
    state.selectedId = id;
    paint();
    if (id) loadEventDetail(id);
  }

  async function loadEventDetail(id) {
    try {
      var data = await api("/api/chronos/events/" + encodeURIComponent(id));
      if (!state.graph) return;
      var list = state.graph.events;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          state.graph.events[i] = Object.assign({}, list[i], data.event);
          break;
        }
      }
      // refresh drawer only
      var drawer = document.getElementById("ch-drawer");
      if (drawer) {
        var tmp = document.createElement("div");
        tmp.innerHTML = renderDrawer();
        drawer.replaceWith(tmp.firstChild);
        bindDrawer();
      }
    } catch (e) {
      /* ignore */
    }
  }

  function bindDrawer() {
    var close = document.getElementById("ch-drawer-close");
    if (close) {
      close.onclick = function () {
        selectEvent(null);
      };
    }
    document.querySelectorAll(".ch-related").forEach(function (btn) {
      btn.onclick = function () {
        selectEvent(btn.getAttribute("data-id"));
      };
    });
  }

  function bindUi() {
    bindDrawer();
    var yearSel = document.getElementById("ch-year");
    if (yearSel) {
      yearSel.onchange = function () {
        loadYear(Number(yearSel.value));
      };
    }
    document.querySelectorAll(".ch-mode").forEach(function (btn) {
      btn.onclick = function () {
        var mode = btn.getAttribute("data-mode");
        stopPlayback();
        state.mode = mode || "explore";
        paint();
      };
    });
    document.querySelectorAll(".ch-seismo-bar").forEach(function (btn) {
      btn.onclick = function () {
        var mo = Number(btn.getAttribute("data-month"));
        var events = filteredEvents();
        var major = null;
        for (var i = 0; i < events.length; i++) {
          if (Number(events[i].month) === mo && events[i].role === "major") {
            major = events[i];
            break;
          }
        }
        if (!major) {
          for (var j = 0; j < events.length; j++) {
            if (Number(events[j].month) === mo) {
              major = events[j];
              break;
            }
          }
        }
        if (major) selectEvent(major.id);
      };
    });
    document.querySelectorAll(".ch-filter").forEach(function (btn) {
      btn.onclick = function () {
        var dim = btn.getAttribute("data-dim");
        state.filters[dim] = state.filters[dim] === false ? true : false;
        paint();
      };
    });
    document.querySelectorAll(".ch-gear").forEach(function (g) {
      g.addEventListener("click", function (e) {
        e.stopPropagation();
        selectEvent(g.getAttribute("data-id"));
      });
    });
    var machine = document.getElementById("ch-machine");
    if (machine) {
      enablePanZoom(machine);
    }
    var zin = document.getElementById("ch-zoom-in");
    var zout = document.getElementById("ch-zoom-out");
    var rec = document.getElementById("ch-recenter");
    var fs = document.getElementById("ch-fs");
    var leg = document.getElementById("ch-legend-btn");
    if (zin)
      zin.onclick = function () {
        state.transform.k = Math.min(2.8, state.transform.k * 1.2);
        paint();
      };
    if (zout)
      zout.onclick = function () {
        state.transform.k = Math.max(0.45, state.transform.k / 1.2);
        paint();
      };
    if (rec)
      rec.onclick = function () {
        state.transform = { x: 0, y: 0, k: 1 };
        paint();
      };
    if (fs)
      fs.onclick = function () {
        var shell = document.getElementById("ch-shell");
        if (!shell) return;
        if (!document.fullscreenElement) shell.requestFullscreen().catch(function () {});
        else document.exitFullscreen();
      };
    if (leg)
      leg.onclick = function () {
        var el = document.getElementById("ch-legend");
        if (el) el.hidden = !el.hidden;
      };

    if (state.mode === "playback") bindPlayback();

    var form = document.getElementById("ch-admin-form");
    if (form) {
      form.onsubmit = async function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        var body = {
          year: state.year,
          title: String(fd.get("title") || "").trim(),
          date: String(fd.get("date") || ""),
          month: Number(fd.get("month")),
          role: String(fd.get("role")),
          primaryDimension: String(fd.get("primaryDimension")),
          dimensions: [String(fd.get("primaryDimension"))],
          summary: String(fd.get("summary") || ""),
          status: String(fd.get("status") || "draft"),
          verification: "unverified",
          impactParts: {
            macro: 10,
            monetary: 8,
            intermarket: 8,
            geopolitics: 5,
            persistence: 5,
          },
        };
        try {
          await api("/api/chronos/admin/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          form.reset();
          await loadYear(state.year);
        } catch (err) {
          alert(err.message || String(err));
        }
      };
    }
  }

  function enablePanZoom(el) {
    var dragging = false;
    var lastX = 0;
    var lastY = 0;
    el.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest(".ch-gear")) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.transform.x += dx;
      state.transform.y += dy;
      var vp = el.querySelector(".ch-viewport");
      if (vp) {
        vp.setAttribute(
          "transform",
          "translate(" +
            state.transform.x +
            "," +
            state.transform.y +
            ") scale(" +
            state.transform.k +
            ")"
        );
      }
    });
    el.addEventListener("pointerup", function () {
      dragging = false;
    });
    el.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        var factor = e.deltaY < 0 ? 1.08 : 1 / 1.08;
        state.transform.k = Math.max(0.45, Math.min(2.8, state.transform.k * factor));
        var vp = el.querySelector(".ch-viewport");
        if (vp) {
          vp.setAttribute(
            "transform",
            "translate(" +
              state.transform.x +
              "," +
              state.transform.y +
              ") scale(" +
              state.transform.k +
              ")"
          );
        }
      },
      { passive: false }
    );
  }

  function sortedEvents() {
    return (state.graph.events || [])
      .slice()
      .sort(function (a, b) {
        return String(a.date).localeCompare(String(b.date));
      });
  }

  function stopPlayback() {
    if (state.playback.timer) {
      clearInterval(state.playback.timer);
      state.playback.timer = null;
    }
    state.playback.playing = false;
  }

  function bindPlayback() {
    var events = sortedEvents();
    function showIdx(i) {
      if (!events.length) return;
      state.playback.idx = (i + events.length) % events.length;
      selectEvent(events[state.playback.idx].id);
      var bar = document.getElementById("ch-progress-bar");
      if (bar) {
        bar.style.width =
          ((state.playback.idx + 1) / events.length) * 100 + "%";
      }
    }
    var play = document.getElementById("ch-play");
    var pause = document.getElementById("ch-pause");
    var prev = document.getElementById("ch-prev");
    var next = document.getElementById("ch-next");
    var speed = document.getElementById("ch-speed");
    if (speed)
      speed.onchange = function () {
        state.playback.speed = Number(speed.value) || 1;
        if (state.playback.playing) {
          stopPlayback();
          if (play) play.click();
        }
      };
    if (play)
      play.onclick = function () {
        stopPlayback();
        state.playback.playing = true;
        var ms = 2200 / state.playback.speed;
        state.playback.timer = setInterval(function () {
          showIdx(state.playback.idx + 1);
        }, ms);
        showIdx(state.playback.idx);
      };
    if (pause) pause.onclick = stopPlayback;
    if (prev)
      prev.onclick = function () {
        stopPlayback();
        showIdx(state.playback.idx - 1);
      };
    if (next)
      next.onclick = function () {
        stopPlayback();
        showIdx(state.playback.idx + 1);
      };
  }

  async function loadYear(year) {
    state.year = year;
    stopPlayback();
    var q = state.catalog && state.catalog.access && state.catalog.access.isAdmin ? "?drafts=1" : "";
    var data = await api("/api/chronos/years/" + year + "/graph" + q);
    state.graph = data.graph;
    state.publicationStatus = data.publicationStatus || "preview";
    state.selectedId = null;
    state.transform = { x: 0, y: 0, k: 1 };
    paint();
  }

  async function initChronos(me) {
    state.me = me || null;
    var root = document.getElementById("chronos-root");
    if (!root) return;
    root.innerHTML = '<p class="ch-loading">Initialisation CHRONOS…</p>';
    try {
      var cat = await api("/api/chronos/catalog");
      state.catalog = cat;
      if (!cat.access || !cat.access.canRead) {
        root.innerHTML =
          '<div class="ch-locked"><h2>CHRONOS</h2><p>Accès Premium requis pour explorer la mécanique de l’histoire financière.</p>' +
          '<p class="ch-muted">Raison : ' +
          esc((cat.access && cat.access.reason) || "forbidden") +
          '</p><a class="btn btn-primary" href="/dashboard.html">Retour dashboard</a></div>';
        return;
      }
      var years = await api("/api/chronos/years");
      state.index = years.index;
      var y =
        (cat.catalog && cat.catalog.defaultYear) ||
        (state.index.years[0] && state.index.years[0].year) ||
        2026;
      await loadYear(y);
    } catch (err) {
      root.innerHTML =
        '<p class="ch-loading">' +
        esc(err.message || String(err)) +
        (err.status === 403
          ? ' · <a href="/dashboard.html">Dashboard</a>'
          : " · Vérifie que l’API CHRONOS est montée (DEPLOY-CHRONOS.sh).") +
        "</p>";
    }
  }

  window.initChronos = initChronos;
})();
