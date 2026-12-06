/**
 * TORINVEST Quant Math — calculs pédagogiques (client + tests Node).
 * Toutes les sorties sont déterministes pour des entrées données.
 */
(function (global) {
  "use strict";

  function assertFinite(n, label) {
    var x = Number(n);
    if (!Number.isFinite(x)) throw new Error("Entrée invalide: " + (label || "valeur"));
    return x;
  }

  /** Rendement simple : (P1 - P0) / P0 */
  function simpleReturn(p0, p1) {
    p0 = assertFinite(p0, "P0");
    p1 = assertFinite(p1, "P1");
    if (p0 === 0) throw new Error("P0 ne peut pas être 0");
    return (p1 - p0) / p0;
  }

  /** Rendement logarithmique : ln(P1/P0) */
  function logReturn(p0, p1) {
    p0 = assertFinite(p0, "P0");
    p1 = assertFinite(p1, "P1");
    if (p0 <= 0 || p1 <= 0) throw new Error("Prix doivent être > 0");
    return Math.log(p1 / p0);
  }

  /** Points de base : ratio * 10000 */
  function toBps(ratio) {
    return assertFinite(ratio, "ratio") * 10000;
  }

  /** Capitalisation composée : FV = PV * (1+r)^n */
  function compoundFutureValue(pv, r, n) {
    pv = assertFinite(pv, "PV");
    r = assertFinite(r, "r");
    n = assertFinite(n, "n");
    if (n < 0) throw new Error("n doit être ≥ 0");
    return pv * Math.pow(1 + r, n);
  }

  /** Valeur actuelle : PV = FV / (1+r)^n */
  function presentValue(fv, r, n) {
    fv = assertFinite(fv, "FV");
    r = assertFinite(r, "r");
    n = assertFinite(n, "n");
    if (1 + r === 0) throw new Error("1+r = 0");
    return fv / Math.pow(1 + r, n);
  }

  function mean(arr) {
    if (!arr || !arr.length) throw new Error("Série vide");
    var s = 0;
    for (var i = 0; i < arr.length; i++) s += assertFinite(arr[i], "x" + i);
    return s / arr.length;
  }

  /** Variance (population si ddof=0, échantillon si ddof=1) */
  function variance(arr, ddof) {
    ddof = ddof === 0 ? 0 : 1;
    var m = mean(arr);
    var s = 0;
    for (var i = 0; i < arr.length; i++) {
      var d = arr[i] - m;
      s += d * d;
    }
    var den = arr.length - ddof;
    if (den <= 0) throw new Error("Pas assez d'observations");
    return s / den;
  }

  function stdDev(arr, ddof) {
    return Math.sqrt(variance(arr, ddof));
  }

  /** Volatilité annualisée à partir de rendements périodiques (ex. periodsPerYear=252) */
  function annualizedVol(returns, periodsPerYear) {
    periodsPerYear = assertFinite(periodsPerYear || 252, "periods");
    return stdDev(returns, 1) * Math.sqrt(periodsPerYear);
  }

  function zScore(x, mu, sigma) {
    x = assertFinite(x, "x");
    mu = assertFinite(mu, "μ");
    sigma = assertFinite(sigma, "σ");
    if (sigma === 0) throw new Error("σ ne peut pas être 0");
    return (x - mu) / sigma;
  }

  function pearsonCorrelation(xs, ys) {
    if (!xs || !ys || xs.length !== ys.length || xs.length < 2) {
      throw new Error("Séries invalides pour corrélation");
    }
    var mx = mean(xs);
    var my = mean(ys);
    var num = 0;
    var dx = 0;
    var dy = 0;
    for (var i = 0; i < xs.length; i++) {
      var a = assertFinite(xs[i]) - mx;
      var b = assertFinite(ys[i]) - my;
      num += a * b;
      dx += a * a;
      dy += b * b;
    }
    if (dx === 0 || dy === 0) throw new Error("Variance nulle");
    return num / Math.sqrt(dx * dy);
  }

  /** Espérance trading : p*W - (1-p)*L - costs (montants positifs W,L,costs) */
  function tradingExpectation(winrate, winAmount, lossAmount, costs) {
    var p = assertFinite(winrate, "winrate");
    var w = assertFinite(winAmount, "win");
    var l = assertFinite(lossAmount, "loss");
    var c = assertFinite(costs || 0, "costs");
    if (p < 0 || p > 1) throw new Error("winrate ∈ [0,1]");
    return p * w - (1 - p) * l - c;
  }

  /** Fraction Kelly classique : f* = p/a - (1-p)/b  avec b=gain unitaire, a=perte unitaire */
  function kellyFraction(p, b, a) {
    p = assertFinite(p, "p");
    b = assertFinite(b == null ? 1 : b, "b");
    a = assertFinite(a == null ? 1 : a, "a");
    if (p < 0 || p > 1) throw new Error("p ∈ [0,1]");
    if (a <= 0 || b <= 0) throw new Error("a et b > 0");
    return p / a - (1 - p) / b;
  }

  /** Position size : riskCash / (entry - stop) en unités de prix (long) */
  function positionSize(riskCash, entry, stop) {
    riskCash = assertFinite(riskCash, "risk");
    entry = assertFinite(entry, "entry");
    stop = assertFinite(stop, "stop");
    var dist = Math.abs(entry - stop);
    if (dist === 0) throw new Error("entry = stop");
    return riskCash / dist;
  }

  /** Sharpe simple annualisé (rf optionnel) */
  function sharpe(returns, rfPerPeriod, periodsPerYear) {
    periodsPerYear = assertFinite(periodsPerYear || 252, "periods");
    rfPerPeriod = assertFinite(rfPerPeriod || 0, "rf");
    var excess = returns.map(function (r) {
      return assertFinite(r) - rfPerPeriod;
    });
    var s = stdDev(excess, 1);
    if (s === 0) throw new Error("σ = 0");
    return (mean(excess) / s) * Math.sqrt(periodsPerYear);
  }

  /** RNG déterministe (mulberry32) */
  function mulberry32(seed) {
    var a = (assertFinite(seed, "seed") | 0) >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Monte-Carlo : N trajectoires de n pas, drift μ, vol σ, seed */
  function monteCarloPaths(nPaths, nSteps, mu, sigma, seed) {
    nPaths = Math.max(1, Math.floor(assertFinite(nPaths, "nPaths")));
    nSteps = Math.max(1, Math.floor(assertFinite(nSteps, "nSteps")));
    mu = assertFinite(mu, "μ");
    sigma = assertFinite(sigma, "σ");
    var rand = mulberry32(seed == null ? 42 : seed);
    var paths = [];
    for (var i = 0; i < nPaths; i++) {
      var path = [1];
      for (var t = 0; t < nSteps; t++) {
        // Box-Muller
        var u = Math.max(1e-12, rand());
        var v = Math.max(1e-12, rand());
        var z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        var last = path[path.length - 1];
        path.push(last * Math.exp((mu - 0.5 * sigma * sigma) + sigma * z));
      }
      paths.push(path);
    }
    return paths;
  }

  /** Duration de Macaulay approx. obligation à coupon fixe annuel (simplifié pédagogique) */
  function macaulayDuration(couponRate, ytm, years, face) {
    couponRate = assertFinite(couponRate, "c");
    ytm = assertFinite(ytm, "y");
    years = Math.floor(assertFinite(years, "n"));
    face = assertFinite(face == null ? 100 : face, "face");
    if (years < 1) throw new Error("n ≥ 1");
    var c = couponRate * face;
    var price = 0;
    var weighted = 0;
    for (var t = 1; t <= years; t++) {
      var cf = t === years ? c + face : c;
      var df = cf / Math.pow(1 + ytm, t);
      price += df;
      weighted += t * df;
    }
    return { duration: weighted / price, price: price };
  }

  /** Black-Scholes call (européen) — d1, d2 via approx. N(x) */
  function normCdf(x) {
    x = assertFinite(x);
    var t = 1 / (1 + 0.2316419 * Math.abs(x));
    var d = 0.3989422804014327 * Math.exp((-x * x) / 2);
    var p =
      d *
      t *
      (0.3193815 +
        t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }

  function blackScholesCall(S, K, T, r, sigma) {
    S = assertFinite(S, "S");
    K = assertFinite(K, "K");
    T = assertFinite(T, "T");
    r = assertFinite(r, "r");
    sigma = assertFinite(sigma, "σ");
    if (S <= 0 || K <= 0 || T <= 0 || sigma <= 0) throw new Error("Paramètres BS invalides");
    var d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    var d2 = d1 - sigma * Math.sqrt(T);
    var call = S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d2);
    var delta = normCdf(d1);
    var gamma = Math.exp((-d1 * d1) / 2) / (S * sigma * Math.sqrt(2 * Math.PI * T));
    var vega = S * Math.exp((-d1 * d1) / 2) * Math.sqrt(T) / Math.sqrt(2 * Math.PI);
    var theta =
      (-(S * Math.exp((-d1 * d1) / 2) * sigma) / (2 * Math.sqrt(2 * Math.PI * T)) -
        r * K * Math.exp(-r * T) * normCdf(d2));
    return { call: call, delta: delta, gamma: gamma, vega: vega, theta: theta, d1: d1, d2: d2 };
  }

  var QuantMath = {
    simpleReturn: simpleReturn,
    logReturn: logReturn,
    toBps: toBps,
    compoundFutureValue: compoundFutureValue,
    presentValue: presentValue,
    mean: mean,
    variance: variance,
    stdDev: stdDev,
    annualizedVol: annualizedVol,
    zScore: zScore,
    pearsonCorrelation: pearsonCorrelation,
    tradingExpectation: tradingExpectation,
    kellyFraction: kellyFraction,
    positionSize: positionSize,
    sharpe: sharpe,
    mulberry32: mulberry32,
    monteCarloPaths: monteCarloPaths,
    macaulayDuration: macaulayDuration,
    blackScholesCall: blackScholesCall,
    normCdf: normCdf,
  };

  global.QuantMath = QuantMath;
  if (typeof module !== "undefined" && module.exports) module.exports = QuantMath;
})(typeof window !== "undefined" ? window : global);
