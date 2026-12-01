import { describe, expect, it } from "vitest";
import { DEMO_AS_OF, getDemoStocks } from "../data/demo";
import { HORIZON_KEYS, HORIZONS } from "../horizon";
import { rankStocks } from "../scoring";
import { TIGHT_MONEY_NOTE } from "../scoring/money";
import { RULE_COUNT, tr } from "./dynamic";

// One sample per template in lib/scoring, as the code builds it.
const SAMPLES = [
  "Hit the -10% lower circuit today: panic selling tends to continue. Wait until the selling stops before buying.",
  "Too illiquid to trade safely.",
  "Score is too low; not a buy at any price for now.",
  "Closed at a new high above 512.3 on 1.8x normal volume. Buy only inside the zone; don't chase a gap up.",
  "Trading below its 50-day average (498.2). Wait until it closes back above it.",
  "Price is falling with no support nearby. Wait for it to stabilise.",
  "Ran up sharply in the last few days. Wait for it to settle back toward 410.5 before buying.",
  "In the buy zone, just above its 20-day low (301). Use a limit order inside the zone.",
  "Extended: 18.4% above its buy zone. Good stock, but buying here means a wide stop.",
  "4.2% above the buy zone. Set a limit order at 1,020.5 or lower and wait for a dip.",
  "The price is at a buy level, but the whole market is falling (most stocks are below their 50-day average). Wait for the market to turn.",
  TIGHT_MONEY_NOTE(4.6),
  "Hit the -10% lower circuit 3 trading days ago: panic selling tends to continue",
  "Hit the -10% lower circuit 1 trading day ago: panic selling tends to continue",
  "Death cross: the 50-day average fell below the 200-day average in the last 4 weeks",
  "Heavy selling: volume 2.1x normal with 63% of it on down days",
  "Priced above Rs 1000: in the backtest, buys at these prices did worse (-1.8% vs +1.0% per 2-month trade in 2022-26)",
  "Earnings improving: EPS up year on year in each of the last 3 reported quarters",
  "Earnings weakening: EPS down year on year in the last 2 reported quarters",
  "Earnings growth speeding up: 5% then 18% year on year",
  "Book value per share up 12% in a year",
  "Book value per share down 7% in a year",
  "EPS down 22% year on year",
  "EPS up 24% year on year (Q3 082/83)",
  "Strong ROE of 16.2%",
  "Weak ROE of 4.1%",
  "Clean loan book: NPL 1.2%",
  "High bad loans: NPL 4.75%",
  "Capital adequacy close to the NRB minimum (CAR 11.2%)",
  "No financial reports available",
  "Loss-making or zero EPS",
  "Cheap vs peers: P/E 12.4 vs sector 18.1",
  "Expensive vs peers: P/E 40.2 vs sector 22",
  "Good payout: 15.5% dividend (cash + bonus) for 081/82",
  "No dividend since 079/80",
  "No dividend history",
  "Uptrend: price above its 50-day and 200-day averages",
  "Downtrend: price below its 120-day and 180-day averages",
  "Mixed trend: above its 50-day but below its 200-day average",
  "Short-term weakness: below its 50-day average",
  "Healthy momentum (RSI 55.2)",
  "Strong momentum (RSI 74); in NEPSE this usually continues",
  "Very stretched (RSI 84.1): strong, but expect sharp swings",
  "Oversold (RSI 24.3): falling stocks in NEPSE usually keep falling",
  "MACD bullish and strengthening",
  "Trading near its 52-week high (possible breakout)",
  "Trading near its 52-week low",
  "Volume rising (1.6x its recent average)",
  "Illiquid: about NPR 4.2 lakh traded per day",
  "Liquid: about NPR 3.1 crore traded per day",
  "Very volatile: moves about 6.2% a day",
  "3 circuit-sized moves in 3 months, possible operator activity",
  "Up 14.2% in 5 days: a pullback is likely before new shares can be sold (T+3)",
  "Up 9.8% in 1 day: a pullback is likely before new shares can be sold (T+3)",
  "Right share issue pending (1:1), dilutes existing holders",
  "20-day average", "20-day low", "50-day average", "120-day average", "180-day average", "breakout level",
];

const ALLOWED = new Set(["RSI", "MACD", "EPS", "P", "E", "Rs", "NPR", "T", "SEBON", "NEPSE", "ROE", "NPL", "NRB", "CAR", "Q"]);
const leftoverEnglish = (s: string) => (s.match(/[A-Za-z]+/g) ?? []).filter((w) => !ALLOWED.has(w));

describe("tr", () => {
  it("leaves English alone", () => {
    expect(tr("en", SAMPLES[0])).toBe(SAMPLES[0]);
  });

  it("falls back to English for unknown text", () => {
    expect(tr("ne", "Something new")).toBe("Something new");
  });

  it.each(SAMPLES)("translates %s", (s) => {
    const out = tr("ne", s);
    expect(out).toMatch(/[ऀ-ॿ]/);
    expect(leftoverEnglish(out)).toEqual([]);
  });

  it("keeps numbers", () => {
    expect(tr("ne", "Cheap vs peers: P/E 12.4 vs sector 18.1")).toContain("12.4");
    expect(tr("ne", "4.2% above the buy zone. Set a limit order at 1,020.5 or lower and wait for a dip.")).toContain("1,020.5");
  });

  it("has a sample for every rule", () => {
    expect(SAMPLES.length).toBeGreaterThanOrEqual(RULE_COUNT);
  });

  it("translates everything the ranking produces on demo data", () => {
    const ds = { stocks: getDemoStocks(), isDemo: true, asOf: DEMO_AS_OF, historyDays: 420, rates: [] };
    const missed = new Set<string>();
    for (const k of HORIZON_KEYS) {
      for (const p of rankStocks(ds, HORIZONS[k])) {
        for (const s of [...p.reasons, ...p.flags, p.note, ...(p.supportLabel ? [p.supportLabel] : [])]) {
          if (tr("ne", s) === s) missed.add(s);
        }
      }
    }
    expect([...missed]).toEqual([]);
  });
});
