/**
 * Totaux horaires La Forge — tous les programmes de formation.
 * Exact : 298 h (57 ÉLITE + 13 Fondamental + 36 Crypto + 134 Quant + 40 IE + 18 Masterclass).
 * Affichage marketing : ~300 h. D’autres programmes pourront s’ajouter dynamiquement.
 */
(function (global) {
  var FORGE_ECOSYSTEM_HOURS_EXACT = 298;
  var FORGE_ECOSYSTEM_HOURS = 300;

  var FORGE_ECOSYSTEM_PROGRAMS = [
    { id: "elite", label: "Formation ÉLITE", hours: 57, detail: "37 modules ICT/SMC" },
    { id: "fondamental", label: "Fondamental", hours: 13, detail: "61 cours" },
    { id: "crypto", label: "Crypto", hours: 36, detail: "24 modules" },
    { id: "quant", label: "Quant Academy", hours: 134, detail: "50 modules · 10 blocs" },
    { id: "ie", label: "Intelligence Économique", hours: 40, detail: "30 modules" },
    { id: "masterclass", label: "Masterclass Macro", hours: 18, detail: "23 chapitres" },
  ];

  function getForgeEcosystemHoursLabel() {
    return "~" + FORGE_ECOSYSTEM_HOURS + " h";
  }

  function getForgeEcosystemMetaLabel() {
    return (
      "~" +
      FORGE_ECOSYSTEM_HOURS +
      " h de formations · ÉLITE, Crypto, Quant, IE, Fondamental, Masterclass · d’autres programmes à venir"
    );
  }

  function getForgeEcosystemShortLabel() {
    return (
      "~" +
      FORGE_ECOSYSTEM_HOURS +
      " h de formations · d’autres programmes ajoutés en dynamique"
    );
  }

  function getForgeEcosystemBreakdownHtml() {
    return FORGE_ECOSYSTEM_PROGRAMS.map(function (p) {
      return (
        "<li><strong>" +
        p.label +
        "</strong> — ~" +
        p.hours +
        " h" +
        (p.detail ? " · " + p.detail : "") +
        "</li>"
      );
    }).join("");
  }

  global.FORGE_ECOSYSTEM_HOURS_EXACT = FORGE_ECOSYSTEM_HOURS_EXACT;
  global.FORGE_ECOSYSTEM_HOURS = FORGE_ECOSYSTEM_HOURS;
  global.FORGE_ECOSYSTEM_PROGRAMS = FORGE_ECOSYSTEM_PROGRAMS;
  global.getForgeEcosystemHoursLabel = getForgeEcosystemHoursLabel;
  global.getForgeEcosystemMetaLabel = getForgeEcosystemMetaLabel;
  global.getForgeEcosystemShortLabel = getForgeEcosystemShortLabel;
  global.getForgeEcosystemBreakdownHtml = getForgeEcosystemBreakdownHtml;
})(typeof window !== "undefined" ? window : globalThis);
