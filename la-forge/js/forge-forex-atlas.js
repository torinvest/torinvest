/**
 * Atlas du Trader Forex — globe 3D + panneau économie (modules / cas / exercices / actu).
 * Dépendances CDN : three + globe.gl (chargés dans le shell HTML).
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
    if (!el || typeof Globe !== "function") {
      el.innerHTML =
        '<p class="fxa-empty" style="padding:2rem">Globe 3D indisponible (CDN). Utilise la liste des économies à droite.</p>';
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
      .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
      .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
      .backgroundImageUrl("https://unpkg.com/three-globe/example/img/night-sky.png")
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

  /* ---------- Panel body ---------- */

  function renderMeta(c) {
    var pairs = (c.pairs || []).map(function (p) {
      return '<span class="fxa-pill">' + esc(p) + "</span>";
    }).join("");
    return (
      '<div class="fxa-meta">' +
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
    var pillars = (o.pillars || [])
      .map(function (p) {
        return "<li>" + esc(p) + "</li>";
      })
      .join("");
    return (
      '<div class="fxa-section">' +
      renderMeta(c) +
      "<h2>" +
      esc(c.name) +
      "</h2>" +
      "<p>" +
      esc(o.thesis || c.blurb) +
      "</p>" +
      "<h3>Piliers</h3><ul>" +
      pillars +
      "</ul>" +
      "<h3>Lentille trader</h3><p>" +
      esc(o.traderLens || "") +
      "</p>" +
      (c.status !== "ready"
        ? '<p class="fxa-empty">Contenu complet en rédaction — le modèle USA est la référence. Tu peux déjà faire l’exercice « fiche pays ».</p>'
        : "") +
      "</div>"
    );
  }

  function renderModules(content) {
    var mods = content.modules || [];
    if (!mods.length) return '<p class="fxa-empty">Modules à venir.</p>';
    return (
      '<div class="fxa-section"><h2>Cours & modules</h2>' +
      mods
        .map(function (m) {
          return (
            '<article class="fxa-card"><div class="mins">' +
            (m.minutes ? esc(m.minutes) + " min" : "Bientôt") +
            "</div><strong>" +
            esc(m.title) +
            "</strong><p>" +
            esc(m.body) +
            "</p></article>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderCases(content) {
    var cases = content.cases || [];
    if (!cases.length) {
      return '<p class="fxa-empty">Cas d’étude détaillés à venir pour cette économie. Voir USA pour le modèle.</p>';
    }
    return (
      '<div class="fxa-section"><h2>Cas d’étude</h2>' +
      cases
        .map(function (k) {
          return (
            '<article class="fxa-card"><strong>' +
            esc(k.title) +
            "</strong><p><em>Setup :</em> " +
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
      '<div class="fxa-section"><h2>Exercices</h2>' +
      ex
        .map(function (e) {
          return (
            '<article class="fxa-card"><span class="mins">' +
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

  function renderCorrelations(content) {
    var rows = content.correlations || [];
    var map = countryByIdMap();
    if (!rows.length) {
      return '<p class="fxa-empty">Corrélations détaillées à venir. En attendant : mappe banque centrale + 2 partenaires commerciaux.</p>';
    }
    return (
      '<div class="fxa-section"><h2>Interdépendances</h2>' +
      rows
        .map(function (r) {
          var other = map[r.with];
          var name = other ? other.name : r.with;
          return (
            '<article class="fxa-card"><strong>' +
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
      "</div>"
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

  function renderBody() {
    var c = findCountry(state.countryId);
    var body = document.getElementById("fxa-body");
    var title = document.getElementById("fxa-country-title");
    if (!c || !body) return;
    if (title) title.textContent = c.name;

    var content = contentFor(c.id);
    var html = "";
    switch (state.tab) {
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
    body.innerHTML = html;

    body.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectCountry(btn.getAttribute("data-jump"), true);
      });
    });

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

    // Globe après paint (CDN three/globe déjà chargés)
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
