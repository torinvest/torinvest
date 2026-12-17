/**
 * Masterclass Macroéconomie & Marchés Financiers — durée estimée.
 * Aligné sur deploy/vps/masterclass-seed/index.json (23 chapitres, ~69k mots + quiz/examens).
 */
(function (global) {
  var MASTERCLASS_TITLE = "Masterclass Macro";
  var MASTERCLASS_CHAPTER_COUNT = 23;
  var MASTERCLASS_TOTAL_MINUTES = 1080;
  var MASTERCLASS_TOTAL_HOURS = 18;

  function getMasterclassHoursLabel() {
    return "~" + MASTERCLASS_TOTAL_HOURS + " h";
  }

  function getMasterclassStatsLine() {
    return (
      MASTERCLASS_CHAPTER_COUNT +
      " chapitres · ~" +
      MASTERCLASS_TOTAL_HOURS +
      " h"
    );
  }

  function getMasterclassMetaLabel() {
    return (
      getMasterclassStatsLine() +
      " — macroéconomie & marchés financiers (quiz + examen par chapitre)."
    );
  }

  global.MASTERCLASS_TITLE = MASTERCLASS_TITLE;
  global.MASTERCLASS_CHAPTER_COUNT = MASTERCLASS_CHAPTER_COUNT;
  global.MASTERCLASS_TOTAL_MINUTES = MASTERCLASS_TOTAL_MINUTES;
  global.MASTERCLASS_TOTAL_HOURS = MASTERCLASS_TOTAL_HOURS;
  global.getMasterclassHoursLabel = getMasterclassHoursLabel;
  global.getMasterclassStatsLine = getMasterclassStatsLine;
  global.getMasterclassMetaLabel = getMasterclassMetaLabel;
})(typeof window !== "undefined" ? window : globalThis);
