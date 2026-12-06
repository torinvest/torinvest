/**
 * TORINVEST Masterclass Macro — hub + viewer (admin / grant only).
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function api(path, options) {
    const res = await fetch(path, {
      credentials: "same-origin",
      headers: { Accept: "application/json", ...(options && options.headers) },
      ...options,
    });
    const data = await res.json().catch(function () {
      return {};
    });
    if (!res.ok) {
      const err = new Error(data.message || data.error || "HTTP " + res.status);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function renderTable(table) {
    if (!table || !table.headers) return "";
    let html = '<div class="mc-table-wrap"><table class="mc-table"><thead><tr>';
    table.headers.forEach(function (h) {
      html += "<th>" + esc(h) + "</th>";
    });
    html += "</tr></thead><tbody>";
    (table.rows || []).forEach(function (row) {
      html += "<tr>";
      row.forEach(function (c) {
        html += "<td>" + esc(c) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table></div>";
    return html;
  }

  function isCalloutText(text) {
    const t = String(text || "").trim();
    if (!t) return false;
    if (/^(Règle|À retenir|Important|Note|Attention|Synthèse|En bref|Principe)\b/i.test(t)) {
      return true;
    }
    if (t.length < 180 && /[«"]/.test(t) && /[»"]/.test(t)) return true;
    return false;
  }

  function renderParagraph(text) {
    const cls = isCalloutText(text) ? ' class="mc-callout"' : "";
    return "<p" + cls + ">" + esc(text) + "</p>";
  }

  function renderChapterBody(chapter) {
    const tablesById = {};
    (chapter.tables || []).forEach(function (t) {
      tablesById[t.id] = t;
    });
    let html = "";
    (chapter.sections || []).forEach(function (sec, idx) {
      const n = String(idx + 1).padStart(2, "0");
      html +=
        '<section class="mc-section" id="' +
        esc(sec.id) +
        '" style="transition-delay:' +
        Math.min(idx * 0.05, 0.35).toFixed(2) +
        's"><p class="mc-section-index">Bloc ' +
        n +
        '</p><h2>' +
        esc(sec.title) +
        "</h2>";
      (sec.blocks || []).forEach(function (b) {
        if (b.type === "table" && tablesById[b.tableId]) {
          html += renderTable(tablesById[b.tableId]);
        } else if (b.type === "p" && b.text) {
          html += renderParagraph(b.text);
        }
      });
      html += "</section>";
    });
    return html;
  }

  function observeReveal(root) {
    if (!root || !window.IntersectionObserver) {
      (root || document).querySelectorAll(".mc-section").forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    root.querySelectorAll(".mc-section").forEach(function (el) {
      io.observe(el);
    });
  }

  function bindAdmin(catalogAccess) {
    const panel = document.getElementById("mc-admin-panel");
    if (!panel || !catalogAccess || !catalogAccess.isAdmin) return;
    panel.hidden = false;
    api("/api/masterclass/admin/config")
      .then(function (data) {
        const cfg = data.config || {};
        const el = document.getElementById("mc-admin-summary");
        if (el) {
          el.innerHTML =
            "<p><strong>Statut</strong> : " +
            esc(cfg.publication_status) +
            " · <strong>Visibilité</strong> : " +
            esc(cfg.visibility) +
            " · <strong>Ventes</strong> : " +
            (cfg.sales_enabled ? "ON" : "OFF") +
            "</p><p>Chapitres sur disque : " +
            esc(String((data.chapterNumbers || []).length)) +
            " · Grants : " +
            esc(String((data.grants || []).length)) +
            "</p><p class=\"mc-muted\">Prix / paiement : non actifs tant que sales_enabled=false.</p>";
        }
        const grantForm = document.getElementById("mc-grant-form");
        if (grantForm) {
          grantForm.onsubmit = async function (e) {
            e.preventDefault();
            const email = String(new FormData(grantForm).get("email") || "").trim();
            if (!email) return;
            try {
              await api("/api/masterclass/admin/grants", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email, source: "admin_ui" }),
              });
              alert("Accès accordé à " + email);
              grantForm.reset();
            } catch (err) {
              alert(err.message || String(err));
            }
          };
        }
      })
      .catch(function (err) {
        panel.innerHTML =
          '<p class="mc-muted">Admin indisponible : ' + esc(err.message) + "</p>";
      });
  }

  async function initMasterclassHub() {
    const root = document.getElementById("mc-root");
    if (!root) return;
    root.innerHTML = '<p class="mc-loading">Chargement Masterclass…</p>';
    try {
      const cat = await api("/api/masterclass/catalog");
      const access = cat.access || {};
      if (!access.canRead) {
        root.innerHTML =
          '<div class="mc-locked"><h2>Accès restreint</h2><p>Cette Masterclass est en préparation (admin uniquement). ' +
          "Raison : <code>" +
          esc(access.reason || "forbidden") +
          "</code></p>" +
          (access.isAdmin
            ? "<p>Compte admin détecté mais contenu inaccessible — vérifie l’import des chapitres sur le VPS.</p>"
            : "<p>Les élèves n’y ont pas accès pour le moment.</p>") +
          "</div>";
        if (access.isAdmin) bindAdmin(access);
        return;
      }

      const data = await api("/api/masterclass/index");
      const chapters = (data.index && data.index.chapters) || [];
      const progress = data.progress || {};
      let list = '<div class="mc-toc">';
      chapters.forEach(function (ch, i) {
        const p = progress[String(ch.number)] || {};
        const badge = p.validated
          ? '<span class="mc-badge mc-badge-ok">Examen validé</span>'
          : p.quiz && p.quiz.passed
            ? '<span class="mc-badge">Quiz OK</span>'
            : p.completed
              ? '<span class="mc-badge">Lu</span>'
              : "";
        const delay = Math.min(0.08 + i * 0.04, 0.55).toFixed(2);
        list +=
          '<a class="mc-toc-item' +
          (p.validated ? " validated" : p.completed ? " done" : "") +
          '" href="/masterclass-chapter.html?n=' +
          esc(String(ch.number)) +
          '" style="animation-delay:' +
          delay +
          's"><span class="num">' +
          esc(String(ch.number).padStart(2, "0")) +
          '</span><span class="title">' +
          esc(ch.title) +
          '</span><span class="mc-toc-badges">' +
          badge +
          "</span></a>";
      });
      list += "</div>";

      root.innerHTML =
        '<div class="mc-hero"><span class="mc-hero-tag">La Forge · optionnel</span>' +
        "<h1>" +
        esc((cat.catalog && cat.catalog.title) || "Masterclass") +
        "</h1>" +
        '<p class="mc-sub">' +
        chapters.length +
        " chapitres · quiz + examen par chapitre · accès " +
        esc((data.access && data.access.role) || "autorisé") +
        "</p>" +
        '<p class="mc-philosophy">« Le fondamental explique pourquoi ; la technique décide quand. »</p></div>' +
        list;

      bindAdmin(access);
    } catch (err) {
      var msg =
        err.status === 403
          ? "Accès refusé — Masterclass réservée à l’admin / accès payant."
          : err.status === 404
            ? "API Masterclass non montée sur le serveur (routes absentes). Relancer HOTFIX-MASTERCLASS-404.sh sur le VPS, puis Ctrl+Shift+R."
            : err.message || String(err);
      root.innerHTML = '<p class="mc-loading">' + esc(msg) + "</p>";
    }
  }

  function renderAssessment(block, kind, chapterNum) {
    if (!block || !block.questions || !block.questions.length) {
      return (
        '<section class="mc-assess mc-assess-' +
        esc(kind) +
        '"><h2>' +
        (kind === "exam" ? "Examen de validation" : "Quiz") +
        '</h2><p class="mc-muted">Pas encore configuré pour ce chapitre.</p></section>'
      );
    }
    const passPct = Math.round((Number(block.passScore) || 0) * 100);
    let html =
      '<section class="mc-assess mc-assess-' +
      esc(kind) +
      '" id="mc-' +
      esc(kind) +
      '"><h2>' +
      esc(block.title || (kind === "exam" ? "Examen de validation" : "Quiz d’entraînement")) +
      '</h2><p class="mc-assess-meta">' +
      esc(String(block.questions.length)) +
      " questions · seuil " +
      esc(String(passPct)) +
      " %" +
      (kind === "exam"
        ? " · valide les acquis du chapitre"
        : " · entraînement (réessayable)") +
      '</p><form class="mc-assess-form" data-kind="' +
      esc(kind) +
      '" data-chapter="' +
      esc(String(chapterNum)) +
      '">';

    block.questions.forEach(function (q, qi) {
      html +=
        '<fieldset class="mc-q" data-qid="' +
        esc(q.id) +
        '"><legend>Q' +
        (qi + 1) +
        " — " +
        esc(q.prompt) +
        "</legend>";
      (q.choices || []).forEach(function (c, ci) {
        const id = esc(kind) + "-" + esc(q.id) + "-" + ci;
        html +=
          '<label class="mc-choice" for="' +
          id +
          '"><input type="radio" name="' +
          esc(q.id) +
          '" id="' +
          id +
          '" value="' +
          ci +
          '" required /> <span>' +
          esc(c) +
          "</span></label>";
      });
      html += '<div class="mc-q-feedback" hidden></div></fieldset>';
    });

    html +=
      '<button type="submit" class="btn btn-primary mc-assess-submit">' +
      (kind === "exam" ? "Valider l’examen" : "Corriger le quiz") +
      '</button><div class="mc-assess-result" hidden></div></form></section>';
    return html;
  }

  function bindAssessmentForms(root) {
    root.querySelectorAll("form.mc-assess-form").forEach(function (form) {
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const kind = form.getAttribute("data-kind");
        const chapter = Number(form.getAttribute("data-chapter"));
        const fd = new FormData(form);
        const answers = {};
        fd.forEach(function (val, key) {
          answers[key] = Number(val);
        });
        const submitBtn = form.querySelector(".mc-assess-submit");
        const resultEl = form.querySelector(".mc-assess-result");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Correction…";
        }
        try {
          const data = await api(
            "/api/masterclass/chapters/" + chapter + "/assessment",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ kind: kind, answers: answers }),
            }
          );
          (data.results || []).forEach(function (r) {
            const fs = form.querySelector('.mc-q[data-qid="' + r.id + '"]');
            if (!fs) return;
            fs.classList.toggle("is-correct", !!r.correct);
            fs.classList.toggle("is-wrong", !r.correct);
            const fb = fs.querySelector(".mc-q-feedback");
            if (fb) {
              fb.hidden = false;
              fb.textContent =
                (r.correct ? "Correct. " : "Incorrect. ") + (r.explain || "");
            }
          });
          if (resultEl) {
            resultEl.hidden = false;
            resultEl.className =
              "mc-assess-result " + (data.passed ? "pass" : "fail");
            resultEl.innerHTML =
              "<strong>" +
              esc(String(data.score)) +
              " / " +
              esc(String(data.total)) +
              "</strong> (" +
              esc(String(Math.round((data.percent || 0) * 100))) +
              " %) — " +
              (data.passed
                ? kind === "exam"
                  ? "Acquis validés ✓"
                  : "Quiz réussi"
                : "Seuil non atteint — révise le chapitre et réessaie.");
          }
          if (submitBtn) {
            submitBtn.textContent = data.passed
              ? kind === "exam"
                ? "Examen validé ✓"
                : "Quiz réussi ✓"
              : "Réessayer";
            submitBtn.disabled = !!data.passed && kind === "exam";
          }
        } catch (err) {
          if (resultEl) {
            resultEl.hidden = false;
            resultEl.className = "mc-assess-result fail";
            resultEl.textContent = err.message || String(err);
          }
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent =
              kind === "exam" ? "Valider l’examen" : "Corriger le quiz";
          }
        }
      });
    });
  }

  async function initMasterclassChapter() {
    const root = document.getElementById("mc-chapter-root");
    if (!root) return;
    const params = new URLSearchParams(window.location.search);
    const n = Number(params.get("n") || params.get("chapter") || "0");
    if (!n) {
      root.innerHTML = '<p class="mc-loading">Numéro de chapitre manquant.</p>';
      return;
    }
    root.innerHTML = '<p class="mc-loading">Chargement chapitre ' + n + "…</p>";
    try {
      const data = await api("/api/masterclass/chapters/" + n);
      const ch = data.chapter;
      document.title = ch.title + " — Masterclass — La Forge";
      const prev = n > 1 ? n - 1 : null;
      const next = n + 1;
      root.innerHTML =
        '<nav class="mc-chapter-nav"><a href="/masterclass.html">← Sommaire</a>' +
        (prev
          ? '<a href="/masterclass-chapter.html?n=' + prev + '">Chapitre ' + prev + "</a>"
          : "") +
        '<a href="/masterclass-chapter.html?n=' +
        next +
        '">Chapitre ' +
        next +
        " →</a>" +
        '<a href="#mc-quiz">Quiz</a><a href="#mc-exam">Examen</a></nav>' +
        '<article class="mc-article"><header class="mc-article-head" data-num="' +
        esc(String(ch.number).padStart(2, "0")) +
        '"><p class="mc-kicker">Chapitre ' +
        esc(String(ch.number)) +
        "</p><h1>" +
        esc(ch.title) +
        "</h1></header>" +
        renderChapterBody(ch) +
        "</article>" +
        renderAssessment(ch.quiz, "quiz", n) +
        renderAssessment(ch.exam, "exam", n) +
        '<div class="mc-chapter-actions"><button type="button" class="btn btn-secondary" id="mc-mark-done">Marquer comme lu</button></div>';

      observeReveal(root);
      bindAssessmentForms(root);

      const btn = document.getElementById("mc-mark-done");
      if (btn) {
        btn.addEventListener("click", async function () {
          try {
            await api("/api/masterclass/progress", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chapter: n, completed: true }),
            });
            btn.textContent = "Enregistré ✓";
            btn.disabled = true;
          } catch (e) {
            alert(e.message || String(e));
          }
        });
      }
    } catch (err) {
      root.innerHTML =
        '<p class="mc-loading">' +
        esc(err.message || String(err)) +
        ' · <a href="/masterclass.html">Retour</a></p>';
    }
  }

  window.initMasterclassHub = initMasterclassHub;
  window.initMasterclassChapter = initMasterclassChapter;
})();
