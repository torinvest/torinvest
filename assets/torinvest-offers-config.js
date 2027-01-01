/**
 * TORINVEST — Offres commerciales + TorPass + mode de pricing (centralisé).
 * --------------------------------------------------------------------------
 * Modifier ICI pour changer :
 * - PRICING_MODE (PUBLIC_PROMO | MEMBER_PRICING | REGULAR)
 * - prix € Robot / Formation
 * - seuils TorPass
 * - libellés avantages
 *
 * Ne PAS y mettre de private key.
 * Les services KRM ponctuels (50/100) restent dans torinvest-krm-config.js.
 */
(function (global) {
  "use strict";

  /**
   * PUBLIC_PROMO  → tout le monde voit promoPrice (79 / 499 en janvier 2027), aucun KRM requis
   * MEMBER_PRICING → public = regularPrice ; ACADEMY/PRO = memberPrice selon offre
   * REGULAR       → regularPrice pour tous (sauf si memberPrice explicitement activé)
   */
  var PRICING_MODE = "PUBLIC_PROMO";

  var TORPASS_LEVELS = {
    PUBLIC: 0,
    COMMUNITY: 100,
    FONDAMENTAL: 25000,
  };

  /** Alias : l’ancien palier Academy ouvre désormais Fondamental. Pro et Coaching ne sont plus des niveaux KRM. */
  TORPASS_LEVELS.ACADEMY = TORPASS_LEVELS.FONDAMENTAL;
  TORPASS_LEVELS.PRO = TORPASS_LEVELS.FONDAMENTAL;
  TORPASS_LEVELS.COACHING = TORPASS_LEVELS.FONDAMENTAL;

  var LEVEL_ORDER = ["PUBLIC", "COMMUNITY", "FONDAMENTAL"];

  var LEVEL_META = {
    PUBLIC: {
      label: "PUBLIC",
      access: {
        public: true,
        discord: false,
        memberFormation: false,
        memberRobot: false,
        accompagnement: false,
        // aliases legacy (éligibilité, PAS accès gratuit produit)
        formations: false,
        coaching: false,
        fondamental: false,
      },
      perks: ["Contenu public"],
    },
    COMMUNITY: {
      label: "COMMUNITY",
      access: {
        public: true,
        discord: true,
        memberFormation: false,
        memberRobot: false,
        accompagnement: false,
        formations: false,
        coaching: false,
        fondamental: false,
      },
      perks: ["Discord privé"],
    },
    FONDAMENTAL: {
      label: "FONDAMENTAL",
      access: {
        public: true,
        discord: true,
        memberFormation: false,
        memberRobot: false,
        accompagnement: false,
        formations: false,
        coaching: false,
        fondamental: true,
      },
      perks: [
        "Discord privé",
        "Accès Fondamental tant que le solde reste à 25 000 KRM",
      ],
    },
  };
  LEVEL_META.ACADEMY = LEVEL_META.FONDAMENTAL;
  LEVEL_META.PRO = LEVEL_META.FONDAMENTAL;
  LEVEL_META.COACHING = LEVEL_META.FONDAMENTAL;

  var TORINVEST_OFFERS = {
    ROBOT: {
      id: "ROBOT",
      name: "Robot Access",
      billing: "month",
      regularPrice: 149,
      promoPrice: 79,
      memberPrice: 79,
      requiredKrmLevel: "PUBLIC",
      requiredKrm: 0,
      stripePaymentLink: "https://buy.stripe.com/eVq14nclt5XV3ka0zFd7q02",
      /** Paiement Stripe temporairement fermé — le bloc offre reste visible. */
      checkoutPaused: true,
      pausedMessage: "En pause actuellement",
      currency: "EUR",
      unitLabel: "/mois",
    },
    FORMATION: {
      id: "FORMATION",
      name: "Formation Trading",
      billing: "year",
      regularPrice: 699,
      promoPrice: 499,
      memberPrice: 499,
      requiredKrmLevel: "PUBLIC",
      requiredKrm: 0,
      stripePaymentLink: "https://buy.stripe.com/aFabJ10CLeurf2S827d7q01",
      currency: "EUR",
      unitLabel: "/an",
      promoStartsAt: "2027-01-01T00:00:00+01:00",
      promoEndsAt: "2027-01-31T23:59:59+01:00",
      promoLabel: "Promo janvier 2027",
    },
  };

  var LEVEL_RANK = { PUBLIC: 0, COMMUNITY: 1, FONDAMENTAL: 2, ACADEMY: 2, PRO: 2, COACHING: 2 };

  function levelRank(key) {
    var r = LEVEL_RANK[key];
    return r == null ? 0 : r;
  }

  function getLevelFromBalance(krmBalance) {
    var bal = Number(krmBalance) || 0;
    if (bal >= TORPASS_LEVELS.FONDAMENTAL) return "FONDAMENTAL";
    if (bal >= TORPASS_LEVELS.COMMUNITY) return "COMMUNITY";
    return "PUBLIC";
  }

  /**
   * Résout le prix affiché / applicable pour une offre.
   * @param {string} offerId ROBOT | FORMATION
   * @param {string|null} torpassLevel niveau wallet (null = visiteur public)
   */
  function currentPricingMode() {
    if (
      global.TORINVEST_OFFERS_CONFIG &&
      global.TORINVEST_OFFERS_CONFIG.PRICING_MODE
    ) {
      return String(global.TORINVEST_OFFERS_CONFIG.PRICING_MODE);
    }
    return PRICING_MODE;
  }

  function isOfferCheckoutPaused(offerId) {
    var offer = TORINVEST_OFFERS[offerId];
    return !!(offer && offer.checkoutPaused);
  }

  function checkoutStripeLink(offer) {
    if (!offer || offer.checkoutPaused) return null;
    return offer.stripePaymentLink || null;
  }

  function pricingNowMs() {
    var forced = global.TORINVEST_OFFERS_NOW;
    if (forced) {
      var parsed = Date.parse(forced);
      if (!Number.isNaN(parsed)) return parsed;
    }
    return Date.now();
  }

  function formationPromoActive(offer, nowMs) {
    if (!offer || offer.id !== "FORMATION") return false;
    var start = Date.parse(offer.promoStartsAt || "");
    var end = Date.parse(offer.promoEndsAt || "");
    if (Number.isNaN(start) || Number.isNaN(end)) return false;
    var t = nowMs == null ? pricingNowMs() : nowMs;
    return t >= start && t <= end;
  }

  function formationPublicPrice(offer) {
    if (formationPromoActive(offer)) {
      return {
        displayPrice: offer.promoPrice,
        compareAtPrice: offer.regularPrice,
        promoActive: true,
      };
    }
    return {
      displayPrice: offer.regularPrice,
      compareAtPrice: null,
      promoActive: false,
    };
  }

  /**
   * Applique pause ou lien Stripe sur un CTA (bouton / lien d’achat).
   * @param {HTMLElement} linkEl
   * @param {object} resolved résultat resolveOfferPrice
   * @param {{ activeLabel?: string }} options activeLabel = libellé quand le paiement est ouvert
   */
  function applyCheckoutLink(linkEl, resolved, options) {
    options = options || {};
    if (!linkEl || !resolved || !resolved.ok) return;
    if (resolved.paused) {
      linkEl.removeAttribute("href");
      linkEl.removeAttribute("target");
      linkEl.removeAttribute("rel");
      linkEl.setAttribute("aria-disabled", "true");
      linkEl.classList.add("checkout-paused");
      linkEl.textContent = resolved.pausedMessage || "En pause actuellement";
      linkEl.style.pointerEvents = "none";
      linkEl.style.opacity = "0.65";
      linkEl.style.cursor = "not-allowed";
      return;
    }
    linkEl.classList.remove("checkout-paused");
    linkEl.removeAttribute("aria-disabled");
    linkEl.style.pointerEvents = "";
    linkEl.style.opacity = "";
    linkEl.style.cursor = "";
    if (options.activeLabel) linkEl.textContent = options.activeLabel;
    if (resolved.stripePaymentLink) {
      linkEl.href = resolved.stripePaymentLink;
      linkEl.target = "_blank";
      linkEl.rel = "noopener";
    }
  }

  function resolveOfferPrice(offerId, torpassLevel) {
    var offer = TORINVEST_OFFERS[offerId];
    if (!offer) {
      return { ok: false, error: "UNKNOWN_OFFER" };
    }
    var mode = currentPricingMode();
    var level = torpassLevel || "PUBLIC";
    var memberOk =
      levelRank(level) >= levelRank(offer.requiredKrmLevel);
    var paused = isOfferCheckoutPaused(offerId);
    var stripeLink = checkoutStripeLink(offer);
    var pausedMessage = offer.pausedMessage || "En pause actuellement";

    if (mode === "PUBLIC_PROMO") {
      var formationPrice =
        offerId === "FORMATION" ? formationPublicPrice(offer) : null;
      return {
        ok: true,
        offerId: offerId,
        mode: mode,
        displayPrice: formationPrice ? formationPrice.displayPrice : offer.promoPrice,
        compareAtPrice: formationPrice
          ? formationPrice.compareAtPrice
          : offer.regularPrice,
        badge:
          formationPrice && formationPrice.promoActive
            ? "PROMO JANVIER 2027 — aucun KRM requis"
            : formationPrice
              ? "Tarif 2027"
              : "OFFRE DE LANCEMENT — aucun KRM requis",
        krmRequiredNow: false,
        memberEligible: memberOk,
        unitLabel: offer.unitLabel,
        paused: paused,
        pausedMessage: pausedMessage,
        stripePaymentLink: stripeLink,
        promoActive: formationPrice ? formationPrice.promoActive : true,
        advantageText:
          formationPrice && formationPrice.promoActive
            ? "Promo janvier 2027 : 499 € au lieu de 699 €. Aucun KRM requis. Seule offre promotionnelle formation de 2027."
            : formationPrice
              ? "Tarif 2027 : 699 €/an. Aucun KRM requis."
              : "Offre de lancement : aucun KRM requis.",
        futureAdvantageText:
          "Les membres TorPass bénéficieront d’avantages spécifiques après la période de lancement.",
        /** Préparé pour MEMBER_PRICING (non activé tant que PUBLIC_PROMO). */
        memberPricingPreview:
          offerId === "ROBOT"
            ? "Tarif membre PRO : " +
              offer.memberPrice +
              " €/mois (≥ " +
              offer.requiredKrm +
              " KRM)."
            : "Tarif membre ACADEMY : " +
              offer.memberPrice +
              " €/an (≥ " +
              offer.requiredKrm +
              " KRM).",
      };
    }

    if (mode === "MEMBER_PRICING") {
      if (memberOk) {
        var memberFormation =
          offerId === "FORMATION" ? formationPublicPrice(offer) : null;
        return {
          ok: true,
          offerId: offerId,
          mode: mode,
          displayPrice: memberFormation
            ? memberFormation.displayPrice
            : offer.memberPrice,
          compareAtPrice: memberFormation
            ? memberFormation.compareAtPrice
            : offer.regularPrice,
          badge: "Tarif membre " + offer.requiredKrmLevel,
          krmRequiredNow: true,
          memberEligible: true,
          unitLabel: offer.unitLabel,
          paused: paused,
          pausedMessage: pausedMessage,
          stripePaymentLink: stripeLink,
          advantageText:
            offerId === "ROBOT"
              ? "Tarif membre PRO : " +
                offer.memberPrice +
                " €/mois — nécessite ≥ " +
                offer.requiredKrm +
                " KRM au moment de l’achat ou du renouvellement."
              : "Tarif membre ACADEMY : " +
                offer.memberPrice +
                " €/an — nécessite ≥ " +
                offer.requiredKrm +
                " KRM au moment de l’achat ou du renouvellement.",
          futureAdvantageText: "",
        };
      }
      return {
        ok: true,
        offerId: offerId,
        mode: mode,
        displayPrice: offer.regularPrice,
        compareAtPrice: null,
        badge: "Tarif public",
        krmRequiredNow: false,
        memberEligible: false,
        unitLabel: offer.unitLabel,
        paused: paused,
        pausedMessage: pausedMessage,
        stripePaymentLink: stripeLink,
        advantageText:
          "Tarif public. Détiens ≥ " +
          offer.requiredKrm +
          " KRM (" +
          offer.requiredKrmLevel +
          ") pour le tarif membre " +
          offer.memberPrice +
          " €" +
          offer.unitLabel +
          " à l’achat / renouvellement.",
        futureAdvantageText: "",
      };
    }

    // REGULAR
    return {
      ok: true,
      offerId: offerId,
      mode: mode,
      displayPrice: offer.regularPrice,
      compareAtPrice: null,
      badge: "Tarif normal",
      krmRequiredNow: false,
      memberEligible: memberOk,
      unitLabel: offer.unitLabel,
      paused: paused,
      pausedMessage: pausedMessage,
      stripePaymentLink: stripeLink,
      advantageText: "Tarif normal. Les avantages TorPass membres ne sont pas actifs (mode REGULAR).",
      futureAdvantageText:
        "Configurer PRICING_MODE = MEMBER_PRICING pour activer les tarifs membres KRM.",
    };
  }

  /**
   * Vérifie l’éligibilité au tarif membre au moment d’un achat / renouvellement.
   * Ne doit PAS servir à révoquer un abonnement déjà payé.
   */
  function canUseMemberPriceAtCheckout(offerId, krmBalance) {
    var offer = TORINVEST_OFFERS[offerId];
    if (!offer) return { ok: false, eligible: false, error: "UNKNOWN_OFFER" };
    var mode = currentPricingMode();
    if (mode === "PUBLIC_PROMO") {
      return {
        ok: true,
        eligible: true,
        krmRequired: false,
        reason: "PUBLIC_PROMO",
        level: getLevelFromBalance(krmBalance),
      };
    }
    if (mode !== "MEMBER_PRICING") {
      return {
        ok: true,
        eligible: false,
        krmRequired: false,
        reason: "MEMBER_PRICING_OFF",
        level: getLevelFromBalance(krmBalance),
      };
    }
    var level = getLevelFromBalance(krmBalance);
    var eligible = levelRank(level) >= levelRank(offer.requiredKrmLevel);
    return {
      ok: true,
      eligible: eligible,
      krmRequired: true,
      reason: eligible ? "MEMBER_OK" : "INSUFFICIENT_KRM",
      level: level,
      requiredKrm: offer.requiredKrm,
      requiredKrmLevel: offer.requiredKrmLevel,
      balance: Number(krmBalance) || 0,
    };
  }

  /**
   * Abonnements € (séparés du niveau KRM).
   * Par défaut NON ABONNÉ — brancher plus tard sur l’API licences.
   * Override localStorage optionnel (tests UX) :
   *   torinvest_sub_formation = "1"
   *   torinvest_sub_robot = "1"
   */
  function readLocalSubFlag(key) {
    try {
      if (typeof global.localStorage === "undefined") return false;
      return global.localStorage.getItem(key) === "1";
    } catch (e) {
      return false;
    }
  }

  function getClientSubscriptions(/* wallet */) {
    return {
      formationActive: readLocalSubFlag("torinvest_sub_formation"),
      robotActive: readLocalSubFlag("torinvest_sub_robot"),
      source: "local_stub",
    };
  }

  global.TORINVEST_OFFERS_CONFIG = {
    PRICING_MODE: PRICING_MODE,
    formationPromoActive: function () {
      return formationPromoActive(TORINVEST_OFFERS.FORMATION);
    },
    TORPASS_LEVELS: TORPASS_LEVELS,
    LEVEL_ORDER: LEVEL_ORDER,
    LEVEL_META: LEVEL_META,
    TORINVEST_OFFERS: TORINVEST_OFFERS,
    getLevelFromBalance: getLevelFromBalance,
    levelRank: levelRank,
    resolveOfferPrice: resolveOfferPrice,
    isOfferCheckoutPaused: isOfferCheckoutPaused,
    applyCheckoutLink: applyCheckoutLink,
    canUseMemberPriceAtCheckout: canUseMemberPriceAtCheckout,
    getClientSubscriptions: getClientSubscriptions,
    DISCLAIMER:
      "Les KRM servent au coaching, à Fondamental à partir de 25 000 KRM détenus, et aux produits qui arriveront. Ils ne paient ni la formation ni le robot.",
    HOLD_VS_SPEND: {
      holdTitle: "DÉTENIR DES KRM",
      holdSubtitle: "= niveau TorPass",
      spendTitle: "DÉPENSER DES KRM",
      spendSubtitle: "= services ponctuels",
    },
    HOW_KRM_WORKS_STEPS: [
      {
        title: "ACHÈTE OU DÉTIENS DES KRM",
        body: "Les KRM s’achètent auprès de la Trésorerie TORINVEST, en USDC. Le marché secondaire n’est pas utilisé pour le moment.",
      },
      {
        title: "DÉBLOQUE TON TORPASS",
        body:
          "100 KRM → Discord privé. 25 000 KRM → accès Fondamental. Les KRM du niveau restent dans ton wallet. Ils ne sont pas consommés. La formation et le robot se paient en euros.",
      },
      {
        title: "UTILISE DES KRM",
        body:
          "Le coaching 1 h se paie 20 000 KRM, ou 25 €. D’autres produits KRM arriveront. La formation et le robot ne se paient pas en KRM.",
      },
    ],
    /** Compat affichage liste simple. */
    HOW_KRM_WORKS: [
      "Achète des KRM auprès de la Trésorerie, en USDC",
      "Débloque Discord à 100 KRM et Fondamental à 25 000 KRM",
      "Paie le coaching en KRM. Formation et robot restent en euros",
    ],
  };
})(typeof window !== "undefined" ? window : global);
