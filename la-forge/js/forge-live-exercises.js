/**
 * Exercices lives — consignes coach + dépôt screens/PDF (élève + admin).
 */
(function () {
  "use strict";

  var root;
  var me = null;
  var isAdmin = false;
  var limits = { maxFiles: 80, maxBytes: 8 * 1024 * 1024 };
  var view = { mode: "list", id: null, adminSubSlug: null };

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
      headers: opts.body
        ? { "Content-Type": "application/json", Accept: "application/json" }
        : { Accept: "application/json" },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    }).then(function (res) {
      var ctype = String(res.headers.get("content-type") || "");
      return res.text().then(function (raw) {
        var data = {};
        if (raw) {
          try {
            data = JSON.parse(raw);
          } catch (_) {
            data = {};
          }
        }
        if (!res.ok) {
          var msg = data.error || data.message;
          if (!msg && res.status === 404 && ctype.indexOf("json") === -1) {
            msg =
              "API Exercices lives absente (404). Relance le hotfix VPS puis Ctrl+Shift+R.";
          }
          if (!msg) msg = "Erreur " + res.status;
          var err = new Error(msg);
          err.status = res.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  function fileToDataUrl(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error("Fichier manquant"));
      if (file.size > limits.maxBytes) {
        return reject(new Error("Fichier trop lourd (max 8 Mo)"));
      }
      var ok =
        /^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.type === "application/pdf";
      if (!ok) return reject(new Error("Types acceptés : jpeg, png, webp, gif, pdf"));
      var reader = new FileReader();
      reader.onload = function () {
        resolve(String(reader.result || ""));
      };
      reader.onerror = function () {
        reject(new Error("Lecture fichier échouée"));
      };
      reader.readAsDataURL(file);
    });
  }

  function mediaUrl(exerciseId, emailSlug, fileName) {
    return (
      "/api/live-exercises/" +
      encodeURIComponent(exerciseId) +
      "/media/" +
      encodeURIComponent(emailSlug) +
      "/" +
      encodeURIComponent(fileName)
    );
  }

  function setMsg(el, text, ok) {
    if (!el) return;
    el.textContent = text || "";
    el.style.color = ok ? "var(--aqua, #7dd3c0)" : "var(--danger, #ff6b6b)";
  }

  function renderList(data) {
    isAdmin = !!data.isAdmin;
    if (data.limits) limits = data.limits;
    var items = data.items || [];
    var html = "";

    if (isAdmin) {
      html +=
        '<section class="lex-admin-create card">' +
        "<h2>Publier un exercice live</h2>" +
        "<p class=\"lex-muted\">Écris la consigne à la main. Les élèves verront l’exercice et pourront déposer jusqu’à " +
        esc(String(limits.maxFiles)) +
        " fichiers (screens / PDF).</p>" +
        '<label class="lex-label">Titre</label>' +
        '<input id="lex-title" class="lex-input" maxlength="200" placeholder="Ex. Live jeudi — marque FVG + BOS" />' +
        '<label class="lex-label">Réf. live (optionnel)</label>' +
        '<input id="lex-live" class="lex-input" maxlength="120" placeholder="Ex. Live collectif 18/12" />' +
        '<label class="lex-label">Module lié (optionnel)</label>' +
        '<input id="lex-module" class="lex-input" maxlength="60" placeholder="ex. f04" />' +
        '<label class="lex-label">Consignes (ce qu’il faut faire / rendre)</label>' +
        '<textarea id="lex-body" class="lex-textarea" rows="8" maxlength="20000" placeholder="Décris l’exercice, le timeframe, ce que tu attends comme analyse, et les screens à déposer…"></textarea>' +
        '<div class="lex-row">' +
        '<label><input type="checkbox" id="lex-draft" /> Brouillon (non visible élèves)</label>' +
        '<button type="button" class="btn btn-primary" id="lex-publish">Publier</button>' +
        "</div>" +
        '<p class="lex-msg" id="lex-create-msg"></p>' +
        "</section>";
    }

    html += '<section class="lex-list">';
    html += "<h2>Exercices" + (isAdmin ? " (admin)" : "") + "</h2>";
    if (!items.length) {
      html +=
        '<p class="lex-empty card">Aucun exercice live pour le moment. ' +
        (isAdmin ? "Publie le premier ci-dessus." : "Reviens après le prochain live.") +
        "</p>";
    } else {
      html += '<div class="lex-cards">';
      items.forEach(function (ex) {
        html +=
          '<article class="lex-card card">' +
          '<div class="lex-card-meta">' +
          (ex.liveLabel ? esc(ex.liveLabel) + " · " : "") +
          (ex.status === "draft" ? '<span class="lex-badge">Brouillon</span> · ' : "") +
          esc((ex.updatedAt || ex.createdAt || "").slice(0, 10)) +
          "</div>" +
          "<h3>" +
          esc(ex.title) +
          "</h3>" +
          '<p class="lex-preview">' +
          esc((ex.body || "").slice(0, 220)) +
          ((ex.body || "").length > 220 ? "…" : "") +
          "</p>" +
          '<p class="lex-stats">' +
          (ex.mineFileCount != null
            ? "Ton rendu : " + ex.mineFileCount + " fichier(s)"
            : "") +
          (isAdmin && ex.submissionCount != null
            ? (ex.mineFileCount != null ? " · " : "") +
              ex.submissionCount +
              " rendu(s) élève"
            : "") +
          "</p>" +
          '<div class="lex-row">' +
          '<button type="button" class="btn btn-primary" data-lex-open="' +
          esc(ex.id) +
          '">Ouvrir</button>' +
          '<a class="btn btn-secondary" href="' +
          esc(
            (typeof forgeLiveJournalHref === "function"
              ? forgeLiveJournalHref({
                  moduleId: ex.moduleId || "",
                  title: ex.liveLabel || ex.title || "Live",
                  date: String(ex.updatedAt || ex.createdAt || "").slice(0, 10),
                })
              : "/journal.html?from=live")
          ) +
          '">Journaliser ce live</a>' +
          (isAdmin
            ? '<button type="button" class="btn btn-secondary" data-lex-subs="' +
              esc(ex.id) +
              '">Rendus</button>'
            : "") +
          "</div>" +
          "</article>";
      });
      html += "</div>";
    }
    html += "</section>";
    root.innerHTML = html;
    wireList();
  }

  function wireList() {
    var pub = document.getElementById("lex-publish");
    if (pub) {
      pub.addEventListener("click", function () {
        var msg = document.getElementById("lex-create-msg");
        var title = (document.getElementById("lex-title") || {}).value || "";
        var body = (document.getElementById("lex-body") || {}).value || "";
        var liveLabel = (document.getElementById("lex-live") || {}).value || "";
        var moduleId = (document.getElementById("lex-module") || {}).value || "";
        var draft = !!(document.getElementById("lex-draft") || {}).checked;
        setMsg(msg, "Publication…", true);
        api("/api/live-exercises", {
          method: "POST",
          body: {
            title: title,
            body: body,
            liveLabel: liveLabel,
            moduleId: moduleId,
            status: draft ? "draft" : "published",
          },
        })
          .then(function () {
            setMsg(msg, "Exercice enregistré.", true);
            return loadList();
          })
          .catch(function (e) {
            setMsg(msg, e.message || String(e), false);
          });
      });
    }
    root.querySelectorAll("[data-lex-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openDetail(btn.getAttribute("data-lex-open"));
      });
    });
    root.querySelectorAll("[data-lex-subs]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openSubmissions(btn.getAttribute("data-lex-subs"));
      });
    });
  }

  function renderDetail(data) {
    var ex = data.exercise;
    var sub = data.submission || { notes: "", files: [] };
    var slug =
      sub.emailSlug ||
      (me && me.email
        ? String(me.email)
            .toLowerCase()
            .replace(/[^a-z0-9@._+-]/g, "_")
        : "");
    var html =
      '<p><button type="button" class="btn btn-secondary" id="lex-back">← Liste</button></p>' +
      '<article class="lex-detail card">' +
      '<div class="lex-card-meta">' +
      (ex.liveLabel ? esc(ex.liveLabel) + " · " : "") +
      (ex.status === "draft" ? "Brouillon · " : "") +
      esc((ex.updatedAt || "").slice(0, 16).replace("T", " ")) +
      "</div>" +
      "<h2>" +
      esc(ex.title) +
      "</h2>" +
      '<div class="lex-body">' +
      esc(ex.body).replace(/\n/g, "<br />") +
      "</div>" +
      "</article>";

    if (isAdmin) {
      html +=
        '<section class="lex-admin-edit card">' +
        "<h3>Modifier (admin)</h3>" +
        '<label class="lex-label">Titre</label>' +
        '<input id="lex-edit-title" class="lex-input" value="' +
        esc(ex.title) +
        '" />' +
        '<label class="lex-label">Réf. live</label>' +
        '<input id="lex-edit-live" class="lex-input" value="' +
        esc(ex.liveLabel || "") +
        '" />' +
        '<label class="lex-label">Consignes</label>' +
        '<textarea id="lex-edit-body" class="lex-textarea" rows="6">' +
        esc(ex.body) +
        "</textarea>" +
        '<div class="lex-row">' +
        '<label><input type="checkbox" id="lex-edit-draft" ' +
        (ex.status === "draft" ? "checked" : "") +
        " /> Brouillon</label>" +
        '<button type="button" class="btn btn-primary" id="lex-save">Enregistrer</button>' +
        '<button type="button" class="btn btn-secondary" id="lex-delete">Supprimer</button>' +
        '<button type="button" class="btn btn-secondary" id="lex-view-subs">Voir les rendus</button>' +
        "</div>" +
        '<p class="lex-msg" id="lex-edit-msg"></p>' +
        "</section>";
    }

    html +=
      '<section class="lex-submit card">' +
      "<h3>Ton rendu</h3>" +
      "<p class=\"lex-muted\">Explique ton analyse puis dépose tes screens / PDF (max " +
      esc(String(limits.maxFiles)) +
      " fichiers, 8&nbsp;Mo chacun).</p>" +
      '<label class="lex-label">Notes / analyse</label>' +
      '<textarea id="lex-notes" class="lex-textarea" rows="7" maxlength="20000">' +
      esc(sub.notes || "") +
      "</textarea>" +
      '<div class="lex-row">' +
      '<button type="button" class="btn btn-primary" id="lex-save-notes">Enregistrer les notes</button>' +
      '<label class="btn btn-secondary lex-upload-btn">Ajouter des fichiers' +
      '<input type="file" id="lex-files" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" multiple hidden />' +
      "</label>" +
      "</div>" +
      '<p class="lex-msg" id="lex-sub-msg"></p>' +
      '<p class="lex-stats" id="lex-file-count">' +
      (sub.files || []).length +
      " / " +
      limits.maxFiles +
      " fichiers</p>" +
      '<div class="lex-gallery" id="lex-gallery">';

    (sub.files || []).forEach(function (f) {
      var url = mediaUrl(ex.id, slug, f.file);
      var isPdf = f.mime === "application/pdf" || /\.pdf$/i.test(f.file || "");
      html +=
        '<figure class="lex-shot">' +
        (isPdf
          ? '<a class="lex-pdf" href="' +
            esc(url) +
            '" target="_blank" rel="noopener">PDF — ' +
            esc(f.originalName || f.file) +
            "</a>"
          : '<a href="' +
            esc(url) +
            '" target="_blank" rel="noopener"><img src="' +
            esc(url) +
            '" alt="' +
            esc(f.caption || f.originalName || "screen") +
            '" loading="lazy" /></a>') +
        (f.caption ? "<figcaption>" + esc(f.caption) + "</figcaption>" : "") +
        '<button type="button" class="btn btn-secondary btn-sm" data-lex-del-file="' +
        esc(f.id) +
        '">Retirer</button>' +
        "</figure>";
    });

    html += "</div></section>";
    root.innerHTML = html;
    wireDetail(ex.id);
  }

  function wireDetail(id) {
    var back = document.getElementById("lex-back");
    if (back) back.addEventListener("click", loadList);

    var saveNotes = document.getElementById("lex-save-notes");
    if (saveNotes) {
      saveNotes.addEventListener("click", function () {
        var msg = document.getElementById("lex-sub-msg");
        var notes = (document.getElementById("lex-notes") || {}).value || "";
        setMsg(msg, "Enregistrement…", true);
        api("/api/live-exercises/" + encodeURIComponent(id) + "/mine", {
          method: "PUT",
          body: { notes: notes },
        })
          .then(function () {
            setMsg(msg, "Notes enregistrées.", true);
          })
          .catch(function (e) {
            setMsg(msg, e.message || String(e), false);
          });
      });
    }

    var input = document.getElementById("lex-files");
    if (input) {
      input.addEventListener("change", function () {
        var files = Array.prototype.slice.call(input.files || []);
        input.value = "";
        if (!files.length) return;
        var msg = document.getElementById("lex-sub-msg");
        var chain = Promise.resolve();
        files.forEach(function (file) {
          chain = chain.then(function () {
            setMsg(msg, "Upload " + file.name + "…", true);
            return fileToDataUrl(file).then(function (dataUrl) {
              return api("/api/live-exercises/" + encodeURIComponent(id) + "/mine/files", {
                method: "POST",
                body: {
                  dataUrl: dataUrl,
                  originalName: file.name,
                  caption: "",
                },
              });
            });
          });
        });
        chain
          .then(function () {
            setMsg(msg, "Fichiers déposés.", true);
            return openDetail(id);
          })
          .catch(function (e) {
            setMsg(msg, e.message || String(e), false);
          });
      });
    }

    root.querySelectorAll("[data-lex-del-file]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var fid = btn.getAttribute("data-lex-del-file");
        var msg = document.getElementById("lex-sub-msg");
        api(
          "/api/live-exercises/" +
            encodeURIComponent(id) +
            "/mine/files/" +
            encodeURIComponent(fid),
          { method: "DELETE" }
        )
          .then(function () {
            return openDetail(id);
          })
          .catch(function (e) {
            setMsg(msg, e.message || String(e), false);
          });
      });
    });

    var save = document.getElementById("lex-save");
    if (save) {
      save.addEventListener("click", function () {
        var msg = document.getElementById("lex-edit-msg");
        setMsg(msg, "Enregistrement…", true);
        api("/api/live-exercises/" + encodeURIComponent(id), {
          method: "PUT",
          body: {
            title: (document.getElementById("lex-edit-title") || {}).value || "",
            body: (document.getElementById("lex-edit-body") || {}).value || "",
            liveLabel: (document.getElementById("lex-edit-live") || {}).value || "",
            status: (document.getElementById("lex-edit-draft") || {}).checked
              ? "draft"
              : "published",
          },
        })
          .then(function () {
            setMsg(msg, "Modifié.", true);
            return openDetail(id);
          })
          .catch(function (e) {
            setMsg(msg, e.message || String(e), false);
          });
      });
    }

    var del = document.getElementById("lex-delete");
    if (del) {
      del.addEventListener("click", function () {
        if (!confirm("Supprimer cet exercice (les rendus restent sur le disque) ?")) return;
        api("/api/live-exercises/" + encodeURIComponent(id), { method: "DELETE" })
          .then(loadList)
          .catch(function (e) {
            alert(e.message || String(e));
          });
      });
    }

    var vs = document.getElementById("lex-view-subs");
    if (vs) vs.addEventListener("click", function () {
      openSubmissions(id);
    });
  }

  function openDetail(id) {
    view = { mode: "detail", id: id, adminSubSlug: null };
    root.innerHTML = '<p class="lex-muted">Chargement…</p>';
    return api("/api/live-exercises/" + encodeURIComponent(id))
      .then(function (data) {
        isAdmin = !!data.isAdmin;
        if (data.limits) limits = data.limits;
        renderDetail(data);
      })
      .catch(function (e) {
        root.innerHTML =
          '<p class="lex-empty card">Erreur : ' +
          esc(e.message || String(e)) +
          ' · <button type="button" class="btn btn-secondary" id="lex-back">Retour</button></p>';
        var b = document.getElementById("lex-back");
        if (b) b.addEventListener("click", loadList);
      });
  }

  function openSubmissions(id) {
    view = { mode: "subs", id: id, adminSubSlug: null };
    root.innerHTML = '<p class="lex-muted">Chargement des rendus…</p>';
    api("/api/live-exercises/" + encodeURIComponent(id) + "/submissions")
      .then(function (data) {
        var items = data.items || [];
        var html =
          '<p><button type="button" class="btn btn-secondary" id="lex-back">← Liste</button> ' +
          '<button type="button" class="btn btn-secondary" id="lex-back-detail">Exercice</button></p>' +
          '<h2>Rendus — ' +
          esc((data.exercise && data.exercise.title) || id) +
          "</h2>";
        if (!items.length) {
          html += '<p class="lex-empty card">Aucun rendu pour l’instant.</p>';
        } else {
          html += '<div class="lex-cards">';
          items.forEach(function (it) {
            html +=
              '<article class="lex-card card">' +
              '<div class="lex-card-meta">' +
              esc(it.email) +
              " · " +
              esc((it.updatedAt || "").slice(0, 16).replace("T", " ")) +
              "</div>" +
              '<p class="lex-preview">' +
              esc(it.notesPreview || "(sans notes)") +
              "</p>" +
              '<p class="lex-stats">' +
              it.fileCount +
              " fichier(s)</p>" +
              '<button type="button" class="btn btn-primary" data-lex-sub="' +
              esc(it.emailSlug) +
              '">Ouvrir le rendu</button>' +
              "</article>";
          });
          html += "</div>";
        }
        root.innerHTML = html;
        document.getElementById("lex-back").addEventListener("click", loadList);
        document.getElementById("lex-back-detail").addEventListener("click", function () {
          openDetail(id);
        });
        root.querySelectorAll("[data-lex-sub]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            openOneSubmission(id, btn.getAttribute("data-lex-sub"));
          });
        });
      })
      .catch(function (e) {
        root.innerHTML =
          '<p class="lex-empty card">' +
          esc(e.message || String(e)) +
          ' · <button type="button" class="btn btn-secondary" id="lex-back">Retour</button></p>';
        document.getElementById("lex-back").addEventListener("click", loadList);
      });
  }

  function openOneSubmission(id, slug) {
    root.innerHTML = '<p class="lex-muted">Chargement…</p>';
    api(
      "/api/live-exercises/" +
        encodeURIComponent(id) +
        "/submissions/" +
        encodeURIComponent(slug)
    )
      .then(function (data) {
        var sub = data.submission || {};
        var html =
          '<p><button type="button" class="btn btn-secondary" id="lex-back-subs">← Rendus</button></p>' +
          '<article class="lex-detail card">' +
          "<h2>Rendu — " +
          esc(sub.email || slug) +
          "</h2>" +
          '<div class="lex-body">' +
          esc(sub.notes || "(pas de notes)").replace(/\n/g, "<br />") +
          "</div>" +
          '<div class="lex-gallery">';
        (sub.files || []).forEach(function (f) {
          var url = mediaUrl(id, slug, f.file);
          var isPdf = f.mime === "application/pdf" || /\.pdf$/i.test(f.file || "");
          html +=
            '<figure class="lex-shot">' +
            (isPdf
              ? '<a class="lex-pdf" href="' +
                esc(url) +
                '" target="_blank" rel="noopener">PDF — ' +
                esc(f.originalName || f.file) +
                "</a>"
              : '<a href="' +
                esc(url) +
                '" target="_blank" rel="noopener"><img src="' +
                esc(url) +
                '" alt="" loading="lazy" /></a>') +
            "</figure>";
        });
        html += "</div></article>";
        root.innerHTML = html;
        document.getElementById("lex-back-subs").addEventListener("click", function () {
          openSubmissions(id);
        });
      })
      .catch(function (e) {
        root.innerHTML =
          '<p class="lex-empty card">' +
          esc(e.message || String(e)) +
          "</p>";
      });
  }

  function loadList() {
    view = { mode: "list", id: null, adminSubSlug: null };
    root.innerHTML = '<p class="lex-muted">Chargement…</p>';
    return api("/api/live-exercises")
      .then(renderList)
      .catch(function (e) {
        root.innerHTML =
          '<p class="lex-empty card">Erreur : ' + esc(e.message || String(e)) + "</p>";
      });
  }

  function initLiveExercises(user) {
    me = user || null;
    root = document.getElementById("live-exercises-root");
    if (!root) return;
    return loadList();
  }

  window.initLiveExercises = initLiveExercises;
})();
