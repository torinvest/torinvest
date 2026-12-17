/**
 * TORINVEST — Client module coaching / packs KRM.
 * Aucune private key. Solde = RPC uniquement. Ventes bloquées si kill-switch OFF.
 */
(function (global) {
  "use strict";

  var API = "/api/krm-coaching.php";
  var KRM = global.TORINVEST_KRM || {};

  function apiPost(payload) {
    return fetch(API, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload || {}),
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) {
          var err = new Error((data && data.error) || "HTTP_" + res.status);
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  function getPhantom() {
    var p = global.solana;
    if (p && p.isPhantom) return p;
    if (global.phantom && global.phantom.solana) return global.phantom.solana;
    return null;
  }

  function connectPhantom() {
    var provider = getPhantom();
    if (!provider) {
      return Promise.reject(new Error("PHANTOM_MISSING"));
    }
    return provider.connect().then(function (res) {
      var pk = res && res.publicKey ? res.publicKey.toString() : provider.publicKey && provider.publicKey.toString();
      if (!pk) throw new Error("WALLET_MISSING");
      if (KRM.isReserveWallet && KRM.isReserveWallet(pk)) {
        throw new Error("RESERVE_FORBIDDEN");
      }
      return pk;
    });
  }

  function assertSalesEnabled(serverConfig) {
    var serverOn = serverConfig && serverConfig.salesEnabled === true;
    var clientOn = KRM.isCommerceSalesEnabled && KRM.isCommerceSalesEnabled();
    if (!serverOn || !clientOn) {
      throw new Error("SALES_DISABLED");
    }
  }

  function loadConfig() {
    return apiPost({ action: "config" }).then(function (data) {
      return data.config || {};
    });
  }

  function loadCatalog() {
    return apiPost({ action: "catalog" });
  }

  function myHistory() {
    return apiPost({ action: "my_history" });
  }

  function createStripeOrder(serviceId) {
    return loadConfig().then(function (cfg) {
      // Stripe Test autorisé même si ventes on-chain OFF
      var stripeOk = cfg && (cfg.salesEnabled === true || cfg.stripeTestAllowed !== false);
      if (!stripeOk) {
        throw new Error("SALES_DISABLED");
      }
      return apiPost({ action: "create_stripe_order", serviceId: serviceId || "coaching_1h" });
    });
  }

  function createPackOrder(packKrm, clientWallet) {
    return loadConfig().then(function (cfg) {
      assertSalesEnabled(cfg);
      return apiPost({
        action: "create_pack_order",
        packKrm: packKrm,
        clientWallet: clientWallet,
      });
    });
  }

  function createCoachingKrmOrder(clientWallet, serviceId) {
    return loadConfig().then(function (cfg) {
      assertSalesEnabled(cfg);
      return apiPost({
        action: "create_coaching_krm_order",
        clientWallet: clientWallet,
        serviceId: serviceId || "coaching_1h",
      });
    });
  }

  function confirmUsdc(orderId, signature) {
    return apiPost({ action: "confirm_usdc", orderId: orderId, signature: signature });
  }

  function confirmCoachingPay(orderId, signature) {
    return apiPost({
      action: "confirm_coaching_pay",
      orderId: orderId,
      signature: signature,
    });
  }

  /**
   * Lit le solde SPL via le proxy RPC existant si disponible.
   * Ne jamais inventer un solde à partir de la DB.
   */
  function fetchOnChainKrmBalance(ownerPubkey) {
    var rpc = global.TorinvestSolanaRpc;
    var mint = (KRM.RAYDIUM_CONFIG && KRM.RAYDIUM_CONFIG.krmMint) || KRM.KRM_MINT;
    if (!rpc || typeof rpc.getTokenBalance !== "function") {
      return Promise.resolve({
        ok: false,
        source: "none",
        note: "RPC client indisponible — brancher Phantom ou le proxy solana-rpc.",
        balanceRaw: null,
        balanceUi: null,
        mint: mint,
        owner: ownerPubkey,
      });
    }
    return rpc.getTokenBalance(ownerPubkey, mint).then(function (bal) {
      return {
        ok: true,
        source: "rpc",
        balanceRaw: bal && bal.amount != null ? String(bal.amount) : null,
        balanceUi: bal && bal.uiAmount != null ? bal.uiAmount : null,
        mint: mint,
        owner: ownerPubkey,
      };
    });
  }

  global.TorinvestKrmCoaching = {
    apiPost: apiPost,
    connectPhantom: connectPhantom,
    loadConfig: loadConfig,
    loadCatalog: loadCatalog,
    myHistory: myHistory,
    createStripeOrder: createStripeOrder,
    createPackOrder: createPackOrder,
    createCoachingKrmOrder: createCoachingKrmOrder,
    confirmUsdc: confirmUsdc,
    confirmCoachingPay: confirmCoachingPay,
    fetchOnChainKrmBalance: fetchOnChainKrmBalance,
    solscanUrl: function (sig, network) {
      if (KRM.solscanTxUrl) return KRM.solscanTxUrl(sig, network || "devnet");
      return "https://solscan.io/tx/" + encodeURIComponent(sig || "") + "?cluster=devnet";
    },
  };
})(typeof window !== "undefined" ? window : global);
