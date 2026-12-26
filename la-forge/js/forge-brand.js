/**
 * TORINVEST — La Forge · branding & réseaux
 * Modifier les URLs social ici (une seule source de vérité).
 */
const FORGE_BRAND = {
  name: "La Forge",
  title: "La Forge ICT-SMC-PRICE ACTION — ÉLITE",
  slogan: "La force d'un esprit libre",
  site: "torinvest-trading.com",
  /** Site principal TORINVEST (hors app formation) — URL absolue pour app.* */
  homeUrl: "https://www.torinvest-trading.com/",
  logos: {
    anvil: "/la-forge/img/forge-anvil.png?v=20261213b",
    full: "/la-forge/img/torinvest-logo-full.png?v=clear1",
    emblem: "/la-forge/img/torinvest-emblem.png?v=20261219",
    liveBanner: "/la-forge/img/live-trading-banner.png",
    bull: "/la-forge/img/icon-bull.svg?v=1",
    bear: "/la-forge/img/icon-bear.svg?v=1",
    krmIcon: "/la-forge/img/krm-icon-64.png?v=1",
    krmLogo: "/la-forge/img/krm-logo-480.png?v=1",
    krmCoin: "/la-forge/img/krm-coin-640.jpg?v=1",
  },
  krm: {
    mint: "Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA",
    solscan: "https://solscan.io/token/Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA",
    torpass: "https://www.torinvest-trading.com/torpass",
    crypto: "https://www.torinvest-trading.com/crypto",
    actualites: "https://www.torinvest-trading.com/actualites",
  },
  social: {
    youtube: {
      label: "YouTube Live",
      hint: "Live trading · présentations · Q&A",
      url: "https://www.youtube.com/@ONZERtv",
      color: "#ff0000",
    },
    tiktok: {
      label: "TikTok",
      hint: "Clips · replays · coulisses",
      url: "https://www.tiktok.com/@live_b00stfr?lang=fr",
      color: "#00f2ea",
    },
    kick: {
      label: "Kick",
      hint: "Sessions live interactives",
      url: "https://kick.com/onzertv",
      color: "#53fc18",
    },
    discord: {
      label: "Discord",
      hint: "Communauté · entraide · annonces",
      url: "https://discord.gg/vwkPp2aeEM",
      color: "#5865f2",
    },
  },
};

function forgeMainSiteHref() {
  return FORGE_BRAND.homeUrl || "https://www.torinvest-trading.com/";
}

function forgeWwwOrigin() {
  return "https://www.torinvest-trading.com";
}

function isForgeAppHost() {
  return typeof window !== "undefined" && window.location.hostname === "app.torinvest-trading.com";
}

function forgePublicUrl(path) {
  const p = path.startsWith("/") ? path : "/" + path;
  if (isForgeAppHost()) {
    return forgeWwwOrigin() + p;
  }
  return p;
}

/** App VPS : logos en même origine (/img) — Helmet img-src 'self' bloque www. */
function applyForgeAppLogos() {
  if (!isForgeAppHost()) return;
  FORGE_BRAND.logos = {
    anvil: "/img/forge-anvil.png?v=20261213b",
    full: "/img/torinvest-logo-full.png?v=clear1",
    emblem: "/img/torinvest-emblem.png?v=20261219",
    liveBanner: "/img/live-trading-banner.png",
    bull: "/img/icon-bull.svg?v=1",
    bear: "/img/icon-bear.svg?v=1",
    krmIcon: "/img/krm-icon-64.png?v=1",
    krmLogo: "/img/krm-logo-480.png?v=1",
    krmCoin: "/img/krm-coin-640.jpg?v=1",
  };
}

function rewriteForgeAssetUrls() {
  if (!isForgeAppHost()) return;
  const toLocal = (url) => {
    if (!url) return url;
    return url
      .replace("https://www.torinvest-trading.com/la-forge/img/", "/img/")
      .replace("/la-forge/img/", "/img/");
  };
  document.querySelectorAll("img[src*='la-forge/img/'], img[src^='/img/']").forEach((el) => {
    const next = toLocal(el.getAttribute("src"));
    // Ne pas réassigner si identique — sinon le navigateur recharge l'image (flash / saut)
    if (next && el.getAttribute("src") !== next) el.setAttribute("src", next);
  });
  document.querySelectorAll('link[rel="icon"]').forEach((el) => {
    const href = el.getAttribute("href") || "";
    if (href.includes("la-forge/img/") || href.startsWith("/img/")) {
      const next = toLocal(href);
      if (next && href !== next) el.setAttribute("href", next);
    }
  });
}

/** Lien nav + bouton fixe vers le site principal (toutes pages formation). */
function forgeBackHomeNavHtml() {
  return (
    '<a href="' +
    forgeMainSiteHref() +
    '" class="forge-back-home-nav" aria-label="Retour au site principal TORINVEST">← Site principal</a>'
  );
}

function initForgeBackHome() {
  if (document.getElementById("forge-back-home-btn")) return;
  if (!document.getElementById("forge-back-home-style")) {
    const style = document.createElement("style");
    style.id = "forge-back-home-style";
    style.textContent =
      ".forge-back-home-nav{color:#e8b84a!important;font-weight:700;padding:.35rem .7rem;border:1px solid rgba(232,184,74,.45);border-radius:999px;text-decoration:none!important}" +
      ".forge-back-home-nav:hover{background:rgba(249,115,22,.18);border-color:rgba(250,204,21,.7);color:#fff7d6!important}" +
      ".forge-back-home-btn{position:fixed;bottom:max(16px,env(safe-area-inset-bottom));left:max(14px,env(safe-area-inset-left));z-index:10000;padding:9px 14px;font-size:12px;font-weight:700;text-decoration:none;border-radius:999px;background:rgba(8,12,20,.92);border:1px solid rgba(232,184,74,.5);color:#facc15;backdrop-filter:blur(6px);box-shadow:0 8px 24px rgba(0,0,0,.35)}" +
      ".forge-back-home-btn:hover{background:rgba(249,115,22,.28);border-color:rgba(250,204,21,.75);color:#fff7d6}";
    document.head.appendChild(style);
  }
  const a = document.createElement("a");
  a.id = "forge-back-home-btn";
  a.className = "forge-back-home-btn";
  a.href = forgeMainSiteHref();
  a.setAttribute("aria-label", "Retour au site principal TORINVEST");
  a.textContent = "← Site principal";
  document.body.appendChild(a);
}


/** Icônes marché (taureau / ours) — couleur via CSS currentColor. */
function forgeMarketIconSvg(side) {
  const s = String(side || "").toLowerCase();
  if (s === "bear" || s === "bearish" || s === "ours") {
    return (
      '<svg class="forge-mkt-icon" viewBox="0 0 64 64" width="18" height="18" aria-hidden="true" focusable="false">' +
      '<circle cx="18" cy="18" r="10" fill="currentColor"/>' +
      '<circle cx="46" cy="18" r="10" fill="currentColor"/>' +
      '<path fill="currentColor" d="M12 28c0-10 8-18 20-18s20 8 20 18v10c0 12-8 20-20 20S12 50 12 38V28z"/>' +
      '<circle cx="24" cy="34" r="3.5" fill="#0a0a0f"/>' +
      '<circle cx="40" cy="34" r="3.5" fill="#0a0a0f"/>' +
      '<ellipse cx="32" cy="42" rx="5" ry="3.5" fill="#0a0a0f"/>' +
      "</svg>"
    );
  }
  return (
    '<svg class="forge-mkt-icon" viewBox="0 0 64 64" width="18" height="18" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M8 22c2-8 10-14 18-14h12c8 0 16 6 18 14l4 14c1 4-1 8-5 9l-6 2v7c0 4-3 7-7 7H22c-4 0-7-3-7-7v-7l-6-2c-4-1-6-5-5-9l4-14z"/>' +
    '<path fill="#0a0a0f" d="M24 34a4 4 0 1 0 .01 0zm16 0a4 4 0 1 0 .01 0z"/>' +
    '<path stroke="#0a0a0f" stroke-width="2.5" stroke-linecap="round" d="M28 44c2.5 3 5.5 3 8 0"/>' +
    '<path fill="currentColor" d="M6 18c-2-6 2-12 8-10 3 1 5 4 6 8l-8 4c-3 1-5-.5-6-2zm52 0c2-6-2-12-8-10-3 1-5 4-6 8l8 4c3 1 5-.5 6-2z"/>' +
    "</svg>"
  );
}

function forgeBiasChipHtml(side, label) {
  const s = String(side || "bull").toLowerCase();
  const cls = s === "bear" || s === "bearish" || s === "ours" ? "bear" : "bull";
  const text =
    label ||
    (cls === "bear" ? "Bearish · pression vendeuse" : "Bullish · pression acheteuse");
  return (
    '<span class="forge-bias-chip ' +
    cls +
    '">' +
    forgeMarketIconSvg(cls) +
    "<span>" +
    text +
    "</span></span>"
  );
}

/** Emblème Forge animé (anneau or + enclume). */
function forgeEmblemHtml(opts) {
  const o = opts || {};
  const size = o.size || 120;
  return (
    '<div class="forge-emblem" style="--emblem-size:' +
    size +
    'px" role="img" aria-label="La Forge TORINVEST">' +
    '<span class="forge-emblem-ring" aria-hidden="true"></span>' +
    '<img src="' +
    FORGE_BRAND.logos.anvil +
    '" alt="" class="forge-emblem-core" width="' +
    Math.round(size * 0.58) +
    '" height="' +
    Math.round(size * 0.58) +
    '" decoding="async" />' +
    '<span class="forge-emblem-spark" aria-hidden="true"></span>' +
    '<span class="forge-emblem-spark" aria-hidden="true"></span>' +
    '<span class="forge-emblem-spark" aria-hidden="true"></span>' +
    "</div>"
  );
}

function forgeMarketLegendHtml() {
  return (
    '<div class="forge-bias-row" aria-label="Légende biais de marché">' +
    forgeBiasChipHtml("bull", "Bullish (taureau)") +
    forgeBiasChipHtml("bear", "Bearish (ours)") +
    '<span class="forge-bias-chip forge"><img src="' +
    FORGE_BRAND.logos.anvil +
    '" alt="" width="16" height="16" />La Forge</span>' +
    "</div>"
  );
}

function pickForgeWallpaper(path) {
  // Fond unique pro sur toutes les rubriques (bull-quench cinematic)
  return "bull-quench";
}

function initForgeAmbient() {
  document.body.classList.add("forge-ambient");

  var path = (location.pathname || "").toLowerCase();
  var wall = pickForgeWallpaper(path);
  document.body.setAttribute("data-forge-wall", wall);

  // www : wallpapers sous /la-forge/img (app utilise /img via CSS)
  if (!isForgeAppHost()) {
    var wallBase = "/la-forge/img/forge-wallpaper-" + wall;
    document.body.style.setProperty("--forge-wall-img", 'url("' + wallBase + '.webp")');
    document.body.style.setProperty("--forge-wall-img-fallback", 'url("' + wallBase + '.jpg")');
  }

  // Même intensité de fond sur toutes les pages membres
  document.body.classList.add("forge-wall-strong");

  document.querySelectorAll(".forge-logo-img, .footer-anvil").forEach((img) => {
    img.classList.add("forge-logo-img");
  });
  document.querySelectorAll("[data-forge-emblem]").forEach((el) => {
    const size = Number(el.getAttribute("data-forge-emblem")) || 120;
    el.innerHTML = forgeEmblemHtml({ size: size });
  });
  document.querySelectorAll("[data-forge-hero-logo]").forEach((el) => {
    el.classList.add("forge-dash-brand");
    el.innerHTML = forgeLogoHtml("hero");
  });
  document.querySelectorAll("[data-forge-market-legend]").forEach((el) => {
    el.innerHTML = forgeMarketLegendHtml();
  });
  document.querySelectorAll(".legend .l-bull, .legend .l-bear").forEach((el) => {
    if (el.querySelector(".forge-mkt-icon")) return;
    const side = el.classList.contains("l-bear") ? "bear" : "bull";
    el.insertAdjacentHTML("afterbegin", forgeMarketIconSvg(side));
  });
}

function forgeLogoHtml(size) {
  const s = size || "header";
  if (s === "header") {
    return (
      '<a href="' + forgePublicUrl("/la-forge/") + '" class="forge-logo forge-logo-header" aria-label="TORINVEST Trading — La Forge">' +
      '<img src="' + FORGE_BRAND.logos.emblem + '" alt="TORINVEST Trading" width="52" height="52" class="forge-logo-img forge-logo-emblem" decoding="async" />' +
      "</a>"
    );
  }
  if (s === "hero") {
    return (
      '<a href="' + forgePublicUrl("/la-forge/") + '" class="forge-logo forge-logo-hero" aria-label="TORINVEST Trading">' +
      '<img src="' + FORGE_BRAND.logos.emblem + '" alt="TORINVEST Trading" width="108" height="108" class="forge-logo-img forge-logo-emblem" decoding="async" />' +
      "</a>"
    );
  }
  const cls = "forge-logo forge-logo-header";
  return (
    '<a href="' + forgePublicUrl("/la-forge/") + '" class="' + cls + '" aria-label="TORINVEST Trading — La Forge">' +
    '<img src="' + FORGE_BRAND.logos.emblem + '" alt="TORINVEST Trading" width="44" height="44" class="forge-logo-img forge-logo-emblem" decoding="async" />' +
    "</a>"
  );
}

function forgeNavHref(path) {
  const onLaForge =
    window.location.pathname.startsWith("/la-forge/") || window.location.pathname === "/la-forge";
  // Sur app.* : Accueil / Live / Tarifs pointent vers le site public (évite 404 + rebond)
  if (isForgeAppHost()) {
    if (path === "/" || path === "/#live") {
      return forgeWwwOrigin() + "/la-forge/" + (path === "/#live" ? "#live" : "");
    }
    if (path === "/la-forge/pricing.html" || path.endsWith("/pricing.html")) {
      return forgeWwwOrigin() + "/la-forge/pricing.html";
    }
  }
  if (path === "/#live" && onLaForge) return "/la-forge/#live";
  if (path === "/" && onLaForge) return "/la-forge/";
  return path;
}

function renderForgeHeader(active, extraNav) {
  const nav = [
    { id: "accueil", href: forgeNavHref("/"), label: "Accueil" },
    { id: "parcours", href: forgePublicUrl("/parcours.html"), label: "Par où commencer" },
    { id: "philosophie", href: forgePublicUrl("/philosophie.html"), label: "Notre philosophie" },
    { id: "live", href: forgeNavHref("/#live"), label: "Live" },
    { id: "tarifs", href: forgeNavHref("/la-forge/pricing.html"), label: "Tarifs" },
    { id: "connexion", href: "https://app.torinvest-trading.com/login.html?next=/start.html", label: "Connexion" },
  ];
  let navHtml =
    forgeBackHomeNavHtml() +
    nav
      .map((n) => '<a href="' + n.href + '"' + (active === n.id ? ' class="active"' : "") + ">" + n.label + "</a>")
      .join("");
  if (extraNav) navHtml += extraNav;
  return (
    '<div class="header-brand">' + forgeLogoHtml("header") + "</div>" +
    '<nav class="header-nav">' + navHtml + "</nav>"
  );
}

function renderForgeFooter() {
  const social = Object.keys(FORGE_BRAND.social)
    .map((k) => {
      const s = FORGE_BRAND.social[k];
      return '<a class="social-pill" href="' + s.url + '" target="_blank" rel="noopener noreferrer" style="--pill-color:' + s.color + '">' + s.label + "</a>";
    })
    .join("");
  return (
    '<div class="footer-brand">' +
    '<img src="' + FORGE_BRAND.logos.emblem + '" alt="TORINVEST Trading" width="52" height="52" class="footer-anvil forge-logo-emblem footer-emblem" />' +
    "<div><strong>" + FORGE_BRAND.title + "</strong><br/><em>" + FORGE_BRAND.slogan + "</em></div>" +
    "</div>" +
    '<div class="footer-social">' + social + "</div>" +
    '<nav class="footer-legal-nav" aria-label="Mentions légales">' +
    '<a href="' + forgePublicUrl("/la-forge/legal/mentions-legales.html") + '">Mentions légales</a> · <a href="' + forgePublicUrl("/la-forge/legal/cgu.html") + '">CGU</a> · <a href="' + forgePublicUrl("/la-forge/legal/cgv.html") + '">CGV</a> · <a href="' + forgePublicUrl("/la-forge/legal/confidentialite.html") + '">Confidentialité</a> · <a href="' + forgePublicUrl("/la-forge/legal/cookies.html") + '">Cookies</a> · <a href="' + forgePublicUrl("/la-forge/legal/avertissement-risques.html") + '">Avertissement risques</a>' +
    "</nav>" +
    '<p class="footer-krm" style="margin:0.65rem 0 0;display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;font-size:0.82rem;color:var(--muted)">' +
    '<img src="' +
    (FORGE_BRAND.logos.krmIcon || "/la-forge/img/krm-icon-64.png") +
    '" alt="KRM" width="22" height="22" style="border-radius:5px" loading="lazy" />' +
    '<span><strong style="color:var(--gold)">KRM</strong> — monnaie utilitaire La Forge · ' +
    '<a href="' +
    ((FORGE_BRAND.krm && FORGE_BRAND.krm.crypto) || "https://www.torinvest-trading.com/crypto") +
    '" style="color:var(--gold)">Présentation</a> · ' +
    '<a href="' +
    ((FORGE_BRAND.krm && FORGE_BRAND.krm.torpass) || "https://www.torinvest-trading.com/torpass") +
    '" style="color:var(--gold)">TorPass</a></span></p>' +
    "<p class=\"footer-copy\">© TORINVEST · " + FORGE_BRAND.site + " · La force d'un esprit libre · Pas de promesses, que des processus.</p>"
  );
}

function renderLiveSection() {
  const cards = Object.keys(FORGE_BRAND.social)
    .map((k) => {
      const s = FORGE_BRAND.social[k];
      return (
        '<a class="live-card" href="' + s.url + '" target="_blank" rel="noopener noreferrer" style="--live-accent:' + s.color + '">' +
        "<h4>" + s.label + "</h4>" +
        "<p>" + s.hint + "</p>" +
        '<span class="live-card-cta">Rejoindre →</span></a>'
      );
    })
    .join("");
  return (
    '<div class="live-section-inner">' +
    '<div class="live-banner-col">' +
    '<img src="' + FORGE_BRAND.logos.liveBanner + '" alt="Live Trading TORINVEST — présentation et démonstration" class="live-banner-img" />' +
    '<p class="live-tagline">La vérité du marché, en direct. Pas de promesses, que des faits.</p>' +
    "</div>" +
    '<div class="live-cards-col"><h3>Retrouvez-moi en live</h3><p class="live-lead">Sessions live trading, replays chart, Q&A communauté — complétez la formation par le terrain.</p><div class="live-cards-grid">' +
    cards +
    "</div></div></div>"
  );
}

function initForgeHeader(active, extraNav) {
  document.querySelectorAll("[data-forge-header]").forEach((el) => {
    el.className = "site-header";
    el.innerHTML = renderForgeHeader(active || el.dataset.forgeHeader || "", extraNav || "");
  });
}

function initForgeFooter() {
  document.querySelectorAll("[data-forge-footer]").forEach((el) => {
    el.className = "site-footer forge-footer";
    el.innerHTML = renderForgeFooter();
  });
}

function initLiveSection() {
  const el = document.getElementById("live-section-root");
  if (el) el.innerHTML = renderLiveSection();
}

function memberNavLink(href, id, label, accent, active) {
  return (
    '<a href="' +
    href +
    '" data-nav="' +
    id +
    '" data-accent="' +
    accent +
    '"' +
    (active === id ? ' class="active"' : "") +
    ">" +
    label +
    "</a>"
  );
}

function memberNavCol(title, hint, itemsHtml) {
  return (
    '<div class="forge-drawer-col">' +
    '<span class="forge-drawer-col-title">' +
    title +
    "</span>" +
    (hint ? '<p class="forge-drawer-col-hint">' + hint + "</p>" : "") +
    itemsHtml +
    "</div>"
  );
}

function wireMemberDrawer(headerEl) {
  if (!headerEl || headerEl.dataset.drawerWired === "1") return;
  headerEl.dataset.drawerWired = "1";
  var toggle = headerEl.querySelector(".forge-nav-toggle");
  var drawer = headerEl.querySelector(".forge-nav-drawer");
  var backdrop = headerEl.querySelector(".forge-nav-backdrop");
  if (!toggle || !drawer) return;

  // Hors du header : backdrop-filter sticky crée un containing block
  // et casse position:fixed (tiroir collé / doublé avec Rubriques).
  if (backdrop && backdrop.parentElement !== document.body) {
    document.body.appendChild(backdrop);
  }
  if (drawer.parentElement !== document.body) {
    document.body.appendChild(drawer);
  }

  var closeBtn = drawer.querySelector(".forge-nav-drawer-close");

  function setOpen(open) {
    headerEl.classList.toggle("is-nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    drawer.hidden = !open;
    drawer.classList.toggle("is-open", open);
    if (backdrop) {
      backdrop.hidden = !open;
      backdrop.classList.toggle("is-open", open);
    }
    document.documentElement.classList.toggle("forge-nav-lock", open);
    document.body.classList.toggle("forge-nav-lock", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(!headerEl.classList.contains("is-nav-open"));
  });
  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setOpen(false);
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });
  }
  drawer.addEventListener("click", function (ev) {
    var a = ev.target.closest("a");
    if (a) setOpen(false);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") setOpen(false);
  });
}

function initMemberHeader(active) {
  const base = "https://app.torinvest-trading.com";
  const drawerBody =
    memberNavCol(
      "Parcours",
      "~540 h · formations & démarrage",
      memberNavLink(base + "/start.html", "start", "Premiers pas", "amber", active) +
        memberNavLink(base + "/course/index.html", "course", "Formation ÉLITE (~57 h)", "ember", active) +
        memberNavLink(base + "/crypto/index.html", "crypto", "Crypto (~36 h)", "teal", active) +
        memberNavLink(base + "/quant-academy/index.html", "quant", "Quant Academy (~134 h)", "gold", active) +
        memberNavLink(base + "/intelligence-economique/index.html", "ie", "Intelligence Éco (~40 h)", "gold", active) +
        memberNavLink(base + "/forge-patrimoine/index.html", "patrimoine", "Forge du Patrimoine (~240 h)", "gold", active) +
        memberNavLink(base + "/etudes/index.html", "etudes", "Études", "gold", active) +
        memberNavLink(base + "/mlf/index.html", "mlf", "Macro Liquidity Framework", "gold", active) +
        memberNavLink(forgePublicUrl("/philosophie.html"), "philosophie", "Notre philosophie", "gold", active) +
        memberNavLink(base + "/fondamental.html", "fondamental", "Fondamental (~13 h)", "aqua", active) +
        memberNavLink(base + "/masterclass.html", "masterclass", "Masterclass (~18 h)", "gold", active)
    ) +
    memberNavCol(
      "Pratique",
      "Agenda & terrain",
      memberNavLink(base + "/today.html", "today", "Aujourd’hui", "gold", active) +
        memberNavLink(base + "/calendar.html", "calendar", "Calendrier", "blue", active) +
        memberNavLink(base + "/journal.html", "journal", "Journal", "mint", active) +
        memberNavLink(base + "/coaching-prep.html", "coaching-prep", "Fiche avant coaching", "amber", active) +
        memberNavLink(base + "/live-exercises.html", "live-exercises", "Exercices lives", "ember", active) +
        memberNavLink(base + "/chronos.html", "chronos", "Chronos", "gold", active) +
        memberNavLink(forgePublicUrl("/la-forge/#live"), "live", "Lives & replays", "bear", active)
    ) +
    memberNavCol(
      "Desk",
      "Lecture & décision",
      memberNavLink(base + "/wikieconomics.html", "wikieconomics", "WikiEconomics", "gold", active) +
        memberNavLink(base + "/desk.html", "desk", "TORINVEST DESK", "gold", active) +
        memberNavLink(base + "/atlas.html", "atlas", "Atlas géopolitique", "steel", active) +
        memberNavLink(base + "/forex-atlas.html", "forex-atlas", "Atlas Forex", "gold", active) +
        memberNavLink(base + "/ict-atlas.html", "ict-atlas", "Atlas ICT", "cyan", active) +
        memberNavLink(base + "/styles-atlas.html", "styles-atlas", "Atlas Styles", "rose", active) +
        memberNavLink(base + "/psycho-atlas.html", "psycho-atlas", "Atlas Psycho", "violet", active) +
        memberNavLink(base + "/indicateurs-atlas.html", "indicateurs-atlas", "Atlas Indicateurs", "lime", active) +
        memberNavLink(base + "/indicateurs-torinvest.html", "indicateurs-torinvest", "Indicateurs Torinvest", "gold", active) +
        memberNavLink(base + "/strategies.html", "strategies", "Stratégies", "orange", active) +
        memberNavLink(base + "/swing-analyses.html", "swing-analyses", "Analyses swing", "sky", active) +
        memberNavLink(base + "/macro-edge.html", "macro-edge", "Macro Edge", "bull", active)
    ) +
    memberNavCol(
      "Ressources",
      "Supports",
      memberNavLink(base + "/books.html", "books", "Livres", "sand", active) +
        memberNavLink(base + "/resources.html", "resources", "Ressources live", "teal", active) +
        memberNavLink(base + "/coaching-fiches.html", "coaching-fiches", "Fiches coaching", "gold", active) +
        forgeBackHomeNavHtml()
    );

  document.querySelectorAll("[data-forge-member-header]").forEach((el) => {
    el.className = "site-header site-header--member";
    el.innerHTML =
      '<div class="header-brand header-brand--compact">' +
      forgeLogoHtml("header") +
      "</div>" +
      '<div class="header-member-bar" aria-label="Actions">' +
      memberNavLink(base + "/dashboard.html", "dashboard", "Dashboard", "gold", active) +
      memberNavLink(base + "/today.html", "today", "Aujourd’hui", "amber", active) +
      memberNavLink(base + "/journal.html", "journal", "Journal", "mint", active) +
      '<button type="button" class="forge-nav-toggle" aria-expanded="false" aria-controls="forge-nav-drawer">' +
      '<span class="forge-nav-toggle-bars" aria-hidden="true"></span>' +
      "Menu</button>" +
      '<a href="#" id="logout-btn" data-nav="logout" data-accent="muted" class="forge-nav-logout">Déconnexion</a>' +
      "</div>" +
      '<div class="forge-nav-backdrop" hidden></div>' +
      '<nav id="forge-nav-drawer" class="forge-nav-drawer" hidden aria-label="Menu La Forge">' +
      '<div class="forge-nav-drawer-head">' +
      "<div><strong>Menu La Forge</strong><span>Tous les accès</span></div>" +
      '<button type="button" class="forge-nav-drawer-close" aria-label="Fermer le menu">Fermer</button>' +
      "</div>" +
      '<div class="forge-nav-drawer-grid">' +
      drawerBody +
      "</div></nav>";
    wireMemberDrawer(el);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyForgeAppLogos();
  rewriteForgeAssetUrls();
  if (document.querySelector("[data-forge-header]")) initForgeHeader();
  if (document.querySelector("[data-forge-member-header]")) initMemberHeader(document.querySelector("[data-forge-member-header]")?.dataset.forgeMemberHeader || "");
  if (document.querySelector("[data-forge-footer]")) initForgeFooter();
  initLiveSection();
  initForgeBackHome();
  initForgeAmbient();
});

window.FORGE_BRAND = FORGE_BRAND;
window.ForgeBrand = {
  initForgeHeader,
  initForgeFooter,
  initLiveSection,
  initMemberHeader,
  initForgeBackHome,
  initForgeAmbient,
  renderLiveSection,
  forgeLogoHtml,
  forgeEmblemHtml,
  forgeMarketIconSvg,
  forgeBiasChipHtml,
  forgeMarketLegendHtml,
};
