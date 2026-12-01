import { backtestFor, weakHistory } from "./backtest/results";
import { num } from "./format";
import type { HorizonKey } from "./horizon";
import type { Locale } from "./i18n/config";
import { common, signalText } from "./i18n/messages/common";
import { stock } from "./i18n/messages/stock";
import { isCaution } from "./scoring/entry";
import type { Pick } from "./types";

// Search and share text for a stock page, for the default holding period.
export function stockShare(p: Pick, horizon: HorizonKey, lang: Locale = "en") {
  const weak = weakHistory(backtestFor(horizon).bySymbol[p.symbol]);
  const label = signalText(lang, p.signal, weak);
  const t = stock[lang].share;
  return {
    label,
    caution: isCaution(p.signal, weak),
    title: t.title(p.symbol),
    description: t.description(p.name, p.symbol, num(p.price), label, common[lang].horizonAdj[horizon], num(p.entryLow, 0), num(p.entryHigh, 0), num(p.stopLoss, 0), num(p.target, 0)),
  };
}
