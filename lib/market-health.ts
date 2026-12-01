import type { Stats } from "./backtest";
import type { MoneyCondition } from "./scoring/money";
import type { MarketDay } from "./scoring/regime";

export type Light = "green" | "amber" | "red";
export type MarketHealth = { light: Light; title: string; advice: string; facts: string[]; pastAvgPct: number | null };

// Traffic light for "is now a good time to buy?" from the market trend and interbank rate; tight money outranks trend.
export function marketHealth({ market, money, up, down, byRegime, byMoney }: {
  market: Pick<MarketDay, "regime" | "breadth"> | null; money: MoneyCondition | null; up: number; down: number;
  byRegime: Record<string, Stats>; byMoney?: Record<string, Stats>;
}): MarketHealth {
  const facts: string[] = [];
  if (market) facts.push(`${Math.round(market.breadth * 100)}% of stocks are in an uptrend (above their 50-day average).`);
  if (up + down > 0) facts.push(`Today ${up} stocks rose and ${down} fell.`);
  if (money) facts.push(`Banks lend to each other at ${money.rate}%: money is ${money.tight ? "tight" : "easy"}.`);

  if (money?.tight) {
    return { light: "red", facts, pastAvgPct: byMoney?.tight?.avgNetPct ?? null, title: "Bad time to buy",
      advice: "Money is tight. When banks charge each other this much, share prices usually struggle. Wait, or keep any buy very small." };
  }
  if (!market) {
    return { light: "amber", facts, pastAvgPct: null, title: "Not enough data yet", advice: "We need more price history to judge the market. Be careful in the meantime." };
  }
  const pastAvgPct = byRegime[market.regime]?.avgNetPct ?? null;
  if (market.regime === "bear") {
    return { light: "red", facts, pastAvgPct, title: "Market is falling",
      advice: "Most stocks are going down. Buys in markets like this usually lose money. Waiting is a fine choice." };
  }
  if (market.regime === "bull") {
    return { light: "green", facts, pastAvgPct, title: "Market is healthy",
      advice: "Most stocks are rising. This is when buys have done best, but single stocks can still fall: always use a stop-loss." };
  }
  return { light: "amber", facts, pastAvgPct, title: "Market is mixed",
    advice: "Some stocks are rising, others falling. Be choosy: only buy strong stocks at their buy price, and keep positions small." };
}
