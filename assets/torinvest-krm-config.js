/**
 * TORINVEST — Configuration centralisée KRM Economy
 * -------------------------------------------------
 * Modifier ici UNIQUEMENT :
 * - KRM_SERVICES_TREASURY (pubkey qui reçoit les paiements TorPass 50/100)
 * - KRM_WALLETS (Treasury USDC / Coaching / Reserve — commerce)
 * - KRM_SERVICES (noms + montants pédagogiques)
 * - RAYDIUM_CONFIG (mint / pool / liens d’achat)
 * - KRM_COMMERCE (kill-switch, packs, coaching)
 *
 * Aucune private key. Aucune seed. Aucune adresse inventée.
 * Tant que KRM_SERVICES_TREASURY === "", les paiements TorPass on-chain sont désactivés.
 * Miroir client : la vérité reste l’API radar (kill-switch config.local).
 */
(function (global) {
  "use strict";

  var KRM_DECIMALS = 6;

  var KRM_SERVICES = {
    trade_idea_review: {
      name: "Revue pédagogique d'une idée de trade",
      amountKrm: 50,
    },
    trade_debrief: {
      name: "Débrief pédagogique d'un trade",
      amountKrm: 100,
    },
  };

  /**
   * Wallet destinataire des services TorPass 50/100 (PUBLIC KEY uniquement).
   * Aligné sur le wallet COACHING (prestations), pas la trésorerie USDC.
   * Renseigner aussi api/config.local.php → krm_services_treasury
   */
  var KRM_SERVICES_TREASURY = "HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs";

  /**
   * Wallets opérationnels Mainnet (référence documentation).
   * Commerce réel piloté côté serveur (kill-switch + network).
   * La Réserve ne doit jamais être destinataire d’un flux commercial.
   */
  var KRM_WALLETS = {
    treasury: "BibPz3JdqhK8APV2zMMVX9H98scLiKmXJGNAgk3AtCwu",
    coaching: "HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs",
    reserve: "52nk3AN5hecfEodtgyRk5NF5bKkmxVubdAvqK1nA54ZK",
  };

  /**
   * Commerce coaching / packs — miroir client (la vérité = API + config.local).
   * Activer aussi krm_commerce_sales_enabled + network=mainnet sur le radar.
   */
  var KRM_COMMERCE = {
    salesEnabled: true,
    network: "mainnet",
    coachingServiceId: "coaching_1h",
    coachingPriceKrm: 20000,
    coachingPriceEurCents: 2500,
    rewardDefaultKrm: 5000,
    packs: [5000, 10000, 15000, 20000],
  };

  /**
   * Marché officiel KRM (Solana Mainnet) — source unique des adresses.
   * Ne pas dupliquer ailleurs.
   */
  var RAYDIUM_CONFIG = {
    network: "mainnet",
    krmMint: "Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA",
    usdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    poolId: "BLXPTAFedmjRHKrkZp42pd6vUs4gTR8sLGJFStNR7iWZ",
    marketLabel: "Raydium KRM / USDC",
  };

  /** Swap Raydium prérempli USDC → KRM (pool TORINVEST). */
  var KRM_POOL_URL =
    "https://raydium.io/swap/?inputMint=" +
    RAYDIUM_CONFIG.usdcMint +
    "&outputMint=" +
    RAYDIUM_CONFIG.krmMint;

  /** Lien secondaire Jupiter (fallback / alternative). */
  var KRM_BUY_URL =
    "https://jup.ag/swap/SOL-" + RAYDIUM_CONFIG.krmMint;

  /** URL principale « Acheter des KRM » → Raydium. */
  var KRM_BUY_PRIMARY_URL = KRM_POOL_URL;

  var KRM_BETA_LIQUIDITY_NOTE =
    "KRM Economy est actuellement en phase BETA. La liquidité du marché est limitée et le prix peut varier fortement lors d’un achat ou d’une vente.";

  function amountKrmToRaw(amountKrm) {
    var n = Number(amountKrm);
    if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
      throw new Error("Montant KRM invalide (entier UI requis) : " + amountKrm);
    }
    return BigInt(n) * 10n ** BigInt(KRM_DECIMALS);
  }

  function rawToAmountKrm(raw) {
    var r = typeof raw === "bigint" ? raw : BigInt(raw);
    var base = 10n ** BigInt(KRM_DECIMALS);
    var whole = r / base;
    var frac = r % base;
    if (frac === 0n) return Number(whole);
    var fracStr = frac.toString().padStart(KRM_DECIMALS, "0").replace(/0+$/, "");
    return Number(whole.toString() + "." + fracStr);
  }

  global.TORINVEST_KRM = {
    KRM_MINT: RAYDIUM_CONFIG.krmMint,
    KRM_DECIMALS: KRM_DECIMALS,
    /** Public key destinataire TorPass 50/100 — modifier ici (jamais de private key). */
    KRM_SERVICES_TREASURY: KRM_SERVICES_TREASURY,
    KRM_WALLETS: KRM_WALLETS,
    KRM_COMMERCE: KRM_COMMERCE,
    KRM_SERVICES: KRM_SERVICES,
    RAYDIUM_CONFIG: RAYDIUM_CONFIG,
    KRM_BUY_URL: KRM_BUY_URL,
    KRM_POOL_URL: KRM_POOL_URL,
    KRM_BUY_PRIMARY_URL: KRM_BUY_PRIMARY_URL,
    KRM_BETA_LIQUIDITY_NOTE: KRM_BETA_LIQUIDITY_NOTE,
    TOKEN_PROGRAM_ID: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    ASSOCIATED_TOKEN_PROGRAM_ID: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
    EXPLORER_TX_BASE: "https://explorer.solana.com/tx/",
    SOLSCAN_TX_BASE: "https://solscan.io/tx/",
    amountKrmToRaw: amountKrmToRaw,
    rawToAmountKrm: rawToAmountKrm,
    isTreasuryConfigured: function () {
      var t = global.TORINVEST_KRM.KRM_SERVICES_TREASURY;
      return typeof t === "string" && t.trim() !== "";
    },
    isCommerceSalesEnabled: function () {
      return !!(global.TORINVEST_KRM.KRM_COMMERCE && global.TORINVEST_KRM.KRM_COMMERCE.salesEnabled);
    },
    isReserveWallet: function (pubkey) {
      var r = (KRM_WALLETS && KRM_WALLETS.reserve) || "";
      return !!pubkey && r !== "" && String(pubkey) === String(r);
    },
    getService: function (serviceId) {
      return KRM_SERVICES[serviceId] || null;
    },
    listServices: function () {
      return Object.keys(KRM_SERVICES).map(function (id) {
        var s = KRM_SERVICES[id];
        return {
          id: id,
          name: s.name,
          amountKrm: s.amountKrm,
          amountRaw: amountKrmToRaw(s.amountKrm).toString(),
        };
      });
    },
    getRaydiumSwapUrl: function () {
      return global.TORINVEST_KRM.KRM_BUY_PRIMARY_URL || KRM_POOL_URL;
    },
    solscanTxUrl: function (sig, cluster) {
      var base = global.TORINVEST_KRM.SOLSCAN_TX_BASE || "https://solscan.io/tx/";
      var q = cluster === "devnet" ? "?cluster=devnet" : "";
      return base + encodeURIComponent(sig || "") + q;
    },
  };
})(typeof window !== "undefined" ? window : global);
