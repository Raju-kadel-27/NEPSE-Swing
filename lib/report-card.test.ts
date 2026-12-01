import { describe, expect, it } from "vitest";
import type { Stats } from "./backtest";
import { netProfit } from "./costs";
import type { MarketHealth } from "./market-health";
import { plainReasons, reportCard, rupeeOutcome, topPicks } from "./report-card";
import type { Pick } from "./types";

const pick = (over: Partial<Pick> = {}): Pick => ({
  symbol: "ABC", name: "Abc Ltd", price: 100, signal: "ready", total: 75, entryLow: 97, entryHigh: 100, stopLoss: 92, target: 115, aboveZonePct: 0, excluded: false,
  metrics: { avgTurnover: 2e7, eps: 20, epsGrowthYoY: 0.05, pe: 15, sma50: 95, sma200: 90, avg120: null, avg180: null },
  results: { status: "reported", expected: "Q1 083/84", daysLeft: 10, inSeason: false },
  ...over,
} as unknown as Pick);

const stats = (avgNetPct: number, n = 10, winRate = 0.6): Stats => ({ n, winRate, targetRate: 0.3, stopRate: 0.3, avgNetPerShare: 0, avgNetPct, medianNetPct: 0, profitFactor: 1, worstLosingStreak: 3 });
const health = (light: MarketHealth["light"]): MarketHealth => ({ light, title: "Market", advice: "Advice", facts: [], pastAvgPct: null, past: null });
const card = (p: Pick, light: MarketHealth["light"] = "green", history?: Stats) => reportCard({ pick: p, health: health(light), history, since: "2016-01-01" });

describe("reportCard", () => {
  it("says buy at the right price when every check passes", () => {
    const c = card(pick(), "green", stats(3));
    expect(c.level).toBe("good");
    expect(c.checks.map((x) => x.level)).toEqual(["good", "good", "good", "good", "good"]);
    expect(c.text).toContain("Rs 97");
  });

  it("never says good when the price is not fair, even if the rest passes", () => {
    expect(card(pick({ signal: "wait", aboveZonePct: 6 }), "green", stats(3)).level).toBe("warn");
  });

  it("says don't buy when two checks fail or the stock is an avoid", () => {
    expect(card(pick({ metrics: { ...pick().metrics, eps: -1, avgTurnover: 1e5 } }), "green").level).toBe("bad");
    expect(card(pick({ signal: "avoid" })).level).toBe("bad");
  });

  it("downgrades a fair price in a falling market to caution", () => {
    const c = card(pick(), "red", stats(3));
    expect(c.level).toBe("warn");
    expect(c.checks.find((x) => x.key === "market")?.level).toBe("bad");
  });

  it("marks a poor own record as a failed check", () => {
    expect(card(pick(), "green", stats(-2)).checks.find((x) => x.key === "record")?.level).toBe("bad");
  });
});

describe("plainReasons", () => {
  it("lists up to three plain reasons, without jargon", () => {
    const r = plainReasons(pick({ metrics: { ...pick().metrics, epsGrowthYoY: 0.3 } }), stats(3, 10, 0.6));
    expect(r).toEqual(["Profit grew 30% in a year", "Price has been rising for months", "Our past signals on it made money 6 of 10 times"]);
    expect(r.join(" ")).not.toMatch(/P\/E|ROE|SMA|RSI/);
  });
});

describe("rupeeOutcome", () => {
  it("uses whole shares at the top of the range, after fees and tax", () => {
    const o = rupeeOutcome(pick(), 25_000);
    expect(o.shares).toBe(250);
    expect(o.gain).toBeCloseTo(netProfit(100, 115, 250));
    expect(o.loss).toBeCloseTo(-netProfit(100, 92, 250));
    expect(o.loss).toBeGreaterThan(250 * 8);
  });

  it("returns no shares when the amount is below one share", () => {
    expect(rupeeOutcome(pick({ entryHigh: 30_000 }), 25_000).shares).toBe(0);
  });
});

describe("topPicks", () => {
  it("keeps buyable picks with a decent record, best score first", () => {
    const picks = [pick({ symbol: "A", total: 70 }), pick({ symbol: "B", total: 90 }), pick({ symbol: "C", total: 95, signal: "wait" }), pick({ symbol: "D", total: 80 })];
    expect(topPicks(picks, { D: stats(-3) }).map((p) => p.symbol)).toEqual(["B", "A"]);
  });
});
