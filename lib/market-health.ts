import type { Stats } from "./backtest";
import type { Locale } from "./i18n/config";
import { home } from "./i18n/messages/home";
import type { MoneyCondition } from "./scoring/money";
import type { MarketDay } from "./scoring/regime";

export type Light = "green" | "amber" | "red";
// `past`: backtest stats for trades started in this market state, when known.
export type MarketHealth = { light: Light; title: string; advice: string; facts: string[]; pastAvgPct: number | null; past: Stats | null };

// Traffic light for "is now a good time to buy?" from the market trend and interbank rate; tight money outranks trend.
export function marketHealth({ market, money, up, down, byRegime, byMoney, lang = "en" }: {
  market: Pick<MarketDay, "regime" | "breadth"> | null; money: MoneyCondition | null; up: number; down: number;
  byRegime: Record<string, Stats>; byMoney?: Record<string, Stats>; lang?: Locale;
}): MarketHealth {
  const t = home[lang].health;
  const facts: string[] = [];
  if (market) facts.push(t.breadthFact(Math.round(market.breadth * 100)));
  if (up + down > 0) facts.push(t.moveFact(up, down));
  if (money) facts.push(t.moneyFact(money.rate, money.tight));

  if (money?.tight) {
    const past = byMoney?.tight ?? null;
    return { light: "red", facts, pastAvgPct: past?.avgNetPct ?? null, past, ...t.tight };
  }
  if (!market) return { light: "amber", facts, pastAvgPct: null, past: null, ...t.noData };
  const past = byRegime[market.regime] ?? null;
  const pastAvgPct = past?.avgNetPct ?? null;
  if (market.regime === "bear") return { light: "red", facts, pastAvgPct, past, ...t.bear };
  if (market.regime === "bull") return { light: "green", facts, pastAvgPct, past, ...t.bull };
  return { light: "amber", facts, pastAvgPct, past, ...t.neutral };
}
