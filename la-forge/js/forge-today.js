/**
 * Page Aujourd’hui, bandeau dashboard, calendrier économique, fiche coaching.
 */
(function (global) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function api(path) {
    return fetch(path, { credentials: "include", headers: { Accept: "application/json" } }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error((data && (data.message || data.error)) || "Erreur " + res.status);
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  function liveJournalHref(opts) {
    var q = new URLSearchParams();
    q.set("from", "live");
    if (opts && opts.moduleId) q.set("module", String(opts.moduleId));
    if (opts && opts.title) q.set("title", String(opts.title).slice(0, 120));
    if (opts && opts.date) q.set("date", String(opts.date).slice(0, 10));
    return "/journal.html?" + q.toString();
  }

  function impactClass(impact) {
    var v = String(impact || "").toLowerCase();
    if (v === "high") return "high";
    if (v === "holiday") return "holiday";
    return "";
  }

  function uniqueHolidayPlaces(events) {
    var seen = {};
    var out = [];
    (events || []).forEach(function (e) {
      if (!e || e.impact !== "Holiday") return;
      var place = e.country || e.title || "";
      if (!place || seen[place]) return;
      seen[place] = true;
      out.push(place);
    });
    return out;
  }

  function eventHtml(event) {
    return (
      '<div class="today-event">' +
      "<span>" + esc(event.timeParis || "—") + "</span>" +
      "<span>" + esc(event.country || "") + "</span>" +
      "<div><strong>" + esc(event.title || "Événement") + "</strong>" +
      '<div><span class="today-impact ' + impactClass(event.impact) + '">' +
      esc(event.impact === "Holiday" ? "Férié" : event.impact || "") +
      "</span></div></div></div>"
    );
  }

  function moduleLabel(mod) {
    if (!mod) return "Parcours ÉLITE validé";
    return mod.id + (mod.started ? " · commencé" : " · à ouvrir");
  }

  function renderDash(data) {
    var root = document.getElementById("dash-today");
    if (!root) return;
    var events = data.events || [];
    var notable = events.filter(function (e) { return e.impact !== "Holiday"; });
    var holidays = events.filter(function (e) { return e.impact === "Holiday"; });
    var eventText = notable.length
      ? notable.slice(0, 2).map(function (e) { return (e.timeParis ? e.timeParis + " " : "") + e.title; }).join(" · ")
      : holidays.length
        ? "Jour férié · " + holidays.map(function (e) { return e.country; }).filter(Boolean).slice(0, 4).join(", ")
        : data.calendarOk
          ? "Aucune annonce datée aujourd’hui"
          : "Calendrier indisponible";
    var reportText = data.report && data.report.fiveLines && data.report.fiveLines[0]
      ? data.report.fiveLines[0]
      : "Rapport du matin pas encore publié";
    var journalText = data.journal && data.journal.done ? "Journal du jour écrit" : "Pas encore journalisé";
    root.innerHTML =
      '<div class="dash-today-head"><div><span class="today-kicker"><i></i> Aujourd’hui</span>' +
      "<h2>La journée, en un regard</h2></div>" +
      '<a class="btn btn-primary btn-sm" href="/today.html">Ouvrir la journée</a></div>' +
      '<div class="dash-today-grid">' +
      '<a class="dash-today-tile" href="/today.html"><small>Rapport</small><strong>' + esc(reportText) + "</strong></a>" +
      '<a class="dash-today-tile" href="/today.html#annonces"><small>Annonces</small><strong>' + esc(eventText) + "</strong></a>" +
      '<a class="dash-today-tile" href="' + esc((data.nextModule && data.nextModule.href) || "/course/index.html") + '"><small>Module</small><strong>' + esc(moduleLabel(data.nextModule)) + "</strong></a>" +
      '<a class="dash-today-tile" href="/journal.html"><small>Journal</small><strong>' + esc(journalText) + "</strong></a>" +
      "</div>";
  }

  function renderToday(data) {
    var root = document.getElementById("today-root");
    if (!root) return;
    var events = data.events || [];
    var lines = (data.report && data.report.fiveLines) || [];
    var week = data.week || {};
    var sunday = !!week.sunday;
    root.innerHTML =
      '<section class="today-hero">' +
      '<span class="today-kicker"><i></i> Salle de marché · membre</span>' +
      "<h1>Aujourd’hui</h1>" +
      "<p>Le rapport du matin, les annonces datées, le module à valider, et si le journal du jour est fait.</p>" +
      '<div class="today-date">' + esc(data.dateKey || "") + " · heure de Paris</div>" +
      "</section>" +
      '<div class="today-grid">' +
      '<article class="today-card"><h2>Rapport du matin</h2>' +
      (lines.length
        ? '<ol class="today-lines">' + lines.map(function (line) { return "<li>" + esc(line) + "</li>"; }).join("") + "</ol>"
        : '<p class="today-muted">Le rapport du matin n’est pas encore publié. Il arrive après la collecte, à partir de 7 h.</p>') +
      '<div class="today-actions"><a class="btn btn-secondary" href="/desk.html">Lire le Desk</a></div>' +
      "</article>" +
      '<article class="today-card" id="annonces"><h2>Annonces du jour</h2>' +
      (events.length
        ? '<div class="today-events">' +
          events.filter(function (e) { return e.impact !== "Holiday"; }).map(eventHtml).join("") +
          (events.some(function (e) { return e.impact === "Holiday"; })
            ? '<p class="today-muted">Fériés : ' +
              uniqueHolidayPlaces(events).map(esc).join(", ") +
              "</p>"
            : "") +
          "</div>"
        : '<p class="today-muted">' +
          (data.calendarOk
            ? "Aucune annonce à impact moyen ou fort n’est datée aujourd’hui."
            : "Le calendrier n’a pas répondu. Aucun horaire n’est inventé.") +
          "</p>") +
      "</article>" +
      '<article class="today-card"><h2>Prochain module</h2>' +
      "<h3>" + esc(moduleLabel(data.nextModule)) + "</h3>" +
      '<p class="today-muted">' +
      (data.nextModule
        ? "Valide les sections, le chart et le quiz. Le module suivant s’ouvre ensuite."
        : "Les modules ÉLITE sont validés. Tu peux reprendre celui qui a coincé cette semaine.") +
      "</p>" +
      '<div class="today-actions"><a class="btn btn-primary" href="' +
      esc((data.nextModule && data.nextModule.href) || "/course/index.html") +
      '">Ouvrir le module</a></div>' +
      "</article>" +
      '<article class="today-card"><h2>Journal</h2>' +
      '<span class="today-status ' + (data.journal && data.journal.done ? "ok" : "wait") + '">' +
      (data.journal && data.journal.done ? "Journalisé" : "À faire") +
      "</span>" +
      '<p class="today-muted" style="margin-top:0.55rem">' +
      (data.journal && data.journal.done
        ? data.journal.count + " trade(s) noté(s) aujourd’hui."
        : "Aucun trade noté aujourd’hui. Une idée, un live ou une absence de trade se journalisent aussi.") +
      "</p>" +
      '<div class="today-actions"><a class="btn btn-primary" href="/journal.html">Ouvrir le journal</a>' +
      '<a class="btn btn-secondary" href="/coaching-prep.html">Fiche coaching</a></div>' +
      "</article></div>" +
      '<section class="today-sunday"' + (sunday ? "" : "") + ">" +
      "<h2 style=\"margin:0 0 0.35rem;color:#99f6e4;font-size:1rem\">" +
      (sunday ? "Revue du dimanche" : "Semaine en cours") +
      "</h2>" +
      '<p class="today-muted">' + esc((week.from || "") + " → " + (week.to || "")) + "</p>" +
      '<div class="today-week">' +
      '<div class="today-metric"><b>' + esc(String((week.validated || []).length)) + "</b><span>Modules validés</span></div>" +
      '<div class="today-metric"><b>' + esc(String(week.tradeCount || 0)) + "</b><span>Trades journalisés</span></div>" +
      '<div class="today-metric"><b>' + esc(String((week.errors || []).length + (week.repeatedTags || []).length)) + "</b><span>Erreurs qui reviennent</span></div>" +
      '<div class="today-metric"><b>' + esc((week.resume && week.resume.id) || "—") + "</b><span>Module à reprendre</span></div>" +
      "</div>" +
      '<p class="today-muted" style="margin-top:0.7rem">' +
      esc((week.resume && week.resume.reason) || "") +
      ((week.errors && week.errors.length)
        ? " Erreur répétée : " + week.errors.map(function (e) { return e.text; }).join(" · ")
        : " Pas encore d’erreur répétée dans les revues de la semaine.") +
      "</p></section>";
  }

  function renderCalendar(data) {
    var root = document.getElementById("cal-econ");
    if (!root) return;
    var events = data.today || [];
    root.hidden = false;
    root.innerHTML =
      "<h2>Annonces datées d’aujourd’hui</h2>" +
      (events.length
        ? '<div class="today-events">' +
          events.filter(function (e) { return e.impact !== "Holiday"; }).map(eventHtml).join("") +
          (events.some(function (e) { return e.impact === "Holiday"; })
            ? '<p class="today-muted">Fériés : ' +
              uniqueHolidayPlaces(events).map(esc).join(", ") +
              "</p>"
            : "") +
          "</div>"
        : '<p class="today-muted">' +
          (data.ok ? "Aucune annonce moyenne ou forte datée aujourd’hui." : "Calendrier indisponible.") +
          "</p>") +
      '<p class="today-muted" style="margin:0.6rem 0 0">Horaires en heure de Paris. Source : calendrier de la semaine et Réserve fédérale.</p>';
  }

  function renderPrep(data) {
    var root = document.getElementById("prep-root");
    if (!root) return;
    var trades = data.trades || [];
    if (!trades.length) {
      root.innerHTML = '<p class="today-muted">Aucun trade dans le journal. Ajoute les 5 derniers avant le coaching.</p>';
      return;
    }
    root.innerHTML = trades
      .map(function (trade, index) {
        var shots = (trade.images || [])
          .map(function (img) {
            return '<img src="' + esc(img.url) + '" alt="' + esc(img.caption || trade.symbol) + '" loading="lazy" />';
          })
          .join("");
        var questions = (trade.review || [])
          .map(function (q) {
            return (
              '<p class="prep-q"><strong>' +
              esc(q.label) +
              "</strong><br />" +
              esc(q.answer || "Pas encore répondu.") +
              "</p>"
            );
          })
          .join("");
        return (
          '<article class="prep-trade">' +
          "<h2 style=\"margin:0;color:#ffe9a0\">" +
          (index + 1) +
          ". " +
          esc(trade.symbol) +
          " · " +
          esc(trade.side || "") +
          "</h2>" +
          '<p class="today-muted">' +
          esc(trade.openedAt || "") +
          " · setup " +
          esc(trade.setup || "non noté") +
          (trade.moduleId ? " · module " + esc(trade.moduleId) : "") +
          (trade.timeframe ? " · " + esc(trade.timeframe) : "") +
          "</p>" +
          questions +
          (shots ? '<div class="prep-shots">' + shots + "</div>" : '<p class="today-muted">Aucun screen sur ce trade.</p>') +
          "</article>"
        );
      })
      .join("");
  }

  function bootToday() {
    var dash = document.getElementById("dash-today");
    var today = document.getElementById("today-root");
    var cal = document.getElementById("cal-econ");
    var prep = document.getElementById("prep-root");
    if (dash || today) {
      api("/api/desk/today")
        .then(function (data) {
          if (dash) renderDash(data);
          if (today) renderToday(data);
        })
        .catch(function (err) {
          var msg = err && err.status === 403 ? "Réservé aux membres Premium." : "La journée n’a pas pu être chargée.";
          if (dash) dash.innerHTML = '<p class="today-muted">' + esc(msg) + "</p>";
          if (today) today.innerHTML = '<p class="today-muted">' + esc(msg) + "</p>";
        });
    }
    if (cal) {
      api("/api/desk/calendar")
        .then(renderCalendar)
        .catch(function () {
          cal.hidden = false;
          cal.innerHTML = '<p class="today-muted">Calendrier économique indisponible.</p>';
        });
    }
    if (prep) {
      var params = new URLSearchParams(location.search);
      var email = params.get("email") || "";
      api("/api/desk/coaching-prep" + (email ? "?email=" + encodeURIComponent(email) : ""))
        .then(renderPrep)
        .catch(function () {
          prep.innerHTML = '<p class="today-muted">La fiche coaching n’a pas pu être chargée.</p>';
        });
    }
  }

  global.forgeLiveJournalHref = liveJournalHref;
  global.bootForgeToday = bootToday;
})(window);
