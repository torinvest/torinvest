(function () {
  "use strict";
  var E = window.TorinvestEbooks;
  var CHUNK = 700 * 1024;
  var $ = function (id) { return document.getElementById(id); };

  function status(text, cls) { $("status").textContent = text || ""; $("status").className = cls || ""; }
  function showLogin() { $("app").hidden = true; $("login").hidden = false; }

  function run(action, body, okText) {
    return E.call(action, body).then(function (d) {
      if (d._http === 401) { showLogin(); return; }
      if (!d.ok) { status(E.message(d.error), "err"); return; }
      status(okText, "ok");
      render(d);
    }).catch(function () { status(E.message(), "err"); });
  }

  function field(parent, text, input, id) {
    var l = E.el("label", "", text); l.htmlFor = id; input.id = id;
    parent.appendChild(l); parent.appendChild(input);
    return input;
  }
  function button(cls, text, fn) {
    var b = E.el("button", "btn small " + cls, text); b.type = "button";
    b.addEventListener("click", function () { fn(b); });
    return b;
  }

  function row(b) {
    var d = E.el("details", "row");
    var s = E.el("summary");
    s.appendChild(E.el("span", "when", E.monthLabel(b.month)));
    s.appendChild(E.el("strong", "", b.title));
    s.appendChild(E.el("span", "tag", (b.published ? "Publié · " + b.downloads + " téléchargement" + (b.downloads > 1 ? "s" : "") : "En stock") + (b.excerpt ? "" : " · extrait à écrire")));
    d.appendChild(s);
    var f = E.el("form");
    var title = field(f, "Titre", E.el("input"), "t" + b.id);
    title.value = b.title; title.required = true; title.maxLength = 160;
    var ex = field(f, "Extrait visible par tous", E.el("textarea"), "e" + b.id);
    ex.value = b.excerpt; ex.rows = 5; ex.maxLength = 1500;
    var m = field(f, "Mois de sortie", E.el("input"), "m" + b.id);
    m.type = "month"; m.value = b.month; m.required = true;
    var a = E.el("div", "actions"); a.style.marginTop = "14px";
    var save = E.el("button", "btn small", "Enregistrer"); save.type = "submit";
    a.appendChild(save);
    a.appendChild(button("ghost", "Ouvrir le fichier", function (btn) { E.download("preview", b.id, btn, showLogin); }));
    a.appendChild(button("ghost danger", "Supprimer", function () {
      if (confirm("Supprimer définitivement « " + b.title + " » ?")) run("delete", { id: b.id }, "Ebook supprimé.");
    }));
    f.appendChild(a);
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      run("update", { id: b.id, title: title.value, excerpt: ex.value, month: m.value }, "Modifications enregistrées.");
    });
    d.appendChild(f);
    return d;
  }

  function render(d) {
    $("login").hidden = true; $("app").hidden = false;
    var stock = d.ebooks.filter(function (b) { return !b.published; });
    $("s-pub").textContent = d.ebooks.length - stock.length;
    $("s-stock").textContent = stock.length;
    $("s-end").textContent = stock.length ? E.monthLabel(stock[stock.length - 1].month) : "—";
    $("sched").hidden = !stock.length;
    $("start").min = d.currentMonth;
    if (stock.length) $("start").value = stock[0].month;
    var list = $("list"); list.textContent = "";
    if (!d.ebooks.length) list.appendChild(E.el("p", "muted", "Le stock est vide. Ajoute tes premiers fichiers ci-dessus."));
    d.ebooks.forEach(function (b) { list.appendChild(row(b)); });
  }

  function uid() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }
  async function upload(file, onProgress) {
    if (file.size > 60 * 1048576) throw new Error("Fichier trop lourd (60 Mo maximum).");
    var u = uid();
    for (var o = 0; o < file.size; o += CHUNK) {
      var r = await fetch(E.API + "?action=chunk&u=" + u + "&o=" + o, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/octet-stream", "X-Ebooks": "1" },
        body: file.slice(o, o + CHUNK),
      });
      var d = await E.parse(r);
      if (!d.ok) throw new Error(d._http === 401 ? "Session expirée, reconnecte-toi." : E.message(d.error));
      onProgress(d.size / file.size);
    }
    var done = await E.call("finish", { u: u, name: file.name, size: file.size });
    if (!done.ok) throw new Error(E.message(done.error));
  }

  $("files").addEventListener("change", async function () {
    var input = this;
    var files = Array.from(input.files).sort(function (a, b) { return a.name.localeCompare(b.name, "fr", { numeric: true }); });
    if (!files.length) return;
    input.disabled = true; $("bar").hidden = false; $("up-err").textContent = "";
    var ok = 0;
    for (var i = 0; i < files.length; i++) {
      $("up-msg").textContent = "Envoi " + (i + 1) + "/" + files.length + " : " + files[i].name;
      try {
        await upload(files[i], function (p) { $("bar").value = (i + p) / files.length; });
        ok++;
      } catch (e) {
        $("up-err").appendChild(E.el("li", "", files[i].name + " : " + (e instanceof TypeError ? E.message() : e.message)));
      }
    }
    await run("list");
    $("up-msg").textContent = ok + " ebook" + (ok > 1 ? "s" : "") + " ajouté" + (ok > 1 ? "s" : "") + " sur " + files.length + ".";
    $("bar").hidden = true; input.disabled = false; input.value = "";
  });

  $("sched-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    run("reschedule", { start: $("start").value }, "Calendrier mis à jour.");
  });

  $("login").addEventListener("submit", function (ev) {
    ev.preventDefault();
    fetch("/api/admin-licence.php", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", pin: $("pin").value }),
    }).then(E.parse).then(function (d) {
      if (!d.ok) { status(E.message(d.error), "err"); return; }
      $("pin").value = "";
      run("list");
    }).catch(function () { status(E.message(), "err"); });
  });

  run("list");
})();
