/**
 * Atlas du Trader Forex — globe 3D + panneau économie (modules / cas / exercices / actu).
 * Dépendance : globe.gl self-hosted (/js/vendor/) — CSP bloque les CDN externes.
 */
(function (global) {
  "use strict";

  var state = {
    countryId: "usa",
    tab: "overview",
    globe: null,
    filter: "",
    rates: null,
    newsCache: {},
  };

  var TABS = [
    { id: "overview", label: "Vue d’ensemble" },
    { id: "forex", label: "Forex desk" },
    { id: "modules", label: "Modules" },
    { id: "cases", label: "Cas d’étude" },
    { id: "exercises", label: "Exercices" },
    { id: "correlations", label: "Corrélations" },
    { id: "news", label: "Actualité" },
  ];

  function countries() {
    return global.FOREX_ATLAS_COUNTRIES || [];
  }

  function findCountry(id) {
    var list = countries();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || null;
  }

  function contentFor(id) {
    if (typeof global.forexAtlasGetContent === "function") {
      return global.forexAtlasGetContent(id);
    }
    return { overview: { thesis: "", pillars: [], traderLens: "" }, modules: [], cases: [], exercises: [], correlations: [] };
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function countryByIdMap() {
    var map = {};
    countries().forEach(function (c) {
      map[c.id] = c;
    });
    return map;
  }

  /* ---------- Globe ---------- */

  function markerColor(c) {
    if (c.status === "ready") return "#6ec9b8";
    if (c.id === state.countryId) return "#d4af5f";
    return "rgba(212,175,95,0.55)";
  }

  function buildGlobe() {
    var el = document.getElementById("fxa-globe");
    if (!el) return;
    if (typeof Globe !== "function") {
      el.innerHTML =
        '<p class="fxa-empty" style="padding:2rem">Globe 3D indisponible (script <code>/js/vendor/globe.gl.min.js</code> manquant). Utilise la liste des économies à droite.</p>';
      return;
    }

    var data = countries().map(function (c) {
      return {
        id: c.id,
        lat: c.lat,
        lng: c.lng,
        name: c.name,
        size: c.status === "ready" ? 0.55 : 0.38,
        color: markerColor(c),
      };
    });

    var globe = Globe()
      .globeImageUrl("/img/globe/earth-blue-marble.jpg")
      .bumpImageUrl("/img/globe/earth-topology.png")
      .backgroundImageUrl("/img/globe/night-sky.png")
      .showAtmosphere(true)
      .atmosphereColor("#6ec9b8")
      .atmosphereAltitude(0.12)
      .pointsData(data)
      .pointLat("lat")
      .pointLng("lng")
      .pointAltitude(0.01)
      .pointRadius("size")
      .pointColor("color")
      .pointLabel(function (d) {
        return "<b>" + esc(d.name) + "</b>";
      })
      .onPointClick(function (d) {
        if (d && d.id) selectCountry(d.id, true);
      })
      (el);

    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 0.45;
    globe.controls().enableDamping = true;

    function resize() {
      var w = el.clientWidth || 640;
      var h = el.clientHeight || 520;
      globe.width(w);
      globe.height(h);
    }
    resize();
    window.addEventListener("resize", resize);

    state.globe = globe;
    focusGlobe(state.countryId, false);
  }

  function refreshMarkers() {
    if (!state.globe) return;
    var data = countries().map(function (c) {
      return {
        id: c.id,
        lat: c.lat,
        lng: c.lng,
        name: c.name,
        size: c.id === state.countryId ? 0.62 : c.status === "ready" ? 0.5 : 0.36,
        color: c.id === state.countryId ? "#d4af5f" : markerColor(c),
      };
    });
    state.globe.pointsData(data);
  }

  function focusGlobe(id, animate) {
    var c = findCountry(id);
    if (!c || !state.globe) return;
    var alt = 1.65;
    if (animate === false) {
      state.globe.pointOfView({ lat: c.lat, lng: c.lng, altitude: alt }, 0);
    } else {
      state.globe.controls().autoRotate = false;
      state.globe.pointOfView({ lat: c.lat, lng: c.lng, altitude: alt }, 900);
      setTimeout(function () {
        if (state.globe) state.globe.controls().autoRotate = true;
      }, 4000);
    }
  }

  /* ---------- UI chips / tabs ---------- */

  function renderChips() {
    var box = document.getElementById("fxa-chips");
    if (!box) return;
    var q = (state.filter || "").toLowerCase().trim();
    var html = "";
    countries().forEach(function (c) {
      if (q) {
        var hay = (c.name + " " + c.nameEn + " " + c.currency + " " + c.region).toLowerCase();
        if (hay.indexOf(q) === -1) return;
      }
      var cls = "fxa-chip";
      if (c.id === state.countryId) cls += " active";
      else if (c.status === "ready") cls += " ready";
      html +=
        '<button type="button" class="' +
        cls +
        '" data-id="' +
        esc(c.id) +
        '">' +
        esc(c.name) +
        (c.status === "ready" ? " ·" : "") +
        "</button>";
    });
    box.innerHTML = html || '<span class="fxa-empty">Aucun pays.</span>';
    box.querySelectorAll("[data-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectCountry(btn.getAttribute("data-id"), true);
      });
    });
  }

  function renderTabs() {
    var box = document.getElementById("fxa-tabs");
    if (!box) return;
    box.innerHTML = TABS.map(function (t) {
      return (
        '<button type="button" class="fxa-tab' +
        (t.id === state.tab ? " active" : "") +
        '" data-tab="' +
        t.id +
        '">' +
        esc(t.label) +
        "</button>"
      );
    }).join("");
    box.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.tab = btn.getAttribute("data-tab");
        renderTabs();
        renderBody();
      });
    });
  }

  /* ---------- Schemas ---------- */

  function renderSchema(schema) {
    if (!schema) return "";
    if (schema.type === "bars") return renderBarsSchema(schema);
    if (schema.type === "flow") return renderFlowSchema(schema);
    return "";
  }

  var schemaUid = 0;

  function renderFlowSchema(schema) {
    var steps = schema.steps || [];
    var n = steps.length;
    if (!n) return "";
    var mid = "fxaArr" + ++schemaUid;
    var w = 360;
    var h = 78;
    var boxW = Math.min(78, (w - 20) / n - 8);
    var gap = (w - 20 - n * boxW) / Math.max(n - 1, 1);
    var nodes = "";
    var arrows = "";
    var i;
    for (i = 0; i < n; i++) {
      var x = 10 + i * (boxW + gap);
      var s = steps[i];
      var label = typeof s === "string" ? s : s.label;
      var sub = typeof s === "string" ? "" : s.sub || "";
      nodes +=
        '<rect class="fxa-flow-node" x="' +
        x +
        '" y="18" width="' +
        boxW +
        '" height="44" rx="8"/>' +
        '<text class="fxa-flow-text" x="' +
        (x + boxW / 2) +
        '" y="' +
        (sub ? 36 : 44) +
        '" text-anchor="middle">' +
        esc(label) +
        "</text>";
      if (sub) {
        nodes +=
          '<text class="fxa-flow-sub" x="' +
          (x + boxW / 2) +
          '" y="50" text-anchor="middle">' +
          esc(sub) +
          "</text>";
      }
      if (i < n - 1) {
        var x1 = x + boxW + 2;
        var x2 = x + boxW + gap - 2;
        var cx = (x1 + x2) / 2;
        arrows +=
          '<path class="fxa-arrow" d="M' +
          x1 +
          " 40 L" +
          x2 +
          ' 40" marker-end="url(#' +
          mid +
          ')"/>' +
          '<circle class="fxa-dot" cx="' +
          cx +
          '" cy="40" r="2.2" style="animation-delay:' +
          i * 0.2 +
          's"/>';
      }
    }
    return (
      '<div class="fxa-schema fxa-anim">' +
      '<div class="fxa-schema-title">' +
      esc(schema.title || "Schéma") +
      "</div>" +
      '<svg viewBox="0 0 ' +
      w +
      " " +
      h +
      '" role="img" aria-label="' +
      esc(schema.title || "Schéma") +
      '">' +
      "<defs><marker id=\"" +
      mid +
      "\" markerWidth=\"6\" markerHeight=\"6\" refX=\"5\" refY=\"3\" orient=\"auto\">" +
      '<path d="M0,0 L6,3 L0,6 Z" fill="#6ec9b8"/></marker></defs>' +
      arrows +
      nodes +
      "</svg></div>"
    );
  }

  function renderBarsSchema(schema) {
    var bars = schema.bars || [];
    if (!bars.length) return "";
    var barsHtml = bars
      .map(function (b) {
        return (
          '<div class="fxa-bar" style="height:' +
          Math.max(8, Math.min(100, b.h || 50)) +
          '%"></div>'
        );
      })
      .join("");
    var labels = bars
      .map(function (b) {
        return "<span>" + esc(b.label) + "</span>";
      })
      .join("");
    return (
      '<div class="fxa-schema fxa-anim">' +
      '<div class="fxa-schema-title">' +
      esc(schema.title || "Poids relatifs") +
      "</div>" +
      '<div class="fxa-bars">' +
      barsHtml +
      "</div>" +
      '<div class="fxa-bar-labels">' +
      labels +
      "</div></div>"
    );
  }

  function renderChain(chain) {
    if (!chain || !chain.length) return "";
    var html = '<div class="fxa-case-chain">';
    chain.forEach(function (node, idx) {
      if (idx) html += '<span class="fxa-flow-arrow" aria-hidden="true">→</span>';
      html +=
        '<span class="fxa-case-node ' +
        esc(node.tone || "") +
        '" style="animation-delay:' +
        idx * 0.08 +
        's">' +
        esc(node.label) +
        "</span>";
    });
    return html + "</div>";
  }

  function renderKeyTerms(terms) {
    if (!terms || !terms.length) return "";
    return (
      '<div class="fxa-terms"><h4>Vocabulaire</h4>' +
      terms
        .map(function (t) {
          return (
            '<div class="fxa-term"><dt>' +
            esc(t.term) +
            "</dt><dd>" +
            esc(t.def) +
            "</dd></div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderSections(sections) {
    if (!sections || !sections.length) return "";
    return sections
      .map(function (sec) {
        var paras = (sec.paragraphs || [])
          .map(function (p) {
            return "<p>" + esc(p) + "</p>";
          })
          .join("");
        var bullets = "";
        if (sec.bullets && sec.bullets.length) {
          bullets =
            "<ul>" +
            sec.bullets
              .map(function (b) {
                return "<li>" + esc(b) + "</li>";
              })
              .join("") +
            "</ul>";
        }
        return "<h4>" + esc(sec.title) + "</h4>" + paras + bullets;
      })
      .join("");
  }

  /* ---------- Panel body ---------- */

  function renderMeta(c) {
    var pairs = (c.pairs || [])
      .map(function (p) {
        return '<span class="fxa-pill">' + esc(p) + "</span>";
      })
      .join("");
    return (
      '<div class="fxa-meta fxa-anim">' +
      '<span class="fxa-pill">' +
      esc(c.currency) +
      "</span>" +
      '<span class="fxa-pill">' +
      esc(c.centralBank) +
      "</span>" +
      '<span class="fxa-pill">' +
      esc(c.region) +
      "</span>" +
      pairs +
      "</div>"
    );
  }

  function renderOverview(c, content) {
    var o = content.overview || {};
    var pillars = o.pillars || [];
    var pillarHtml = pillars
      .map(function (p, i) {
        var title = typeof p === "string" ? p : p.title;
        var detail = typeof p === "string" ? "" : p.detail || "";
        return (
          '<div class="fxa-pillar fxa-anim">' +
          '<span class="fxa-pillar-num">' +
          (i + 1) +
          "</span><div><strong>" +
          esc(title) +
          "</strong>" +
          (detail ? "<span>" + esc(detail) + "</span>" : "") +
          "</div></div>"
        );
      })
      .join("");
    return (
      '<div class="fxa-section">' +
      renderMeta(c) +
      '<h2 class="fxa-anim">' +
      esc(c.name) +
      "</h2>" +
      '<p class="fxa-thesis fxa-anim">' +
      esc(o.thesis || c.blurb) +
      "</p>" +
      renderSchema(o.schema) +
      renderSchema(o.bars) +
      '<h3 class="fxa-anim">Piliers</h3><div class="fxa-pillar-grid">' +
      pillarHtml +
      "</div>" +
      '<div class="fxa-lens fxa-anim"><div class="kicker">Lentille trader</div><p style="margin:0.35rem 0 0">' +
      esc(o.traderLens || "") +
      "</p></div>" +
      (c.status !== "ready"
        ? '<p class="fxa-empty fxa-anim">Contenu encore enrichi progressivement — utilise la fiche pays et les modèles USA / Zone euro / Chine / Japon.</p>'
        : "") +
      "</div>"
    );
  }

  function renderModules(content) {
    var mods = content.modules || [];
    if (!mods.length) return '<p class="fxa-empty">Modules à venir.</p>';
    return (
      '<div class="fxa-section"><h2 class="fxa-anim">Cours & modules</h2>' +
      mods
        .map(function (m, idx) {
          return (
            '<article class="fxa-module fxa-anim' +
            (idx === 0 ? " open" : "") +
            '" data-module="' +
            esc(m.id) +
            '">' +
            '<button type="button" class="fxa-module-head" aria-expanded="' +
            (idx === 0 ? "true" : "false") +
            '">' +
            '<span class="fxa-module-chevron" aria-hidden="true"></span>' +
            "<strong>" +
            esc(m.title) +
            '</strong><span class="mins">' +
            (m.minutes ? esc(m.minutes) + " min" : "Bientôt") +
            "</span></button>" +
            '<div class="fxa-module-body">' +
            "<p>" +
            esc(m.body) +
            "</p>" +
            renderSchema(m.schema) +
            renderSections(m.sections) +
            renderKeyTerms(m.keyTerms) +
            "</div></article>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderCases(content) {
    var cases = content.cases || [];
    if (!cases.length) {
      return '<p class="fxa-empty fxa-anim">Cas d’étude détaillés à venir. Voir USA / Zone euro / Chine / Japon.</p>';
    }
    return (
      '<div class="fxa-section"><h2 class="fxa-anim">Cas d’étude</h2>' +
      cases
        .map(function (k) {
          return (
            '<article class="fxa-card fxa-anim"><strong>' +
            esc(k.title) +
            "</strong>" +
            renderChain(k.chain) +
            "<p><em>Setup :</em> " +
            esc(k.setup) +
            "</p><p><em>Impact :</em> " +
            esc(k.impact) +
            "</p><p><em>Leçon :</em> " +
            esc(k.lesson) +
            "</p></article>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderExercises(content) {
    var ex = content.exercises || [];
    if (!ex.length) return '<p class="fxa-empty">Exercices à venir.</p>';
    return (
      '<div class="fxa-section"><h2 class="fxa-anim">Exercices</h2>' +
      ex
        .map(function (e) {
          return (
            '<article class="fxa-card fxa-anim"><span class="mins">' +
            esc(e.type || "pratique") +
            "</span><strong>" +
            esc(e.title) +
            "</strong><p>" +
            esc(e.prompt) +
            "</p></article>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function weightClass(w) {
    var s = String(w || "").toLowerCase();
    if (s.indexOf("critique") >= 0 || s.indexOf("extrême") >= 0) return "crit";
    if (s.indexOf("très") >= 0) return "high";
    if (s.indexOf("haut") >= 0 || s.indexOf("élev") >= 0) return "mid";
    return "low";
  }

  function renderPairGroup(title, arr) {
    if (!arr || !arr.length) return "";
    return (
      '<div class="fxa-pair-group fxa-anim"><div class="fxa-schema-title">' +
      esc(title) +
      '</div><div class="fxa-pair-row">' +
      arr
        .map(function (p) {
          return '<span class="fxa-pair-chip">' + esc(p) + "</span>";
        })
        .join("") +
      "</div></div>"
    );
  }

  function renderDesk(c) {
    var desk =
      typeof global.forexAtlasGetDesk === "function"
        ? global.forexAtlasGetDesk(c.id)
        : null;
    if (!desk) {
      return '<p class="fxa-empty fxa-anim">Fiche Forex desk à venir pour cette économie.</p>';
    }
    var drivers = (desk.drivers || [])
      .map(function (d, i) {
        return (
          '<div class="fxa-driver fxa-anim" style="animation-delay:' +
          i * 0.05 +
          's"><span class="fxa-weight fxa-weight--' +
          weightClass(d.weight) +
          '">' +
          esc(d.weight) +
          "</span><div><strong>" +
          esc(d.name) +
          "</strong><span>" +
          esc(d.why) +
          "</span></div></div>"
        );
      })
      .join("");
    var cal = (desk.calendar || [])
      .map(function (e) {
        return (
          "<tr><td>" +
          esc(e.event) +
          "</td><td>" +
          esc(e.freq) +
          '</td><td><span class="fxa-impact fxa-impact--' +
          weightClass(e.impact) +
          '">' +
          esc(e.impact) +
          "</span></td></tr>"
        );
      })
      .join("");
    var corrs = (desk.correlations || [])
      .map(function (r) {
        return (
          '<article class="fxa-card fxa-anim"><strong>' +
          esc(r.vs) +
          "</strong><p><em>" +
          esc(r.relation) +
          "</em> — " +
          esc(r.note) +
          "</p></article>"
        );
      })
      .join("");
    var traps = (desk.traps || [])
      .map(function (t) {
        return "<li>" + esc(t) + "</li>";
      })
      .join("");
    var checks = (desk.checklist || [])
      .map(function (t) {
        return "<li>" + esc(t) + "</li>";
      })
      .join("");
    var cb = desk.centralBank || {};
    var reg = desk.regime || {};
    var car = desk.carry || {};
    var vol = desk.volatility || {};
    var pairs = desk.pairs || {};

    return (
      '<div class="fxa-section fxa-desk">' +
      '<p class="fxa-thesis fxa-anim"><strong>' +
      esc(desk.quote) +
      "</strong> — " +
      esc(desk.role || "") +
      "</p>" +
      renderPairGroup("Paires majeures", pairs.majors) +
      renderPairGroup("Crosses", pairs.crosses) +
      renderPairGroup("Liés / proxies", pairs.related) +
      '<div class="fxa-desk-grid">' +
      '<article class="fxa-card fxa-anim"><div class="mins">SESSION</div><strong>' +
      esc((desk.sessions && desk.sessions.best) || "") +
      "</strong><p>" +
      esc((desk.sessions && desk.sessions.hoursUTC) || "") +
      "</p><p><em>Liquidité :</em> " +
      esc((desk.sessions && desk.sessions.liquidity) || "") +
      "</p><p>" +
      esc((desk.sessions && desk.sessions.notes) || "") +
      "</p></article>" +
      '<article class="fxa-card fxa-anim"><div class="mins">RÉGIME</div><strong>' +
      esc(reg.type || "") +
      "</strong><p><em>Intervention :</em> " +
      esc(reg.intervention || "") +
      "</p><p><em>Convertibilité :</em> " +
      esc(reg.convertibility || "") +
      "</p><p>" +
      esc(reg.notes || "") +
      "</p></article>" +
      "</div>" +
      '<h3 class="fxa-anim">Banque centrale</h3>' +
      '<article class="fxa-card fxa-anim"><strong>' +
      esc(cb.name || c.centralBank) +
      "</strong><p><em>Mandat :</em> " +
      esc(cb.mandate || "") +
      "</p><p><em>Outils :</em> " +
      esc(cb.tools || "") +
      "</p><p><em>À surveiller :</em> " +
      esc(cb.watch || "") +
      "</p></article>" +
      '<h3 class="fxa-anim">Drivers FX (poids desk)</h3><div class="fxa-driver-list">' +
      drivers +
      "</div>" +
      '<h3 class="fxa-anim">Calendrier qui bouge la devise</h3>' +
      '<div class="fxa-table-wrap fxa-anim"><table class="fxa-cal-table"><thead><tr><th>Événement</th><th>Fréquence</th><th>Impact</th></tr></thead><tbody>' +
      cal +
      "</tbody></table></div>" +
      '<h3 class="fxa-anim">Carry & volatilité</h3>' +
      '<div class="fxa-desk-grid">' +
      '<article class="fxa-card fxa-anim"><div class="mins">CARRY</div><p><em>Long bias :</em> ' +
      esc(car.long || "") +
      "</p><p><em>Short bias :</em> " +
      esc(car.short || "") +
      "</p><p><em>Risque :</em> " +
      esc(car.risk || "") +
      "</p></article>" +
      '<article class="fxa-card fxa-anim"><div class="mins">VOL</div><p><em>Typique :</em> ' +
      esc(vol.typical || "") +
      "</p><p><em>Spikes :</em> " +
      esc(vol.spikes || "") +
      "</p></article>" +
      "</div>" +
      '<h3 class="fxa-anim">Corrélations desk</h3>' +
      corrs +
      '<h3 class="fxa-anim">Pièges classiques</h3><ul class="fxa-anim">' +
      traps +
      '</ul><div class="fxa-lens fxa-anim"><div class="kicker">Checklist pre-trade</div><ul style="margin:0.4rem 0 0">' +
      checks +
      "</ul></div></div>"
    );
  }

  function renderCorrelations(content) {
    var rows = content.correlations || [];
    var map = countryByIdMap();
    if (!rows.length) {
      return '<p class="fxa-empty fxa-anim">Corrélations détaillées à venir. Mappe banque centrale + 2 partenaires.</p>';
    }
    return (
      '<div class="fxa-section"><h2 class="fxa-anim">Interdépendances</h2><div class="fxa-corr-map">' +
      rows
        .map(function (r) {
          var other = map[r.with];
          var name = other ? other.name : r.with;
          return (
            '<article class="fxa-card fxa-corr-card fxa-anim"><strong>' +
            esc(name) +
            '</strong><p><em>Canal :</em> ' +
            esc(r.channel) +
            "</p><p>" +
            esc(r.note) +
            "</p>" +
            (other
              ? '<button type="button" class="fxa-chip" data-jump="' +
                esc(other.id) +
                '">Ouvrir ' +
                esc(other.name) +
                "</button>"
              : "") +
            "</article>"
          );
        })
        .join("") +
      "</div></div>"
    );
  }

  function frankfurterCodes(c) {
    var code = (c.currency || "USD").toUpperCase();
    if (code === "USD") return { base: "USD", targets: ["EUR", "GBP", "JPY", "CAD", "AUD", "CHF"] };
    return { base: "USD", targets: [code] };
  }

  function loadRates(c) {
    var box = document.getElementById("fxa-rates");
    if (!box) return;
    box.innerHTML = '<p class="fxa-empty">Chargement des taux (Frankfurter)…</p>';
    var cfg = frankfurterCodes(c);
    var url =
      "https://api.frankfurter.app/latest?from=" +
      encodeURIComponent(cfg.base) +
      "&to=" +
      cfg.targets.map(encodeURIComponent).join(",");
    fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error("rates " + r.status);
        return r.json();
      })
      .then(function (data) {
        state.rates = data;
        var rates = data.rates || {};
        var keys = Object.keys(rates);
        if (!keys.length) {
          box.innerHTML = '<p class="fxa-empty">Pas de cotation pour cette devise via Frankfurter (ex. peg / marché local).</p>';
          return;
        }
        box.innerHTML =
          '<div class="fxa-rate-grid">' +
          keys
            .map(function (k) {
              return (
                '<div class="fxa-rate"><div class="pair">' +
                esc(data.base) +
                "/" +
                esc(k) +
                '</div><div class="val">' +
                esc(Number(rates[k]).toFixed(4)) +
                "</div></div>"
              );
            })
            .join("") +
          "</div>" +
          '<p class="fxa-news-meta">Source : Frankfurter (BCE) · ' +
          esc(data.date || "") +
          " — indicative, pas un feed broker.</p>";
      })
      .catch(function () {
        box.innerHTML =
          '<p class="fxa-empty">Taux indisponibles (réseau / CORS). Réessaie plus tard.</p>';
      });
  }

  function newsQuery(c) {
    var terms = [c.nameEn || c.name, c.centralBank, c.currency].filter(Boolean);
    return terms.join(" OR ");
  }

  function loadNews(c) {
    var box = document.getElementById("fxa-news");
    if (!box) return;

    var curated =
      '<div class="fxa-card"><strong>Sources officielles / desk</strong><ul>' +
      "<li><a href=\"https://www.bis.org/\" target=\"_blank\" rel=\"noopener\">BIS</a></li>" +
      "<li><a href=\"https://www.imf.org/en/News\" target=\"_blank\" rel=\"noopener\">IMF News</a></li>" +
      "<li><a href=\"https://www.federalreserve.gov/newsevents.htm\" target=\"_blank\" rel=\"noopener\">Fed — Newsevents</a> (si USA)</li>" +
      "<li><a href=\"https://www.ecb.europa.eu/press/html/index.en.html\" target=\"_blank\" rel=\"noopener\">BCE Press</a></li>" +
      "</ul><p class=\"fxa-news-meta\">Flux gratuits navigateur : Wikipedia + Frankfurter. GDELT en tentative (CORS variable).</p></div>";

    box.innerHTML = '<p class="fxa-empty">Actualité…</p>' + curated;

    var cacheKey = c.id;
    if (state.newsCache[cacheKey]) {
      box.innerHTML = state.newsCache[cacheKey] + curated;
      return;
    }

    var wikiTitle = encodeURIComponent((c.nameEn || c.name).replace(/\s+/g, "_"));
    var wikiUrl =
      "https://en.wikipedia.org/api/rest_v1/page/summary/" + wikiTitle;

    fetch(wikiUrl)
      .then(function (r) {
        if (!r.ok) throw new Error("wiki");
        return r.json();
      })
      .then(function (page) {
        var extract = page.extract || "";
        var html =
          '<article class="fxa-news-item"><strong>Contexte (Wikipedia)</strong><p>' +
          esc(extract.slice(0, 480)) +
          (extract.length > 480 ? "…" : "") +
          '</p><p class="fxa-news-meta"><a href="' +
          esc(page.content_urls && page.content_urls.desktop ? page.content_urls.desktop.page : "#") +
          '" target="_blank" rel="noopener">Lire la fiche</a> · à croiser avec data macro, pas une source trading.</p></article>';
        state.newsCache[cacheKey] = html;
        box.innerHTML = html + curated;
      })
      .catch(function () {
        box.innerHTML =
          '<p class="fxa-empty">Résumé Wikipedia indisponible.</p>' + curated;
      });

    // Tentative GDELT (souvent bloqué CORS — silencieux si fail)
    try {
      var q = encodeURIComponent(newsQuery(c));
      var gdelt =
        "https://api.gdeltproject.org/api/v2/doc/doc?query=" +
        q +
        "&mode=ArtList&format=json&maxrecords=8&sort=DateDesc";
      fetch(gdelt)
        .then(function (r) {
          if (!r.ok) throw new Error("gdelt");
          return r.json();
        })
        .then(function (data) {
          var arts = (data && data.articles) || [];
          if (!arts.length) return;
          var items = arts
            .slice(0, 6)
            .map(function (a) {
              return (
                '<div class="fxa-news-item"><a href="' +
                esc(a.url) +
                '" target="_blank" rel="noopener">' +
                esc(a.title || a.url) +
                '</a><div class="fxa-news-meta">' +
                esc(a.sourceCommonName || a.domain || "") +
                " · " +
                esc(a.seendate || "") +
                "</div></div>"
              );
            })
            .join("");
          var block =
            "<h3>Fil GDELT (expérimental)</h3>" + items;
          var prev = state.newsCache[cacheKey] || "";
          state.newsCache[cacheKey] = prev + block;
          if (document.getElementById("fxa-news")) {
            document.getElementById("fxa-news").innerHTML =
              state.newsCache[cacheKey] + curated;
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  function renderNews(c) {
    return (
      '<div class="fxa-section"><h2>Marché & actualité</h2>' +
      '<div id="fxa-rates"></div>' +
      '<div id="fxa-news"></div></div>'
    );
  }

  function bindModules(body) {
    body.querySelectorAll(".fxa-module-head").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var art = btn.closest(".fxa-module");
        if (!art) return;
        var open = art.classList.contains("open");
        body.querySelectorAll(".fxa-module.open").forEach(function (el) {
          el.classList.remove("open");
          var h = el.querySelector(".fxa-module-head");
          if (h) h.setAttribute("aria-expanded", "false");
        });
        if (!open) {
          art.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function renderBody() {
    var c = findCountry(state.countryId);
    var body = document.getElementById("fxa-body");
    var title = document.getElementById("fxa-country-title");
    if (!c || !body) return;
    if (title) {
      title.textContent = c.name;
      title.style.letterSpacing = "0.04em";
      requestAnimationFrame(function () {
        title.style.letterSpacing = "0";
      });
    }

    var content = contentFor(c.id);
    var html = "";
    switch (state.tab) {
      case "forex":
        html = renderDesk(c);
        break;
      case "modules":
        html = renderModules(content);
        break;
      case "cases":
        html = renderCases(content);
        break;
      case "exercises":
        html = renderExercises(content);
        break;
      case "correlations":
        html = renderCorrelations(content);
        break;
      case "news":
        html = renderNews(c);
        break;
      default:
        html = renderOverview(c, content);
    }
    body.classList.remove("fxa-body--enter");
    body.innerHTML = html;
    // retrigger stagger animations
    void body.offsetWidth;
    body.classList.add("fxa-body--enter");

    body.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectCountry(btn.getAttribute("data-jump"), true);
      });
    });
    bindModules(body);

    if (state.tab === "news") {
      loadRates(c);
      loadNews(c);
    }
  }

  function selectCountry(id, animateGlobe) {
    if (!findCountry(id)) return;
    state.countryId = id;
    try {
      history.replaceState(null, "", "#/" + id + "/" + state.tab);
    } catch (e) {}
    renderChips();
    refreshMarkers();
    if (animateGlobe) focusGlobe(id, true);
    renderBody();
  }

  function parseHash() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    if (parts[0] && findCountry(parts[0])) state.countryId = parts[0];
    if (parts[1]) {
      for (var i = 0; i < TABS.length; i++) {
        if (TABS[i].id === parts[1]) {
          state.tab = parts[1];
          break;
        }
      }
    }
  }

  function bootForgeForexAtlas() {
    var root = document.getElementById("forex-atlas-root");
    if (!root) return;
    root.hidden = false;
    parseHash();
    renderChips();
    renderTabs();
    renderBody();

    var search = document.getElementById("fxa-search");
    if (search) {
      search.addEventListener("input", function () {
        state.filter = search.value || "";
        renderChips();
      });
    }

    // Globe après paint (globe.gl vendor déjà chargé)
    requestAnimationFrame(function () {
      try {
        buildGlobe();
      } catch (err) {
        console.warn("[forex-atlas] globe", err);
      }
    });

    window.addEventListener("hashchange", function () {
      parseHash();
      renderChips();
      renderTabs();
      refreshMarkers();
      focusGlobe(state.countryId, true);
      renderBody();
    });
  }

  global.bootForgeForexAtlas = bootForgeForexAtlas;
})(typeof window !== "undefined" ? window : globalThis);
