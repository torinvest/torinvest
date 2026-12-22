/**
 * TORINVEST DESK V1 — configuration par défaut.
 * Les fournisseurs restent remplaçables via data/desk/config.json (admin).
 */
"use strict";

const DEPARTMENTS = [
  { id: "overview", num: 1, title: "Overview", status: "v1", blurb: "Cockpit général" },
  { id: "morning", num: 2, title: "Morning Intelligence Report", status: "v1", blurb: "Rapport quotidien 7h Paris" },
  { id: "macro", num: 3, title: "Global Macro Intelligence", status: "partial", blurb: "Indicateurs officiels V1" },
  { id: "liquidity", num: 4, title: "Liquidity Intelligence", status: "partial", blurb: "SOFR, RRP, TGA, bilan Fed" },
  { id: "intermarket", num: 5, title: "Intermarket Intelligence", status: "link", blurb: "Voir Macro Edge" },
  { id: "cbanks", num: 6, title: "Central Banks Monitor", status: "partial", blurb: "Flux Fed / BCE" },
  { id: "news", num: 7, title: "News Intelligence", status: "v1", blurb: "RSS officiels" },
  { id: "calendar", num: 8, title: "Economic Calendar", status: "partial", blurb: "CHRONOS + publications" },
  { id: "catalysts", num: 9, title: "Catalyst Radar", status: "v1", blurb: "Publications Fed, BCE, BEA et CHRONOS" },
  { id: "forex", num: 10, title: "Forex Intelligence", status: "partial", blurb: "Cotations Worker / BCE" },
  { id: "gold", num: 11, title: "Gold Intelligence", status: "partial", blurb: "XAU + drivers FRED" },
  { id: "crypto", num: 12, title: "Crypto Intelligence", status: "partial", blurb: "Worker + CoinGecko" },
  { id: "energy", num: 13, title: "Energy Intelligence", status: "partial", blurb: "WTI / Brent Worker" },
  { id: "scanner", num: 14, title: "Market Scanner", status: "v1", blurb: "Cotations classées par variation" },
  { id: "risk", num: 15, title: "Risk Intelligence", status: "v1", blurb: "Sources, données manquantes, séance" },
  { id: "scenarios", num: 16, title: "Scenario Tracker", status: "v1", blurb: "Scénarios privés et invalidation" },
  { id: "quant", num: 17, title: "Quantitative Research", status: "link", blurb: "Voir Quant Academy" },
  { id: "review", num: 18, title: "Trading Review", status: "v1", blurb: "Plan perso privé" },
  { id: "memory", num: 19, title: "Market Memory", status: "v1", blurb: "Archives rapports + observations" },
  { id: "admin", num: 20, title: "Administration du Desk", status: "v1", blurb: "Supervision" },
];

const WATCHLIST = {
  forex: ["EURUSD", "GBPUSD", "USDJPY", "USDCHF", "USDCAD", "AUDUSD", "NZDUSD", "EURJPY", "GBPJPY", "AUDJPY"],
  metals: ["XAUUSD", "XAGUSD", "COPPER"],
  indices: ["SPX", "NASDAQ", "DOW", "RUSSELL", "DAX", "CAC40", "NIKKEI"],
  energy: ["WTI", "BRENT", "NATGAS", "TTF"],
  crypto: ["BTC", "ETH", "SOL", "TAO", "ONDO", "LINK", "INJ", "HYPE"],
  rates: ["US02Y", "US05Y", "US10Y", "US30Y", "REAL10Y", "T10Y2Y"],
};

const WORKER_MAP = {
  EURUSD: "EURUSD",
  GBPUSD: "GBPUSD",
  USDJPY: "USDJPY",
  USDCHF: "USDCHF",
  USDCAD: "USDCAD",
  AUDUSD: "AUDUSD",
  NZDUSD: "NZDUSD",
  EURJPY: "EURJPY",
  XAUUSD: "XAUUSD",
  XAGUSD: "XAGUSD",
  SPX: "SPX",
  NASDAQ: "NASDAQ",
  DOW: "DOW",
  RUSSELL: "RUSSELL",
  DAX: "DAX",
  CAC40: "FR40",
  NIKKEI: "NIKKEI",
  WTI: "WTI",
  BRENT: "BRENT",
  NATGAS: "GAS",
  BTC: "BTCUSD",
  ETH: "ETHUSD",
  DXY: "DXY",
  VIX: "VIX",
};

const COINGECKO_MAP = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
  TAO: "bittensor",
  ONDO: "ondo-finance",
  LINK: "chainlink",
  INJ: "injective-protocol",
  HYPE: "hyperliquid",
};

const FRED_SERIES = [
  { id: "cpi", series: "CPIAUCSL", label: "CPI US", unit: "index", theme: "inflation" },
  { id: "coreCpi", series: "CPILFESL", label: "CPI core US", unit: "index", theme: "inflation" },
  { id: "pce", series: "PCEPI", label: "PCE", unit: "index", theme: "inflation" },
  { id: "corePce", series: "PCEPILFE", label: "PCE core", unit: "index", theme: "inflation" },
  { id: "unrate", series: "UNRATE", label: "Chômage US", unit: "%", theme: "labor" },
  { id: "payems", series: "PAYEMS", label: "Emploi non-agricole", unit: "milliers", theme: "labor" },
  { id: "gdp", series: "GDP", label: "PIB US nominal", unit: "Md USD", theme: "growth" },
  { id: "fedfunds", series: "FEDFUNDS", label: "Fed Funds", unit: "%", theme: "policy" },
  { id: "walcl", series: "WALCL", label: "Bilan Fed", unit: "M USD", theme: "liquidity" },
  { id: "wresbal", series: "WRESBAL", label: "Réserves bancaires", unit: "M USD", theme: "liquidity" },
  { id: "be10y", series: "T10YIE", label: "Breakeven 10Y", unit: "%", theme: "inflation" },
  { id: "dxyFred", series: "DTWEXBGS", label: "Dollar trade-weighted", unit: "index", theme: "fx" },
  { id: "vixFred", series: "VIXCLS", label: "VIX", unit: "index", theme: "risk" },
];

const PROVIDERS = {
  worker: { enabled: true, label: "Worker TORINVEST /market/blocks", license: "Flux interne existant (TradingView via Worker)" },
  fredCsv: { enabled: true, label: "FRED CSV public", license: "Données FRED — usage avec attribution ; certaines séries ont un copyright source" },
  fredApi: { enabled: true, label: "FRED API (si FRED_API_KEY)", license: "Clé gratuite St. Louis Fed" },
  nyfed: { enabled: true, label: "New York Fed Markets API", license: "API publique NY Fed" },
  treasury: { enabled: true, label: "US Treasury Fiscal Data + courbe des taux", license: "Domaine public US Treasury" },
  ecb: { enabled: true, label: "BCE Data Portal", license: "Réutilisation avec attribution BCE" },
  frankfurter: { enabled: true, label: "Frankfurter (taux BCE)", license: "API publique basée BCE" },
  coingecko: { enabled: true, label: "CoinGecko simple price", license: "Tier gratuit — attribution requise, pas de redistribution brute" },
  rss: { enabled: true, label: "RSS Fed / BCE / BEA", license: "Titres + liens uniquement" },
  yahoo: { enabled: false, label: "Yahoo Finance chart", license: "ToS restrictifs — désactivé par défaut" },
  stooq: { enabled: false, label: "Stooq CSV", license: "Souvent bloqué anti-bot — désactivé" },
  eia: { enabled: true, label: "EIA API stocks pétroliers", license: "Clé gratuite EIA — données publiques" },
  cftc: { enabled: false, label: "CFTC COT", license: "Fichier public, souvent challenge Cloudflare" },
  bls: { enabled: false, label: "BLS", license: "Accès souvent 403 depuis datacenter" },
};

const CACHE_TTL_MS = {
  worker: 2 * 60 * 1000,
  fred: 6 * 60 * 60 * 1000,
  nyfed: 30 * 60 * 1000,
  treasury: 6 * 60 * 60 * 1000,
  ecb: 6 * 60 * 60 * 1000,
  frankfurter: 60 * 60 * 1000,
  coingecko: 5 * 60 * 1000,
  rss: 20 * 60 * 1000,
  eia: 6 * 60 * 60 * 1000,
};

const PHILOSOPHY =
  "Comprendre avant d'intervenir. Le contexte avant la technique. Le processus avant le résultat. La recherche avant la conviction. La gestion du risque avant l'exécution. Outil d'information, de recherche et de pédagogie — pas un conseil d'investissement.";

function defaultConfig() {
  return {
    version: 1,
    watchlist: JSON.parse(JSON.stringify(WATCHLIST)),
    providers: JSON.parse(JSON.stringify(PROVIDERS)),
    extraCrypto: [],
    reportHourParis: 7,
    collectHourParis: 5,
    timezone: "Europe/Paris",
  };
}

module.exports = {
  DEPARTMENTS,
  WATCHLIST,
  WORKER_MAP,
  COINGECKO_MAP,
  FRED_SERIES,
  PROVIDERS,
  CACHE_TTL_MS,
  PHILOSOPHY,
  defaultConfig,
};
