import { netProfit } from "./costs";

// Most you should lose on one trade, as a share of your money, and the most to put in one stock.
export const DEFAULT_RISK_PCT = 2;
export const MAX_POSITION_PCT = 10;

export type PositionSize = {
  shares: number; amount: number; lossAtStop: number; lossPct: number;
  capped: boolean; // the stop allowed more, but the one-stock limit cut it down
  riskShares: number; // shares the stop-loss rule alone would allow
};

// Shares to buy so a stop-loss exit loses about `riskPct` of capital after fees, capped at `maxPct` of capital in one stock.
export function positionSize({ capital, entry, stop, riskPct = DEFAULT_RISK_PCT, maxPct = MAX_POSITION_PCT }: {
  capital: number; entry: number; stop: number; riskPct?: number; maxPct?: number;
}): PositionSize | null {
  if (!(capital > 0 && entry > 0 && stop > 0 && stop < entry)) return null;
  const budget = (capital * riskPct) / 100;
  // Start from the gross per-share risk, then step down until fees are included too.
  let riskShares = Math.floor(budget / (entry - stop));
  while (riskShares > 0 && -netProfit(entry, stop, riskShares) > budget) riskShares--;
  const capShares = Math.floor((capital * maxPct) / 100 / entry);
  const shares = Math.max(0, Math.min(riskShares, capShares));
  const lossAtStop = shares ? -netProfit(entry, stop, shares) : 0;
  return { shares, amount: shares * entry, lossAtStop, lossPct: (lossAtStop / capital) * 100, capped: capShares < riskShares, riskShares };
}
