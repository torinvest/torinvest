/**
 * TORINVEST — Client module coaching / packs KRM.
 * Aucune private key. Solde = RPC uniquement.
 * Stripe Test OK si autorisé. On-chain bloqué si kill-switch OFF.
 */
(function (global) {
  "use strict";

  var API = "/api/krm-coaching.php";
  var KRM = global.TORINVEST_KRM || {};

  function apiUrl() {
    if (global.TORINVEST_PHP && typeof global.TORINVEST_PHP.url === "function") {
      return global.TORINVEST_PHP.url(API);
    }
    return API;
  }

  function apiPost(payload) {
    return fetch(apiUrl(), {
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
    var Pay = global.TorinvestKrmPay;
    if (Pay && typeof Pay.getProvider === "function") {
      return Pay.getProvider();
    }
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
      var pk =
        res && res.publicKey
          ? res.publicKey.toString()
          : provider.publicKey && provider.publicKey.toString();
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
      var stripeOk = cfg && (cfg.salesEnabled === true || cfg.stripeTestAllowed !== false);
      if (!stripeOk) throw new Error("SALES_DISABLED");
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

  function requireWeb3() {
    if (!global.solanaWeb3) {
      throw new Error("SOLANA_WEB3_MISSING");
    }
    return global.solanaWeb3;
  }

  function requirePayHelpers() {
    var Pay = global.TorinvestKrmPay;
    if (!Pay || typeof Pay.deriveAta !== "function" || typeof Pay.transferCheckedData !== "function") {
      throw new Error("KRM_PAY_HELPERS_MISSING");
    }
    return Pay;
  }

  function requireSolanaRpc() {
    var S = global.TorinvestSolana;
    if (!S) throw new Error("SOLANA_RPC_MISSING");
    return S;
  }

  /**
   * TransferChecked SPL générique (USDC ou KRM) → destinataire (owner).
   */
  async function executeSplTransfer(opts) {
    var web3 = requireWeb3();
    var Pay = requirePayHelpers();
    var S = requireSolanaRpc();
    var provider = getPhantom();
    if (!provider) throw new Error("WALLET_NOT_CONNECTED");

    var mintStr = String(opts.mint || "");
    var destOwnerStr = String(opts.destinationOwner || "");
    var payerStr = String(opts.payer || "");
    var amountRaw = BigInt(String(opts.amountRaw || "0"));
    var decimals = Number(opts.decimals != null ? opts.decimals : 6);

    if (!mintStr || !destOwnerStr || !payerStr || amountRaw <= 0n) {
      throw new Error("MISSING_TRANSFER_FIELDS");
    }
    if (KRM.isReserveWallet && KRM.isReserveWallet(destOwnerStr)) {
      throw new Error("RESERVE_FORBIDDEN");
    }

    var mint = new web3.PublicKey(mintStr);
    var payer = new web3.PublicKey(payerStr);
    var destOwner = new web3.PublicKey(destOwnerStr);
    var sourceAta = Pay.deriveAta(mint, payer);
    var destAta = Pay.deriveAta(mint, destOwner);

    var bal = await S.readMintBalanceRaw(payerStr, mintStr);
    if (bal.raw < amountRaw) {
      var err = new Error("INSUFFICIENT_BALANCE");
      err.raw = String(bal.raw);
      err.need = String(amountRaw);
      throw err;
    }

    var ixs = [];
    var destInfo = await S.getAccountInfo(destAta.toString());
    if (!(destInfo && destInfo.value)) {
      // CreateIdempotent ATA destinataire (payé par le client)
      ixs.push(
        new web3.TransactionInstruction({
          programId: new web3.PublicKey(KRM.ASSOCIATED_TOKEN_PROGRAM_ID),
          keys: [
            { pubkey: payer, isSigner: true, isWritable: true },
            { pubkey: destAta, isSigner: false, isWritable: true },
            { pubkey: destOwner, isSigner: false, isWritable: false },
            { pubkey: mint, isSigner: false, isWritable: false },
            { pubkey: web3.SystemProgram.programId, isSigner: false, isWritable: false },
            { pubkey: new web3.PublicKey(KRM.TOKEN_PROGRAM_ID), isSigner: false, isWritable: false },
          ],
          data: new Uint8Array([1]),
        })
      );
    }

    ixs.push(
      new web3.TransactionInstruction({
        programId: new web3.PublicKey(KRM.TOKEN_PROGRAM_ID),
        keys: [
          { pubkey: sourceAta, isSigner: false, isWritable: true },
          { pubkey: mint, isSigner: false, isWritable: false },
          { pubkey: destAta, isSigner: false, isWritable: true },
          { pubkey: payer, isSigner: true, isWritable: false },
        ],
        data: Pay.transferCheckedData(amountRaw, decimals),
      })
    );

    var bh = await S.getLatestBlockhash("confirmed");
    var blockhash =
      (bh && bh.value && bh.value.blockhash) || (bh && bh.blockhash) || null;
    if (!blockhash) throw new Error("BLOCKHASH_MISSING");

    var tx = new web3.Transaction();
    tx.feePayer = payer;
    tx.recentBlockhash = blockhash;
    ixs.forEach(function (ix) {
      tx.add(ix);
    });

    var sendResult;
    try {
      sendResult = await provider.signAndSendTransaction(tx);
    } catch (signErr) {
      var msg = (signErr && signErr.message) || String(signErr);
      if ((signErr && signErr.code === 4001) || /reject|refus|denied|cancel/i.test(msg)) {
        throw new Error("USER_REJECTED");
      }
      throw signErr;
    }

    var signature =
      typeof sendResult === "string"
        ? sendResult
        : sendResult && (sendResult.signature || sendResult);
    if (!signature) throw new Error("NO_SIGNATURE");

    for (var attempt = 0; attempt < 30; attempt++) {
      try {
        var st = await S.getSignatureStatuses([signature]);
        var value = st && st.value && st.value[0];
        if (
          value &&
          (value.confirmationStatus === "confirmed" || value.confirmationStatus === "finalized")
        ) {
          if (value.err) throw new Error("TX_FAILED_ONCHAIN");
          break;
        }
      } catch (e) {
        if (String(e.message) === "TX_FAILED_ONCHAIN") throw e;
      }
      await new Promise(function (r) {
        setTimeout(r, 800);
      });
    }

    return { signature: signature, amountRaw: String(amountRaw), mint: mintStr, destinationOwner: destOwnerStr };
  }

  /** Pack USDC → Treasury puis confirm serveur (+ disbursement manuel). */
  function buyPackWithPhantom(packKrm, clientWallet) {
    return createPackOrder(packKrm, clientWallet).then(function (created) {
      return executeSplTransfer({
        mint: created.mint,
        destinationOwner: created.payTo,
        payer: clientWallet,
        amountRaw: created.amountRaw,
        decimals: 6,
      }).then(function (tx) {
        return confirmUsdc(created.order.id, tx.signature).then(function (confirmed) {
          return {
            order: confirmed.order || created.order,
            signature: tx.signature,
            pendingDisbursement: confirmed.pendingDisbursement || null,
            verification: confirmed.verification || null,
          };
        });
      });
    });
  }

  /** Paiement coaching KRM → wallet Coaching puis confirm (+ reward si promo). */
  function payCoachingWithPhantom(clientWallet, serviceId) {
    return createCoachingKrmOrder(clientWallet, serviceId).then(function (created) {
      return executeSplTransfer({
        mint: created.mint,
        destinationOwner: created.payTo,
        payer: clientWallet,
        amountRaw: created.amountRaw,
        decimals: 6,
      }).then(function (tx) {
        return confirmCoachingPay(created.order.id, tx.signature).then(function (confirmed) {
          return {
            order: confirmed.order || created.order,
            signature: tx.signature,
            reward: confirmed.reward || null,
            pendingDisbursement: confirmed.pendingDisbursement || null,
          };
        });
      });
    });
  }

  function fetchOnChainKrmBalance(ownerPubkey) {
    var S = global.TorinvestSolana;
    var mint = (KRM.RAYDIUM_CONFIG && KRM.RAYDIUM_CONFIG.krmMint) || KRM.KRM_MINT;
    if (!S || typeof S.readMintBalanceRaw !== "function") {
      return Promise.resolve({
        ok: false,
        source: "none",
        note: "RPC client indisponible",
        balanceRaw: null,
        balanceUi: null,
        mint: mint,
        owner: ownerPubkey,
      });
    }
    return S.readMintBalanceRaw(ownerPubkey, mint).then(function (bal) {
      var raw = bal && bal.raw != null ? BigInt(String(bal.raw)) : null;
      var ui = null;
      if (raw != null && KRM.rawToAmountKrm) {
        try {
          ui = KRM.rawToAmountKrm(raw);
        } catch (e) {
          ui = null;
        }
      }
      return {
        ok: true,
        source: "rpc",
        balanceRaw: raw != null ? String(raw) : null,
        balanceUi: ui,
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
    executeSplTransfer: executeSplTransfer,
    buyPackWithPhantom: buyPackWithPhantom,
    payCoachingWithPhantom: payCoachingWithPhantom,
    fetchOnChainKrmBalance: fetchOnChainKrmBalance,
    solscanUrl: function (sig, network) {
      if (KRM.solscanTxUrl) return KRM.solscanTxUrl(sig, network || "devnet");
      var q = network === "mainnet" ? "" : "?cluster=devnet";
      return "https://solscan.io/tx/" + encodeURIComponent(sig || "") + q;
    },
  };
})(typeof window !== "undefined" ? window : global);
