/**
 * Dashboard : catégories + bandeau de séance.
 * Les cartes gardent leurs identifiants. Sans ce script, la grille reste entière.
 */
(function () {
  "use strict";

  var CATS = [
    {
      id: "formations",
      label: "Formations",
      hint: "Parcours et manuels",
      ids: [
        "course-access",
        "crypto-access",
        "quant-access",
        "ie-access",
        "patrimoine-access",
        "mlf-access",
        "etudes-access",
        "fondamental-access",
        "masterclass-access",
      ],
    },
    {
      id: "marche",
      label: "Marché",
      hint: "Desk, atlas, analyses",
      ids: [
        "desk-access",
        "macro-edge-access",
        "chronos-access",
        "atlas-access",
        "forex-atlas-access",
        "swing-analyses-access",
        "wiki-access",
      ],
    },
    {
      id: "methode",
      label: "Méthode",
      hint: "Atlas et outils",
      ids: [
        "ict-atlas-access",
        "styles-atlas-access",
        "psycho-atlas-access",
        "indicateurs-atlas-access",
        "indicateurs-torinvest-access",
        "strategies-access",
      ],
    },
    {
      id: "pratique",
      label: "Pratique",
      hint: "Journal, livres, lives",
      ids: ["journal-access", "books-access", "resources-access", "live-access"],
    },
  ];

  function parisHour() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    var hour = parts.find(function (p) { return p.type === "hour"; });
    return hour ? Number(hour.value) : new Date().getHours();
  }

  function activeSessions(hour) {
    var on = [];
    if (hour >= 1 && hour < 10) on.push("Tokyo");
    if (hour >= 9 && hour < 18) on.push("Londres");
    if (hour >= 15 && hour < 23) on.push("New York");
    return on;
  }

  function renderSessions() {
    var root = document.getElementById("dash-sessions");
    if (!root) return;
    var hour = parisHour();
    var on = activeSessions(hour);
    root.innerHTML = ["Tokyo", "Londres", "New York"]
      .map(function (name) {
        return '<span class="dash-session' + (on.indexOf(name) >= 0 ? " on" : "") + '">' + name + "</span>";
      })
      .join("");
  }

  function quoteItems(snapshot) {
    var groups = (snapshot && snapshot.quotes) || {};
    var wanted = ["XAUUSD", "EURUSD", "USDJPY", "SPX", "NASDAQ", "BTC", "WTI"];
    var found = [];
    wanted.forEach(function (symbol) {
      Object.keys(groups).forEach(function (group) {
        (groups[group] || []).forEach(function (quote) {
          if (quote && quote.symbol === symbol && quote.ok && quote.value != null) found.push(quote);
        });
      });
    });
    return found;
  }

  function renderTape(items) {
    var track = document.getElementById("dash-tape-track");
    if (!track) return;
    var html;
    if (!items.length) {
      track.innerHTML = '<span class="dash-tape-item"><b>Séance</b> les cours du Desk apparaissent ici après la collecte</span>';
      track.style.animation = "none";
      return;
    }
    track.style.animation = "";
    html = items
      .map(function (quote) {
        var ch = Number(quote.changePct);
        var cls = !Number.isFinite(ch) ? "" : ch > 0 ? "up" : ch < 0 ? "down" : "";
        var pct = Number.isFinite(ch) ? (ch > 0 ? "+" : "") + ch.toFixed(2) + "%" : "";
        return (
          '<span class="dash-tape-item"><b>' +
          quote.symbol +
          "</b> " +
          quote.value +
          (pct ? ' <span class="' + cls + '">' + pct + "</span>" : "") +
          "</span>"
        );
      })
      .join("");
    track.innerHTML = html + html;
  }

  function loadQuotes() {
    renderTape([]);
    fetch("/api/desk/cockpit", { credentials: "include", headers: { Accept: "application/json" } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.snapshot) renderTape(quoteItems(data.snapshot));
      })
      .catch(function () {});
  }

  function visibleCount(ids) {
    return ids.filter(function (id) {
      var el = document.getElementById(id);
      return el && !el.hidden;
    }).length;
  }

  function openCategory(id) {
    document.querySelectorAll(".dash-cat").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.getAttribute("data-cat") === id ? "true" : "false");
    });
    document.querySelectorAll(".dash-cat-panel").forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-panel") !== id;
    });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  }

  function organize() {
    var grid = document.querySelector(".dash-grid");
    var tabs = document.getElementById("dash-cats");
    if (!grid || !tabs || grid.getAttribute("data-organized") === "1") return;
    grid.setAttribute("data-organized", "1");
    tabs.innerHTML = "";
    CATS.forEach(function (cat) {
      var panel = document.createElement("section");
      panel.className = "dash-cat-panel";
      panel.setAttribute("data-panel", cat.id);
      panel.hidden = true;
      var inner = document.createElement("div");
      inner.className = "grid-2 dash-grid";
      cat.ids.forEach(function (id) {
        var card = document.getElementById(id);
        if (card) inner.appendChild(card);
      });
      panel.appendChild(inner);
      grid.parentNode.insertBefore(panel, grid.nextSibling);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dash-cat";
      btn.setAttribute("data-cat", cat.id);
      btn.setAttribute("aria-selected", "false");
      btn.innerHTML =
        "<small>" + cat.hint + "</small><strong>" + cat.label + "</strong><span>" + visibleCount(cat.ids) + " accès</span>";
      btn.addEventListener("click", function () { openCategory(cat.id); });
      tabs.appendChild(btn);
    });
    grid.hidden = true;
    var hash = (location.hash || "").replace("#", "");
    var start = CATS.some(function (cat) { return cat.id === hash; }) ? hash : "formations";
    openCategory(start);
  }

  function boot() {
    renderSessions();
    organize();
    loadQuotes();
    var guide = document.getElementById("ecosystem-guide-root");
    if (guide && !guide.closest("details")) {
      var details = document.createElement("details");
      details.className = "dash-guide";
      details.innerHTML = "<summary>Comment utiliser La Forge</summary>";
      guide.parentNode.insertBefore(details, guide);
      details.appendChild(guide);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.refreshDashCategories = function () {
    document.querySelectorAll(".dash-cat").forEach(function (btn) {
      var cat = CATS.find(function (item) { return item.id === btn.getAttribute("data-cat"); });
      var span = btn.querySelector("span");
      if (cat && span) span.textContent = visibleCount(cat.ids) + " accès";
    });
  };
})();
