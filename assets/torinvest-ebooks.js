(function () {
  "use strict";
  var API = document.currentScript.getAttribute("data-api") || "/api/ebooks.php";
  var NEXT = encodeURIComponent("/ebooks.html");

  function parse(r) {
    return r.json().catch(function () { return { ok: false, error: "service_unavailable" }; })
      .then(function (d) { d._http = r.status; return d; });
  }
  function call(action, body) {
    return fetch(API, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json", "X-Ebooks": "1" },
      body: JSON.stringify(Object.assign({ action: action }, body || {})),
    }).then(parse);
  }
  function monthLabel(m) {
    var p = m.split("-");
    var s = new Date(Date.UTC(+p[0], +p[1] - 1, 15)).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function sizeLabel(n) {
    return n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(n / 1024)) + " Ko";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function link(cls, text, href) { var a = el("a", cls, text); a.href = href; return a; }
  function message(code) {
    return !code || code === "service_unavailable" ? "Le service ebooks est momentanément indisponible. Réessaie plus tard." : code;
  }
  function download(action, id, btn, onAuth) {
    btn.disabled = true;
    var prev = btn.parentNode.querySelector(".err");
    if (prev) prev.remove();
    return call(action, { id: id }).then(function (d) {
      if (d.ok) { window.location.href = d.url; return; }
      if (d._http === 401 && onAuth) { onAuth(); return; }
      btn.parentNode.appendChild(el("span", "err", message(d.error)));
    }).catch(function () {
      btn.parentNode.appendChild(el("span", "err", message()));
    }).then(function () { btn.disabled = false; });
  }

  window.TorinvestEbooks = { API: API, call: call, parse: parse, monthLabel: monthLabel, sizeLabel: sizeLabel, el: el, message: message, download: download };

  var root = document.getElementById("ebooks-root");
  if (!root) return;

  function actions(book, member, main) {
    var box = el("div", "actions");
    var size = main ? "" : " small";
    if (member) {
      var b = el("button", "btn" + size, "Télécharger l’ebook");
      b.type = "button";
      b.addEventListener("click", function () {
        download("download", book.id, b, function () { location.href = "/membres.html?mode=login&next=" + NEXT; });
      });
      box.appendChild(b);
    } else {
      box.appendChild(link("btn" + size, "Créer mon compte gratuit", "/membres.html?mode=register&next=" + NEXT));
      if (main) box.appendChild(link("btn ghost", "J’ai déjà un compte", "/membres.html?mode=login&next=" + NEXT));
    }
    return box;
  }
  function body(box, book, member, main) {
    box.appendChild(el("p", "kicker", (main ? "Édition de " : "") + monthLabel(book.month)));
    box.appendChild(el(main ? "h2" : "h3", "", book.title));
    box.appendChild(el("p", "meta", book.format + " · " + sizeLabel(book.size)));
    if (book.excerpt) box.appendChild(el("p", "excerpt", book.excerpt));
    box.appendChild(actions(book, member, main));
  }

  fetch(API, { credentials: "include" }).then(parse).then(function (d) {
    root.textContent = "";
    if (!d.ok) { root.appendChild(el("div", "panel err", message())); return; }
    if (!d.ebooks.length) {
      var empty = el("div", "panel");
      empty.appendChild(el("h2", "", "La première édition arrive bientôt"));
      empty.appendChild(el("p", "muted", d.nextMonth
        ? "Rendez-vous le 1er " + monthLabel(d.nextMonth).toLowerCase() + "."
        : "Crée ton compte gratuit dès maintenant pour être prêt le jour de la sortie."));
      if (!d.member) empty.appendChild(actions({}, false, true));
      root.appendChild(empty);
      return;
    }
    var first = d.ebooks[0];
    var feat = el("section", "panel feature");
    var cover = el("div", "cover");
    cover.setAttribute("aria-hidden", "true");
    cover.appendChild(el("small", "", "TORINVEST"));
    cover.appendChild(el("b", "", first.title));
    cover.appendChild(el("small", "", monthLabel(first.month).toUpperCase()));
    var info = el("div");
    body(info, first, d.member, true);
    if (d.nextMonth) info.appendChild(el("p", "meta", "Prochaine édition le 1er " + monthLabel(d.nextMonth).toLowerCase() + ".")).style.marginTop = "18px";
    feat.appendChild(cover);
    feat.appendChild(info);
    root.appendChild(feat);
    if (d.ebooks.length > 1) {
      root.appendChild(el("h2", "", "Éditions précédentes"));
      var grid = el("div", "grid");
      d.ebooks.slice(1).forEach(function (b) {
        var c = el("article", "panel");
        body(c, b, d.member, false);
        grid.appendChild(c);
      });
      root.appendChild(grid);
    }
  }).catch(function () {
    root.textContent = "";
    root.appendChild(el("div", "panel err", message()));
  });
})();
