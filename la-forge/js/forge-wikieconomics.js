(function (global) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function api(path, opts) {
    opts = opts || {};
    return fetch(path, {
      method: opts.method || "GET",
      credentials: "include",
      headers: opts.body ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error(data.error || "Erreur " + res.status);
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  function storeKey(name) { return "wiki_" + name; }
  function readList(name) {
    try { return JSON.parse(localStorage.getItem(storeKey(name)) || "[]"); } catch (_) { return []; }
  }
  function writeList(name, rows) { localStorage.setItem(storeKey(name), JSON.stringify(rows.slice(0, 20))); }

  function remember(item) {
    var recent = readList("recent").filter(function (row) { return row.id !== item.id; });
    recent.unshift({ id: item.id, nameFr: item.nameFr });
    writeList("recent", recent);
  }

  function toggleFav(item) {
    var favs = readList("favs");
    var exists = favs.some(function (row) { return row.id === item.id; });
    favs = exists ? favs.filter(function (row) { return row.id !== item.id; }) : [{ id: item.id, nameFr: item.nameFr }].concat(favs);
    writeList("favs", favs);
    return !exists;
  }

  var state = { q: "", category: "", difficulty: "", nature: "", letter: "", data: null };

  function card(item) {
    return '<article class="wiki-card"><a href="/wikieconomics.html?fiche=' + encodeURIComponent(item.id) + '">' +
      '<div class="wiki-meta">' + esc(item.nature) + " · " + esc(item.difficulty) + (item.status && item.status !== "published" ? " · " + esc(item.status) : "") + "</div>" +
      "<h2>" + esc(item.nameFr) + "</h2><p>" + esc(item.shortDef || "") + "</p></a></article>";
  }

  function renderHome() {
    var root = document.getElementById("wiki-root");
    var data = state.data;
    if (!root || !data) return;
    var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    root.innerHTML =
      '<section class="wiki-hero"><div class="wiki-kicker">WikiEconomics</div><h1>Comprendre les mécanismes qui gouvernent l\'économie mondiale.</h1>' +
      "<p>Encyclopédie économique et financière. Une relation conditionnelle n'est pas présentée comme une vérité universelle.</p>" +
      '<div class="wiki-count">' + esc(String(data.count || 0)) + " fiches publiées · " + esc(String(data.reviewCount || 0)) + " à vérifier</div></section>" +
      '<div class="wiki-search"><input id="wiki-q" type="search" placeholder="Rechercher un concept, un synonyme, une définition" value="' + esc(state.q) + '" /></div>' +
      '<div class="wiki-alpha">' + letters.map(function (letter) {
        return '<button type="button" data-letter="' + letter + '" class="' + (state.letter === letter ? "on" : "") + '">' + letter + "</button>";
      }).join("") + "</div>" +
      '<div class="wiki-filters">' +
      '<button type="button" data-filter="difficulty" data-value="">Difficulté</button>' +
      ["debutant", "intermediaire", "avance"].map(function (value) {
        return '<button type="button" data-filter="difficulty" data-value="' + value + '" class="' + (state.difficulty === value ? "on" : "") + '">' + value + "</button>";
      }).join("") +
      ["loi", "effet", "paradoxe", "sophisme", "courbe", "mecanisme"].map(function (value) {
        return '<button type="button" data-filter="nature" data-value="' + value + '" class="' + (state.nature === value ? "on" : "") + '">' + value + "</button>";
      }).join("") +
      "</div>" +
      '<div class="wiki-filters">' + (data.categories || []).map(function (cat) {
        return '<button type="button" class="wiki-chip' + (state.category === cat.id ? " on" : "") + '" data-cat="' + esc(cat.id) + '">' + esc(cat.label) + "</button>";
      }).join("") + "</div>" +
      '<div class="wiki-layout"><div id="wiki-list">' + (data.items || []).map(card).join("") + "</div>" +
      '<aside class="wiki-side">' +
      "<section><h2>Concept du jour</h2>" + (data.conceptOfDay ? card(data.conceptOfDay) : "<p class='wiki-muted'>Aucun concept.</p>") + "</section>" +
      "<section><h2>Récemment ajoutés</h2>" + (data.recent || []).map(card).join("") + "</section>" +
      "<section><h2>Favoris</h2>" + (readList("favs").map(function (row) { return '<p><a href="/wikieconomics.html?fiche=' + encodeURIComponent(row.id) + '">' + esc(row.nameFr) + "</a></p>"; }).join("") || "<p class='wiki-muted'>Aucun favori.</p>") + "</section>" +
      "<section><h2>Derniers consultés</h2>" + (readList("recent").map(function (row) { return '<p><a href="/wikieconomics.html?fiche=' + encodeURIComponent(row.id) + '">' + esc(row.nameFr) + "</a></p>"; }).join("") || "<p class='wiki-muted'>Aucune consultation.</p>") + "</section>" +
      '<p><a href="/wikieconomics-map.html">Carte des connaissances</a>' + (data.admin ? ' · <a href="/wikieconomics-admin.html">Administration</a>' : "") + "</p>" +
      "</aside></div>";
    bindHome();
  }

  function loadCatalog() {
    var params = new URLSearchParams();
    if (state.q) params.set("q", state.q);
    if (state.category) params.set("category", state.category);
    if (state.difficulty) params.set("difficulty", state.difficulty);
    if (state.nature) params.set("nature", state.nature);
    if (state.letter) params.set("letter", state.letter);
    return api("/api/wikieconomics/catalog?" + params.toString()).then(function (data) {
      state.data = data;
      renderHome();
    });
  }

  function bindHome() {
    var input = document.getElementById("wiki-q");
    var timer = null;
    if (input) {
      input.addEventListener("input", function () {
        state.q = input.value;
        clearTimeout(timer);
        timer = setTimeout(function () { loadCatalog().catch(showError); }, 160);
      });
    }
    document.querySelectorAll("[data-letter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.letter = state.letter === btn.getAttribute("data-letter") ? "" : btn.getAttribute("data-letter");
        loadCatalog().catch(showError);
      });
    });
    document.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = state.category === btn.getAttribute("data-cat") ? "" : btn.getAttribute("data-cat");
        loadCatalog().catch(showError);
      });
    });
    document.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-filter");
        var value = btn.getAttribute("data-value");
        state[key] = state[key] === value ? "" : value;
        loadCatalog().catch(showError);
      });
    });
  }

  function block(title, text) {
    if (!text) return "";
    return '<section class="wiki-block"><h2>' + esc(title) + "</h2><p>" + esc(text) + "</p></section>";
  }

  function renderFiche(data) {
    var root = document.getElementById("wiki-root");
    var fiche = data.fiche;
    remember(fiche);
    var fav = readList("favs").some(function (row) { return row.id === fiche.id; });
    root.innerHTML =
      '<p><a href="/wikieconomics.html">Retour à l\'encyclopédie</a></p>' +
      '<article class="wiki-fiche"><div class="wiki-meta">' + esc(fiche.nature) + " · " + esc(fiche.difficulty) + " · " + esc(fiche.status) + " · " + esc(fiche.visibility) + "</div>" +
      "<h1>" + esc(fiche.nameFr) + "</h1><p class='wiki-muted'>" + esc(fiche.nameEn) + "</p>" +
      '<div class="wiki-actions"><button type="button" class="btn btn-secondary" id="wiki-fav">' + (fav ? "Retirer des favoris" : "Ajouter aux favoris") + "</button></div>" +
      block("Définition", fiche.shortDef) +
      block("Définition approfondie", fiche.deepDef) +
      block("Origine", fiche.origin) +
      block("Auteurs", fiche.authors) +
      block("Mécanisme", fiche.mechanism) +
      block("Chaîne de causalité", fiche.causality) +
      block("Transmission", fiche.transmission) +
      block("Formule", fiche.formula) +
      block("Exemple", fiche.example) +
      block("Exemple historique", fiche.historyExample) +
      block("Conditions", fiche.conditions) +
      block("Limites", fiche.limits) +
      block("Critiques", fiche.critiques) +
      block("Implications macroéconomiques", fiche.macro) +
      block("Marchés", fiche.markets) +
      block("Indicateurs", (fiche.indicators || []).join(" · ")) +
      block("Sources", (fiche.sources || []).join(" · ") || "Aucune source vérifiée n'est attachée. La fiche reste prudente sur les attributions.") +
      "<section class='wiki-block'><h2>Relations</h2>" +
      (data.relations || []).map(function (rel) {
        var other = rel.from === fiche.id ? rel.to : rel.from;
        return '<div class="wiki-rel"><a href="/wikieconomics.html?fiche=' + encodeURIComponent(other) + '">' + esc(other) + "</a> · " +
          esc(rel.type) + (rel.conditional ? " · relation conditionnelle" : "") + "<p>" + esc(rel.explanation) + "</p></div>";
      }).join("") +
      "</section></article>";
    var btn = document.getElementById("wiki-fav");
    if (btn) btn.addEventListener("click", function () {
      var on = toggleFav(fiche);
      btn.textContent = on ? "Retirer des favoris" : "Ajouter aux favoris";
    });
  }

  function renderMap(data) {
    var root = document.getElementById("wiki-root");
    var names = {};
    (data.nodes || []).forEach(function (node) { names[node.id] = node.nameFr; });
    root.innerHTML = '<p><a href="/wikieconomics.html">Retour</a></p><h1>Economics Knowledge Map</h1>' +
      "<p class='wiki-muted'>Chaque lien est expliqué. Une flèche conditionnelle n'est pas une causalité certaine.</p><div class='wiki-map'>" +
      (data.relations || []).map(function (rel) {
        return '<article class="wiki-card"><strong>' + esc(names[rel.from] || rel.from) + "</strong> → <strong>" +
          esc(names[rel.to] || rel.to) + "</strong><p>" + esc(rel.type) + (rel.conditional ? " · conditionnelle" : "") + "</p><p>" +
          esc(rel.explanation) + "</p></article>";
      }).join("") + "</div>";
  }

  function showError(err) {
    var root = document.getElementById("wiki-root");
    if (root) root.innerHTML = "<p class='wiki-muted'>" + esc(err && err.message ? err.message : "Chargement impossible") + "</p>";
  }

  function bootWiki() {
    var params = new URLSearchParams(location.search);
    var id = params.get("fiche");
    if (document.getElementById("wiki-map")) {
      api("/api/wikieconomics/map").then(renderMap).catch(showError);
      return;
    }
    if (id) {
      api("/api/wikieconomics/fiches/" + encodeURIComponent(id)).then(renderFiche).catch(showError);
      return;
    }
    loadCatalog().catch(showError);
  }

  function bootAdmin() {
    var root = document.getElementById("wiki-admin-root");
    if (!root) return;
    api("/api/wikieconomics/admin/fiches").then(function (data) {
      root.innerHTML = '<div class="wiki-admin"><h1>Administration WikiEconomics</h1>' +
        "<p class='wiki-muted'>Créer, publier, importer, exporter. Les brouillons restent invisibles au public.</p>" +
        '<label>Identifiant</label><input id="adm-id" />' +
        '<label>Nom français</label><input id="adm-fr" />' +
        '<label>Nom anglais</label><input id="adm-en" />' +
        '<label>Définition courte</label><textarea id="adm-short" rows="3"></textarea>' +
        '<label>Statut</label><select id="adm-status"><option value="draft">brouillon</option><option value="review">à vérifier</option><option value="published">publié</option></select>' +
        '<label>Visibilité</label><select id="adm-vis"><option value="member">membres</option><option value="public">publique</option></select>' +
        '<p><button type="button" class="btn btn-primary" id="adm-save">Enregistrer</button> ' +
        '<button type="button" class="btn btn-secondary" id="adm-export">Exporter</button> ' +
        '<button type="button" class="btn btn-secondary" id="adm-dup">Doublons</button></p>' +
        '<label>Import JSON</label><textarea id="adm-import" rows="6" placeholder=\'{"fiches":[]}\'></textarea>' +
        '<p><button type="button" class="btn btn-secondary" id="adm-import-btn">Importer</button></p>' +
        '<div id="adm-msg" class="wiki-muted"></div><div id="adm-list"></div></div>';
      document.getElementById("adm-list").innerHTML = (data.items || []).map(function (fiche) {
        return "<p><button type='button' data-edit='" + esc(fiche.id) + "'>" + esc(fiche.nameFr) + "</button> · " + esc(fiche.status) + " · " + esc(fiche.visibility) + "</p>";
      }).join("");
      document.getElementById("adm-save").onclick = function () {
        var id = document.getElementById("adm-id").value.trim();
        api("/api/wikieconomics/admin/fiches/" + encodeURIComponent(id), {
          method: "PUT",
          body: {
            id: id,
            nameFr: document.getElementById("adm-fr").value,
            nameEn: document.getElementById("adm-en").value,
            shortDef: document.getElementById("adm-short").value,
            status: document.getElementById("adm-status").value,
            visibility: document.getElementById("adm-vis").value,
          },
        }).then(function () { bootAdmin(); }).catch(function (err) {
          if (err.status === 404 || err.message === "not_found") {
            return api("/api/wikieconomics/admin/fiches", { method: "POST", body: {
              id: id,
              nameFr: document.getElementById("adm-fr").value,
              nameEn: document.getElementById("adm-en").value,
              shortDef: document.getElementById("adm-short").value,
              status: document.getElementById("adm-status").value,
              visibility: document.getElementById("adm-vis").value,
            }}).then(function () { bootAdmin(); });
          }
          throw err;
        }).catch(function (err) { document.getElementById("adm-msg").textContent = err.message; });
      };
      document.getElementById("adm-export").onclick = function () {
        api("/api/wikieconomics/admin/export").then(function (payload) {
          document.getElementById("adm-import").value = JSON.stringify(payload, null, 2);
        });
      };
      document.getElementById("adm-import-btn").onclick = function () {
        var parsed = JSON.parse(document.getElementById("adm-import").value || "{}");
        api("/api/wikieconomics/admin/import", { method: "POST", body: parsed }).then(function () { bootAdmin(); });
      };
      document.getElementById("adm-dup").onclick = function () {
        api("/api/wikieconomics/admin/duplicates").then(function (payload) {
          document.getElementById("adm-msg").textContent = (payload.duplicates || []).length + " doublon(s) potentiel(s)";
        });
      };
      root.querySelectorAll("[data-edit]").forEach(function (btn) {
        btn.onclick = function () {
          var fiche = (data.items || []).find(function (row) { return row.id === btn.getAttribute("data-edit"); });
          if (!fiche) return;
          document.getElementById("adm-id").value = fiche.id;
          document.getElementById("adm-fr").value = fiche.nameFr || "";
          document.getElementById("adm-en").value = fiche.nameEn || "";
          document.getElementById("adm-short").value = fiche.shortDef || "";
          document.getElementById("adm-status").value = fiche.status || "draft";
          document.getElementById("adm-vis").value = fiche.visibility || "member";
        };
      });
    }).catch(showError);
  }

  global.bootWikiEconomics = bootWiki;
  global.bootWikiAdmin = bootAdmin;
})(window);
