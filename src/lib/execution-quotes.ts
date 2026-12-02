export type ExecutionQuote = {
  symbol: string;
  price: number;
  source: "binance_trade" | "coinbase_trade" | "yahoo_regular_market";
  reference: string;
  observedAt: string;
};

/** Provider event time, never the HTTP request time, is the execution evidence. */
export function validateProviderQuote(quote: ExecutionQuote, earliest?: string, now = Date.now()) {
  const observed = Date.parse(quote.observedAt);
  const expiry = earliest ? Date.parse(earliest) : null;
  if (!Number.isFinite(quote.price) || quote.price <= 0 || !quote.reference || !Number.isFinite(observed) || observed > now + 5000) {
    throw new Error("Verifiable execution price unavailable; reconciliation required.");
  }
  if (expiry != null ? !Number.isFinite(expiry) || observed < expiry || observed > expiry + 60_000 : observed < now - 60_000) {
    throw new Error("Execution price timestamp unavailable; reconciliation required.");
  }
  return quote;
}