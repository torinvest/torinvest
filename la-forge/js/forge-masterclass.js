/**
 * TORINVEST Masterclass Macro — hub + viewer (layouts riches, schémas animés).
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

  /* ——— Schémas / croquis SVG (animés via CSS .mc-draw) ——— */
  var SKETCH_META = {
    supply: { label: "Offre ↔ Demande", caption: "Le prix (rendement) équilibre les deux côtés." },
    curve: { label: "Courbe des taux", caption: "Maturités courtes → longues : le langage du marché." },
    flows: { label: "Flux institutionnels", caption: "Qui achète, qui vend, qui contraint le prix." },
    balance: { label: "Contraintes de bilan", caption: "Capacité d’absorption ≠ appétit affiché." },
    liquidity: { label: "Liquidité & funding", caption: "Le carburant qui fait tenir (ou casser) le marché." },
    issuance: { label: "Émissions & absorption", caption: "Plus d’offre n’implique pas toujours des yields plus hauts." },
    cycle: { label: "Cycle macro", caption: "Croissance, inflation, politique — le décor des prix." },
    spread: { label: "Spreads & risque", caption: "Le prix du risque se lit dans les écarts." },
  };

  function sketchSvg(kind) {
    var k = kind || "supply";
    if (k === "curve") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<g class="mc-sketch-grid">' +
        '<path d="M40 20 V150 H290" fill="none"/>' +
        "</g>" +
        '<path class="mc-draw mc-draw-main" d="M55 120 C110 118, 150 95, 190 70 S270 35, 285 30" fill="none"/>' +
        '<path class="mc-draw mc-draw-alt" d="M55 125 C120 122, 165 110, 210 95 S270 80, 285 78" fill="none"/>' +
        '<text x="48" y="168" class="mc-sketch-label">2Y</text>' +
        '<text x="150" y="168" class="mc-sketch-label">10Y</text>' +
        '<text x="255" y="168" class="mc-sketch-label">30Y</text>' +
        '<text x="8" y="28" class="mc-sketch-label" transform="rotate(-90 8 28)">yield</text>' +
        "</svg>"
      );
    }
    if (k === "flows") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<rect class="mc-sketch-box" x="20" y="55" width="70" height="55" rx="3"/>' +
        '<rect class="mc-sketch-box" x="125" y="40" width="70" height="55" rx="3"/>' +
        '<rect class="mc-sketch-box" x="125" y="105" width="70" height="45" rx="3"/>' +
        '<rect class="mc-sketch-box" x="230" y="55" width="70" height="55" rx="3"/>' +
        '<path class="mc-draw mc-draw-main" d="M90 82 H125"/>' +
        '<path class="mc-draw mc-draw-alt" d="M195 67 H230"/>' +
        '<path class="mc-draw mc-draw-main" d="M195 127 H245 V110"/>' +
        '<text x="35" y="87" class="mc-sketch-label">Asset</text>' +
        '<text x="138" y="72" class="mc-sketch-label">Dealer</text>' +
        '<text x="140" y="132" class="mc-sketch-label">Bilan</text>' +
        '<text x="245" y="87" class="mc-sketch-label">Prix</text>' +
        "</svg>"
      );
    }
    if (k === "balance") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<rect class="mc-sketch-box" x="40" y="30" width="100" height="120" rx="3"/>' +
        '<rect class="mc-sketch-box" x="180" y="30" width="100" height="120" rx="3"/>' +
        '<line class="mc-draw mc-draw-main" x1="40" y1="90" x2="140" y2="90"/>' +
        '<line class="mc-draw mc-draw-alt" x1="180" y1="90" x2="280" y2="90"/>' +
        '<text x="58" y="60" class="mc-sketch-label">Actifs</text>' +
        '<text x="52" y="125" class="mc-sketch-label">Réserves</text>' +
        '<text x="195" y="60" class="mc-sketch-label">Passifs</text>' +
        '<text x="198" y="125" class="mc-sketch-label">Dépôts</text>' +
        "</svg>"
      );
    }
    if (k === "liquidity") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<ellipse class="mc-sketch-box" cx="160" cy="95" rx="95" ry="48"/>' +
        '<path class="mc-draw mc-draw-main" d="M40 95 C70 60, 110 55, 160 95 S250 130, 280 95"/>' +
        '<circle class="mc-draw-dot" cx="90" cy="78" r="4"/>' +
        '<circle class="mc-draw-dot" cx="160" cy="95" r="5"/>' +
        '<circle class="mc-draw-dot" cx="230" cy="110" r="4"/>' +
        '<text x="118" y="40" class="mc-sketch-label">bassin de liquidité</text>' +
        "</svg>"
      );
    }
    if (k === "issuance") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<path class="mc-draw mc-draw-alt" d="M50 130 H270" fill="none"/>' +
        '<rect class="mc-sketch-bar" x="70" y="70" width="28" height="60"/>' +
        '<rect class="mc-sketch-bar mc-sketch-bar--gold" x="120" y="45" width="28" height="85"/>' +
        '<rect class="mc-sketch-bar" x="170" y="85" width="28" height="45"/>' +
        '<rect class="mc-sketch-bar mc-sketch-bar--gold" x="220" y="55" width="28" height="75"/>' +
        '<path class="mc-draw mc-draw-main" d="M55 110 C100 100, 140 60, 180 75 S250 40, 275 50"/>' +
        '<text x="68" y="155" class="mc-sketch-label">offre</text>' +
        '<text x="210" y="155" class="mc-sketch-label">demande</text>' +
        "</svg>"
      );
    }
    if (k === "cycle") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<circle class="mc-sketch-box" cx="160" cy="90" r="58" fill="none"/>' +
        '<path class="mc-draw mc-draw-main" d="M160 32 A58 58 0 0 1 218 90" fill="none"/>' +
        '<path class="mc-draw mc-draw-alt" d="M218 90 A58 58 0 0 1 160 148" fill="none"/>' +
        '<text x="142" y="28" class="mc-sketch-label">exp.</text>' +
        '<text x="225" y="95" class="mc-sketch-label">peak</text>' +
        '<text x="138" y="168" class="mc-sketch-label">contr.</text>' +
        '<text x="55" y="95" class="mc-sketch-label">trough</text>' +
        "</svg>"
      );
    }
    if (k === "spread") {
      return (
        '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
        '<path class="mc-draw mc-draw-main" d="M40 120 C80 110, 120 100, 160 70 S240 40, 290 35"/>' +
        '<path class="mc-draw mc-draw-alt" d="M40 140 C90 135, 140 125, 180 105 S250 90, 290 88"/>' +
        '<path class="mc-sketch-fill" d="M40 120 C80 110, 120 100, 160 70 S240 40, 290 35 L290 88 C250 90, 220 95, 180 105 S90 135, 40 140 Z"/>' +
        '<text x="200" y="70" class="mc-sketch-label">spread</text>' +
        "</svg>"
      );
    }
    // supply / demand default
    return (
      '<svg class="mc-sketch-svg" viewBox="0 0 320 180" aria-hidden="true">' +
      '<g class="mc-sketch-grid">' +
      '<path d="M40 20 V150 H290" fill="none"/>' +
      "</g>" +
      '<path class="mc-draw mc-draw-main" d="M55 40 L270 135" fill="none"/>' +
      '<path class="mc-draw mc-draw-alt" d="M55 135 L270 40" fill="none"/>' +
      '<circle class="mc-draw-dot" cx="162" cy="88" r="6"/>' +
      '<text x="230" y="55" class="mc-sketch-label">offre</text>' +
      '<text x="230" y="145" class="mc-sketch-label">demande</text>' +
      '<text x="150" y="78" class="mc-sketch-label">P*</text>' +
      "</svg>"
    );
  }

  function renderSketch(kind, opts) {
    opts = opts || {};
    var meta = SKETCH_META[kind] || SKETCH_META.supply;
    return (
      '<aside class="mc-sketch' +
      (opts.compact ? " mc-sketch--compact" : "") +
      '" data-kind="' +
      esc(kind) +
      '">' +
      '<div class="mc-sketch-head"><span class="mc-sketch-tag">Schéma</span><strong>' +
      esc(meta.label) +
      "</strong></div>" +
      sketchSvg(kind) +
      '<p class="mc-sketch-caption">' +
      esc(meta.caption) +
      "</p></aside>"
    );
  }

  function pickSketchKind(title, chapterNum, idx) {
    var t = String(title || "").toLowerCase();
    if (/courbe|yield curve|maturité|duration|taux/.test(t)) return "curve";
    if (/offre|demande|équilibre|prix auquel|rendement est le prix/.test(t)) return "supply";
    if (/flux|institution|acheteur|dealer|allocation/.test(t)) return "flows";
    if (/bilan|balance|réserve|banque centrale|contrainte/.test(t)) return "balance";
    if (/liquidit|funding|repo|cash/.test(t)) return "liquidity";
    if (/émission|treasury|obligation|bond|absor/.test(t)) return "issuance";
    if (/cycle|macro|inflation|croissance|récession/.test(t)) return "cycle";
    if (/spread|risque|crédit|prime/.test(t)) return "spread";
    var pool = ["supply", "curve", "flows", "balance", "liquidity", "issuance", "cycle", "spread"];
    return pool[(Number(chapterNum) + idx) % pool.length];
  }

  function isCalloutText(text) {
    var t = String(text || "").trim();
    if (!t) return false;
    if (/^(Règle|À retenir|Important|Note|Attention|Synthèse|En bref|Principe|Conclusion)\b/i.test(t)) {
      return true;
    }
    if (t.length < 200 && /[«"]/.test(t) && /[»"]/.test(t)) return true;
    return false;
  }

  function renderTable(table) {
    if (!table || !table.headers) return "";
    var html = '<div class="mc-table-wrap"><table class="mc-table"><thead><tr>';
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

  function sectionStats(sec) {
    var paras = [];
    var tableIds = [];
    (sec.blocks || []).forEach(function (b) {
      if (b.type === "table" && b.tableId) tableIds.push(b.tableId);
      else if (b.type === "p" && b.text) paras.push(b.text);
    });
    var textLen = paras.reduce(function (s, t) {
      return s + t.length;
    }, 0);
    var shortParas = paras.filter(function (t) {
      return t.length < 170;
    }).length;
    return {
      paras: paras,
      tableIds: tableIds,
      textLen: textLen,
      isShort: textLen < 480 && tableIds.length === 0 && paras.length <= 3,
      tileable: tableIds.length === 0 && paras.length >= 3 && shortParas >= Math.ceil(paras.length * 0.6),
    };
  }

  function renderParagraph(text, asTile) {
    if (asTile) {
      return '<div class="mc-tile"><p>' + esc(text) + "</p></div>";
    }
    var cls = isCalloutText(text) ? ' class="mc-callout"' : "";
    return "<p" + cls + ">" + esc(text) + "</p>";
  }

  function renderSectionInner(sec, tablesById, stats) {
    var html = "";
    if (stats.tileable) {
      html += '<div class="mc-tile-grid">';
      (sec.blocks || []).forEach(function (b) {
        if (b.type === "p" && b.text) {
          if (isCalloutText(b.text)) {
            html += "</div>" + renderParagraph(b.text, false) + '<div class="mc-tile-grid">';
          } else {
            html += renderParagraph(b.text, true);
          }
        } else if (b.type === "table" && tablesById[b.tableId]) {
          html += "</div>" + renderTable(tablesById[b.tableId]) + '<div class="mc-tile-grid">';
        }
      });
      html += "</div>";
      return html;
    }

    var leadDone = false;
    (sec.blocks || []).forEach(function (b) {
      if (b.type === "table" && tablesById[b.tableId]) {
        html += renderTable(tablesById[b.tableId]);
      } else if (b.type === "p" && b.text) {
        if (!leadDone && b.text.length > 140 && !isCalloutText(b.text)) {
          html += '<p class="mc-lead">' + esc(b.text) + "</p>";
          leadDone = true;
        } else {
          html += renderParagraph(b.text, false);
        }
      }
    });
    return html;
  }

  function renderSectionCard(sec, idx, tablesById, extras) {
    extras = extras || {};
    var stats = sectionStats(sec);
    var n = String(idx + 1).padStart(2, "0");
    var html =
      '<section class="mc-section' +
      (extras.mod ? " " + extras.mod : "") +
      '" id="' +
      esc(sec.id) +
      '"><header class="mc-section-head"><span class="mc-section-index">' +
      n +
      '</span><h2>' +
      esc(sec.title) +
      "</h2></header>" +
      renderSectionInner(sec, tablesById, stats);
    if (extras.sketch) {
      html += renderSketch(extras.sketch, { compact: true });
    }
    html += "</section>";
    return html;
  }

  function renderMiniToc(sections) {
    if (!sections || sections.length < 4) return "";
    var html = '<nav class="mc-rail" aria-label="Sommaire du chapitre"><p class="mc-rail-title">Dans ce chapitre</p><ol>';
    sections.forEach(function (sec, i) {
      if (i > 18) return;
      html +=
        '<li><a href="#' +
        esc(sec.id) +
        '"><span>' +
        String(i + 1).padStart(2, "0") +
        "</span>" +
        esc(sec.title.length > 48 ? sec.title.slice(0, 46) + "…" : sec.title) +
        "</a></li>";
    });
    if (sections.length > 19) {
      html += "<li class=\"mc-rail-more\">+" + (sections.length - 19) + " blocs</li>";
    }
    html += "</ol></nav>";
    return html;
  }

  function renderChapterBody(chapter) {
    var tablesById = {};
    (chapter.tables || []).forEach(function (t) {
      tablesById[t.id] = t;
    });
    var sections = chapter.sections || [];
    var chapterNum = chapter.number || 1;
    var html = '<div class="mc-layout">' + renderMiniToc(sections) + '<div class="mc-stream">';

    // Bandeau schéma d’ouverture selon le chapitre
    var opener = pickSketchKind(chapter.title, chapterNum, 0);
    html +=
      '<div class="mc-opener">' +
      renderSketch(opener) +
      '<div class="mc-opener-copy"><p class="mc-opener-kicker">Lecture visuelle</p><p class="mc-opener-text">Ce chapitre se lit en panneaux : concepts côte à côte, schémas animés, tableaux en relief. Scrolle — les blocs s’allument.</p></div></div>';

    var i = 0;
    var sketchBudget = 0;
    while (i < sections.length) {
      var sec = sections[i];
      var st = sectionStats(sec);
      var next = sections[i + 1];
      var stNext = next ? sectionStats(next) : null;

      // Duo : deux blocs courts côte à côte
      if (st.isShort && stNext && stNext.isShort) {
        var kindA = pickSketchKind(sec.title, chapterNum, i);
        html +=
          '<div class="mc-row mc-row--duo">' +
          renderSectionCard(sec, i, tablesById, {}) +
          renderSectionCard(next, i + 1, tablesById, {}) +
          "</div>";
        // bande schéma entre les duos de temps en temps
        sketchBudget++;
        if (sketchBudget % 2 === 0) {
          html +=
            '<div class="mc-row mc-row--sketchband">' +
            renderSketch(kindA) +
            '<div class="mc-sketchband-note"><p class="mc-section-index">Fil conducteur</p><p>' +
            esc((SKETCH_META[kindA] || SKETCH_META.supply).caption) +
            "</p></div></div>";
        }
        i += 2;
        continue;
      }

      // Split : bloc court + schéma à droite
      if (st.isShort && (!stNext || !stNext.isShort)) {
        var kind = pickSketchKind(sec.title, chapterNum, i);
        html +=
          '<div class="mc-row mc-row--split">' +
          renderSectionCard(sec, i, tablesById, {}) +
          renderSketch(kind) +
          "</div>";
        i += 1;
        continue;
      }

      // Plein largeur (long / table) — parfois mosaïque interne + bandeau
      var extras = {};
      if (i % 5 === 2 && !st.tableIds.length) {
        extras.sketch = pickSketchKind(sec.title, chapterNum, i);
        extras.mod = "mc-section--with-sketch";
      }
      html +=
        '<div class="mc-row mc-row--full">' +
        renderSectionCard(sec, i, tablesById, extras) +
        "</div>";
      i += 1;
    }

    html += "</div></div>";
    return html;
  }

  function observeReveal(root) {
    var targets = (root || document).querySelectorAll(
      ".mc-section, .mc-sketch, .mc-row, .mc-opener, .mc-assess"
    );
    if (!window.IntersectionObserver) {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          entry.target.querySelectorAll(".mc-section, .mc-sketch").forEach(function (child) {
            child.classList.add("is-visible");
          });
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    targets.forEach(function (el) {
      io.observe(el);
    });
  }

  function bindAdmin(catalogAccess) {
    var panel = document.getElementById("mc-admin-panel");
    if (!panel || !catalogAccess || !catalogAccess.isAdmin) return;
    panel.hidden = false;
    api("/api/masterclass/admin/config")
      .then(function (data) {
        var cfg = data.config || {};
        var el = document.getElementById("mc-admin-summary");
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
        var grantForm = document.getElementById("mc-grant-form");
        if (grantForm) {
          grantForm.onsubmit = async function (e) {
            e.preventDefault();
            var email = String(new FormData(grantForm).get("email") || "").trim();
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
    var root = document.getElementById("mc-root");
    if (!root) return;
    root.innerHTML = '<p class="mc-loading">Chargement Masterclass…</p>';
    try {
      var cat = await api("/api/masterclass/catalog");
      var access = cat.access || {};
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

      var data = await api("/api/masterclass/index");
      var chapters = (data.index && data.index.chapters) || [];
      var progress = data.progress || {};
      var list = '<div class="mc-toc">';
      chapters.forEach(function (ch, i) {
        var p = progress[String(ch.number)] || {};
        var badge = p.validated
          ? '<span class="mc-badge mc-badge-ok">Examen validé</span>'
          : p.quiz && p.quiz.passed
            ? '<span class="mc-badge">Quiz OK</span>'
            : p.completed
              ? '<span class="mc-badge">Lu</span>'
              : "";
        var delay = Math.min(0.08 + i * 0.035, 0.55).toFixed(2);
        var thumb = pickSketchKind(ch.title, ch.number, i);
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
          '</span><span class="mc-toc-thumb" aria-hidden="true">' +
          sketchSvg(thumb) +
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
        (typeof getMasterclassStatsLine === "function"
          ? getMasterclassStatsLine()
          : chapters.length +
            " chapitres" +
            (data.index && data.index.totalHours
              ? " · ~" + data.index.totalHours + " h"
              : "")) +
        " · panneaux côte à côte · schémas animés · quiz + examen</p>" +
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
    var passPct = Math.round((Number(block.passScore) || 0) * 100);
    var html =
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
        var id = esc(kind) + "-" + esc(q.id) + "-" + ci;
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
        var kind = form.getAttribute("data-kind");
        var chapter = Number(form.getAttribute("data-chapter"));
        var fd = new FormData(form);
        var answers = {};
        fd.forEach(function (val, key) {
          answers[key] = Number(val);
        });
        var submitBtn = form.querySelector(".mc-assess-submit");
        var resultEl = form.querySelector(".mc-assess-result");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Correction…";
        }
        try {
          var data = await api(
            "/api/masterclass/chapters/" + chapter + "/assessment",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ kind: kind, answers: answers }),
            }
          );
          (data.results || []).forEach(function (r) {
            var fs = form.querySelector('.mc-q[data-qid="' + r.id + '"]');
            if (!fs) return;
            fs.classList.toggle("is-correct", !!r.correct);
            fs.classList.toggle("is-wrong", !r.correct);
            var fb = fs.querySelector(".mc-q-feedback");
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
    var root = document.getElementById("mc-chapter-root");
    if (!root) return;
    var params = new URLSearchParams(window.location.search);
    var n = Number(params.get("n") || params.get("chapter") || "0");
    if (!n) {
      root.innerHTML = '<p class="mc-loading">Numéro de chapitre manquant.</p>';
      return;
    }
    root.innerHTML = '<p class="mc-loading">Chargement chapitre ' + n + "…</p>";
    try {
      var data = await api("/api/masterclass/chapters/" + n);
      var ch = data.chapter;
      document.title = ch.title + " — Masterclass — La Forge";
      var prev = n > 1 ? n - 1 : null;
      var next = n + 1;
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

      var btn = document.getElementById("mc-mark-done");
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
