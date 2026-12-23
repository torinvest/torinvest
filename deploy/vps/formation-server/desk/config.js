/**
 * TORINVEST DESK V1 — configuration par défaut.
 * Les fournisseurs restent remplaçables via data/desk/config.json (admin).
 */
"use strict";

const DEPARTMENTS = [
  { id: "overview", num: 1, title: "Aujourd’hui", status: "v1", blurb: "Le décor du jour, en clair" },
  { id: "morning", num: 2, title: "Rapport du matin", status: "v1", blurb: "La lecture de 7h, pour un élève" },
  { id: "macro", num: 3, title: "Macro", status: "partial", blurb: "Prix, emploi, croissance, taux directeur" },
  { id: "liquidity", num: 4, title: "Liquidité", status: "partial", blurb: "L’argent disponible dans le système dollar" },
  { id: "intermarket", num: 5, title: "Entre marchés", status: "link", blurb: "Or, dollar, taux : les liens" },
  { id: "cbanks", num: 6, title: "Banques centrales", status: "partial", blurb: "Ce que la Fed et la BCE ont publié" },
  { id: "news", num: 7, title: "Actualités", status: "v1", blurb: "Titres officiels, avec la source" },
  { id: "calendar", num: 8, title: "Calendrier", status: "partial", blurb: "Les rendez-vous déjà connus" },
  { id: "catalysts", num: 9, title: "Publications", status: "v1", blurb: "Fed, BCE, BEA et calendrier" },
  { id: "forex", num: 10, title: "Devises", status: "partial", blurb: "Les grandes paires, sans signal" },
  { id: "gold", num: 11, title: "Or", status: "partial", blurb: "Le cours de l’or, lu avec le dollar et les taux" },
  { id: "crypto", num: 12, title: "Crypto", status: "partial", blurb: "Les cours crypto collectés" },
  { id: "energy", num: 13, title: "Énergie", status: "partial", blurb: "Pétrole et stocks officiels" },
  { id: "scanner", num: 14, title: "Ce qui a bougé", status: "v1", blurb: "Les plus fortes variations collectées" },
  { id: "risk", num: 15, title: "Ce qui manque", status: "v1", blurb: "Séance, fraîcheur, données absentes" },
  { id: "scenarios", num: 16, title: "Mes scénarios", status: "v1", blurb: "Une hypothèse, et ce qui l’invalide" },
  { id: "quant", num: 17, title: "Quant", status: "link", blurb: "Le cours Quant Academy" },
  { id: "review", num: 18, title: "Mon plan", status: "v1", blurb: "Notes privées, pas un ordre" },
  { id: "memory", num: 19, title: "Archives", status: "v1", blurb: "Les rapports déjà publiés" },
  { id: "admin", num: 20, title: "Administration", status: "v1", blurb: "Réservé à l’équipe" },
  { id: "regimes", num: 21, title: "Régimes économiques", status: "v1", blurb: "Japon d’abord, sans certitude" },
  { id: "policy", num: 22, title: "Politiques économiques", status: "v1", blurb: "Banque centrale et budget, séparés" },
  { id: "flows", num: 23, title: "Flux de capitaux mondiaux", status: "v1", blurb: "Flux et encours, sans les confondre" },
  { id: "systemic", num: 24, title: "Risques systémiques", status: "v1", blurb: "Scores seulement s’ils sont calculables" },
  { id: "institutions", num: 25, title: "Observatoire institutionnel", status: "v1", blurb: "Publications officielles, avec la source" },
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
