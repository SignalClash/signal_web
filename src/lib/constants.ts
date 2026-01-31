export const NETWORK = "testnet" as const;

// Published on 2026-01-31 (UTC) via `sui client publish`.
export const PACKAGE_ID =
  "0xa63b5c36d03c043eba71327582c62c56942758c5f0dad3a75e7ffdef2641a77e";
export const MODULE = "micro_prediction_market";

export const CLOCK_ID = "0x6";

export const MARKET_TYPE = `${PACKAGE_ID}::${MODULE}::Market`;
export const ROUND_TYPE = `${PACKAGE_ID}::${MODULE}::Round`;
export const BET_TICKET_TYPE = `${PACKAGE_ID}::${MODULE}::BetTicket`;

// Common Pyth Price Feed Object IDs for Sui Testnet
export const PYTH_FEEDS = [
  {
    label: "BTC/USD",
    value: "0xf9c0172ba10dfa4d19088d94f5bf61d3b54d5bd7483a322a982e1373ee8ea31b",
  },
  {
    label: "ETH/USD",
    value: "0xca80ba6dc32e08d06f1aa886011eed1d77c77be9eb761cc10d72b7d0a2fd57a6",
  },
  {
    label: "SUI/USD",
    value: "0x50c67b3fd225db8912a424dd4baed60ffdde625ed2feaaf283724f9608fea266",
  },
];
