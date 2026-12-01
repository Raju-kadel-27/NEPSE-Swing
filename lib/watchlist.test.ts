import { describe, expect, it } from "vitest";
import type { Stats } from "./backtest";
import type { Pick } from "./types";
import { isNew, markSeen, MAX_WATCH, parseList, parseSeen, sortRows, unseenAlerts, watchRows, watchStatus } from "./watchlist";

const pick = (over: Partial<Pick> = {}): Pick => ({ symbol: "ABC", signal: "ready", total: 75, aboveZonePct: 0, excluded: false, ...over } as unknown as Pick);
const stats = (avgNetPct: number): Stats => ({ n: 10, winRate: 0.5, targetRate: 0.3, stopRate: 0.3, avgNetPerShare: 0, avgNetPct, medianNetPct: 0, profitFactor: 1, worstLosingStreak: 3 });

describe("watchStatus", () => {
  it("maps signals to a plain status", () => {
    expect(watchStatus(pick())).toBe("buy");
    expect(watchStatus(pick(), stats(-2))).toBe("poor");
    expect(watchStatus(pick({ signal: "wait", aboveZonePct: 1.5 }))).toBe("near");
    expect(watchStatus(pick({ signal: "wait", aboveZonePct: 1.5, total: 50 }))).toBe("wait");
    expect(watchStatus(pick({ signal: "wait", aboveZonePct: 8 }))).toBe("wait");
    expect(watchStatus(pick({ signal: "not_yet" }))).toBe("falling");
    expect(watchStatus(pick({ signal: "avoid" }))).toBe("avoid");
    expect(watchStatus(pick({ signal: "wait", excluded: true }))).toBe("avoid");
  });

  it("does not call a low score at buy price a buy", () => {
    expect(watchStatus(pick({ total: 50 }))).toBe("wait");
  });
});

describe("parseList / parseSeen", () => {
  it("survives bad storage and cleans symbols", () => {
    expect(parseList("not json")).toEqual([]);
    expect(parseList('{"a":1}')).toEqual([]);
    expect(parseList('[" nabil ","NABIL",3,"","NTC"]')).toEqual(["NABIL", "NTC"]);
    expect(parseList(JSON.stringify(Array.from({ length: 40 }, (_, i) => `S${i}`)))).toHaveLength(MAX_WATCH);
    expect(parseSeen("[]")).toEqual({});
    expect(parseSeen('{"A":"2026-11-30","B":3}')).toEqual({ A: "2026-11-30" });
  });
});

describe("alerts", () => {
  const list = ["A", "B", "C"];
  const buyNow = ["A", "B", "Z"];

  it("counts watched stocks at a good price not yet shown", () => {
    expect(unseenAlerts(list, buyNow, {})).toEqual(["A", "B"]);
    expect(unseenAlerts(list, buyNow, { A: "2026-11-28" })).toEqual(["B"]);
  });

  it("stamps new ones, keeps old dates and forgets stocks that left the buy range", () => {
    expect(markSeen(list, buyNow, { A: "2026-11-28", C: "2026-11-20" }, "2026-12-01")).toEqual({ A: "2026-11-28", B: "2026-12-01" });
  });

  it("stays new for the rest of the trading day it was first shown", () => {
    const seen = { A: "2026-11-28", B: "2026-12-01" };
    expect(isNew("A", buyNow, seen, "2026-12-01")).toBe(false);
    expect(isNew("B", buyNow, seen, "2026-12-01")).toBe(true);
    expect(isNew("C", buyNow, seen, "2026-12-01")).toBe(false);
  });

  it("sorts new alerts first, then by status, then as added", () => {
    const rows = watchRows([pick({ symbol: "W", signal: "wait", aboveZonePct: 9 }), pick({ symbol: "A" }), pick({ symbol: "B" }), pick({ symbol: "X", signal: "avoid" })], {});
    expect(sortRows(rows, ["X", "W", "A", "B"], (s) => s === "B").map((r) => r.symbol)).toEqual(["B", "A", "W", "X"]);
  });
});
