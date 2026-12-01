import { backtestFor, weakHistory } from "./backtest/results";
import { num } from "./format";
import { HORIZONS, type HorizonKey } from "./horizon";
import { isCaution, signalLabel } from "./scoring/entry";
import type { Pick } from "./types";

// Search and share text for a stock page, for the default holding period.
export function stockShare(p: Pick, horizon: HorizonKey) {
  const h = HORIZONS[horizon];
  const weak = weakHistory(backtestFor(horizon).bySymbol[p.symbol]);
  const label = signalLabel(p.signal, weak);
  const plan = `buy range Rs ${num(p.entryLow, 0)}–${num(p.entryHigh, 0)}, stop-loss Rs ${num(p.stopLoss, 0)}, target Rs ${num(p.target, 0)}`;
  return {
    label,
    caution: isCaution(p.signal, weak),
    title: `${p.symbol} share price, buy range and stop-loss`,
    description: `${p.name} (${p.symbol}) at Rs ${num(p.price)}: ${label.toLowerCase()} for a ${h.adj} hold, ${plan}. Check its results, pump signs and our past record before you buy a tip.`,
  };
}
