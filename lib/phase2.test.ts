import { describe, expect, it } from "vitest";
import type { Stats } from "./backtest";
import { netProfit } from "./costs";
import { marketHealth } from "./market-health";
import { positionSize } from "./position-size";
import { checkTip, circuitHits } from "./tip-check";
import type { Candle, Pick } from "./types";

const series = (closes: number[], volume: (i: number) => number = () => 10_000): Candle[] =>
  closes.map((c, i) => ({ date: `d${i}`, open: c, high: c, low: c, close: c, volume: volume(i) }));
const flat = (n: number, p = 100) => Array.from({ length: n }, () => p);

const pick = (over: Partial<Pick> = {}): Pick => ({
  symbol: "ABC", name: "Abc Ltd", price: 100, signal: "ready", entryLow: 97, entryHigh: 100, stopLoss: 92, aboveZonePct: 0,
  metrics: { avgTurnover: 2e7, eps: 20, epsGrowthYoY: 0.1, pe: 15 },
  results: { status: "reported", expected: "Q1 083/84", daysLeft: 10, inSeason: false },
  ...over,
} as unknown as Pick);

const stats = (avgNetPct: number, n = 10): Stats => ({ n, winRate: 0.5, targetRate: 0.3, stopRate: 0.3, avgNetPerShare: 0, avgNetPct, medianNetPct: 0, profitFactor: 1, worstLosingStreak: 3 });

describe("circuitHits", () => {
  it("counts upper, lower and back-to-back upper circuits", () => {
    const c = series([...flat(10), 110, 121, 133.1, 120]);
    expect(circuitHits(c)).toEqual({ up: 3, down: 1, streak: 3 });
  });
});

describe("checkTip", () => {
  const base = { actions: [], since: "2016-01-01", horizonAdj: "2-month" };

  it("calls a fast run-up on heavy volume a pump", () => {
    const closes = [...flat(70), 110, 121, 133.1, 146.4, 161];
    const v = checkTip({ ...base, pick: pick({ signal: "wait", aboveZonePct: 40 }), candles: series(closes, (i) => (i >= 70 ? 60_000 : 10_000)) });
    expect(v.level).toBe("bad");
    expect(v.pump).toBe(true);
    expect(v.checks.find((c) => c.key === "circuits")?.level).toBe("bad");
  });

  it("finds no red flags on a calm, liquid, profitable stock with a good record", () => {
    const v = checkTip({ ...base, pick: pick(), candles: series(flat(80)), history: stats(3) });
    expect(v.level).toBe("good");
    expect(v.checks.every((c) => c.level === "good")).toBe(true);
  });

  it("flags illiquid, loss-making stocks with a poor record", () => {
    const v = checkTip({ ...base, pick: pick({ metrics: { avgTurnover: 3e5, eps: -2, epsGrowthYoY: null, pe: null } as Pick["metrics"] }), candles: series(flat(80)), history: stats(-2) });
    expect(v.level).toBe("bad");
    expect(v.pump).toBe(false);
    expect(v.checks.filter((c) => c.level === "bad").map((c) => c.key).sort()).toEqual(["history", "liquidity", "results"]);
  });

  it("warns about a pending right issue and says when history is too short", () => {
    const v = checkTip({ ...base, actions: [{ fiscalYear: "082/83", cashDividendPct: 0, bonusPct: 0, rightRatio: "1:1" }], pick: pick(), candles: series(flat(10)) });
    expect(v.checks.find((c) => c.key === "rights")?.level).toBe("warn");
    expect(v.checks.find((c) => c.key === "volume")?.level).toBe("info");
  });
});

describe("positionSize", () => {
  it("caps one stock at 10% of capital even when the stop allows more", () => {
    const s = positionSize({ capital: 500_000, entry: 400, stop: 368 })!;
    expect(s.shares).toBe(125);
    expect(s.capped).toBe(true);
    expect(s.riskShares).toBeGreaterThan(125);
  });

  it("keeps the fee-inclusive loss at the stop within the risk budget", () => {
    const s = positionSize({ capital: 1_000_000, entry: 500, stop: 400, riskPct: 1, maxPct: 100 })!;
    expect(s.capped).toBe(false);
    expect(s.lossAtStop).toBeLessThanOrEqual(10_000);
    expect(-netProfit(500, 400, s.shares + 1)).toBeGreaterThan(10_000);
  });

  it("rejects a stop at or above the buy price", () => {
    expect(positionSize({ capital: 100_000, entry: 100, stop: 100 })).toBeNull();
  });
});

describe("marketHealth", () => {
  const byRegime = { bull: stats(2.8), neutral: stats(0.9), bear: stats(-0.5) };
  const byMoney = { easy: stats(2.3), tight: stats(-4.2) };
  const easy = { rate: 3, tight: false } as never, tight = { rate: 7, tight: true } as never;

  it("is red when money is tight, even in a rising market", () => {
    const h = marketHealth({ market: { regime: "bull", breadth: 0.7 }, money: tight, up: 100, down: 50, byRegime, byMoney });
    expect(h.light).toBe("red");
    expect(h.pastAvgPct).toBe(-4.2);
  });

  it("maps the market trend to green, amber and red", () => {
    const light = (regime: "bull" | "neutral" | "bear") => marketHealth({ market: { regime, breadth: 0.5 }, money: easy, up: 1, down: 1, byRegime }).light;
    expect([light("bull"), light("neutral"), light("bear")]).toEqual(["green", "amber", "red"]);
  });
});
