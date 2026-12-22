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
      box.innerHTML = renderReportHtml(studentReportMarkdown((data.report && data.report.markdown) || "Donnée indisponible"));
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
