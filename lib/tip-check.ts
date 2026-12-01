import type { Stats } from "./backtest";
import { MIN_SYMBOL_TRADES, weakHistory } from "./backtest/results";
import { npr, num } from "./format";
import { MIN_TURNOVER } from "./scoring/risk";
import type { Action, Candle, Pick } from "./types";

export type CheckLevel = "good" | "warn" | "bad" | "info";
export type TipCheck = { key: string; level: CheckLevel; title: string; detail: string };
export type TipVerdict = { level: "good" | "warn" | "bad"; pump: boolean; headline: string; summary: string; checks: TipCheck[] };

// A close-to-close move this big is a circuit hit (NEPSE limit is 10% a day).
const CIRCUIT = 0.095;

const pct = (x: number) => `${x >= 0 ? "+" : ""}${Math.round(x * 100)}%`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

// Upper/lower circuit hits and the longest run of back-to-back upper circuits in the last `days` sessions.
export function circuitHits(candles: Candle[], days = 20) {
  const recent = candles.slice(-(days + 1));
  let up = 0, down = 0, run = 0, streak = 0;
  for (let i = 1; i < recent.length; i++) {
    const r = recent[i].close / recent[i - 1].close - 1;
    if (r >= CIRCUIT) { up++; run++; streak = Math.max(streak, run); } else run = 0;
    if (r <= -CIRCUIT) down++;
  }
  return { up, down, streak };
}

function circuits(candles: Candle[]): TipCheck {
  const key = "circuits", title = "Circuit hits (last 4 weeks)";
  if (candles.length < 21) return { key, level: "info", title, detail: "Not enough price history yet." };
  const { up, down, streak } = circuitHits(candles);
  if (streak >= 2 || up >= 3) return { key, level: "bad", title, detail: `${plural(up, "upper circuit")} (+10% days)${streak >= 2 ? `, ${streak} in a row` : ""}. Real news rarely moves a price like this; groups pushing a stock do.` };
  if (up >= 1 || down >= 1) {
    const parts = [up && plural(up, "upper circuit"), down && plural(down, "lower circuit")].filter(Boolean).join(" and ");
    return { key, level: "warn", title, detail: `${parts}. Sharp daily moves can reverse just as fast.` };
  }
  return { key, level: "good", title, detail: "No 10% days. The price has moved normally." };
}

// Last 5 sessions' volume against the 60 before, plus the price move over the last 20 sessions.
function volume(candles: Candle[]): TipCheck {
  const key = "volume", title = "Volume and price jump";
  const n = candles.length;
  if (n < 66) return { key, level: "info", title, detail: "Not enough trading history to compare volume yet." };
  const v5 = avg(candles.slice(-5).map((c) => c.volume)), v60 = avg(candles.slice(-65, -5).map((c) => c.volume));
  const ratio = v60 > 0 ? v5 / v60 : 0;
  const run = candles[n - 1].close / candles[n - 21].close - 1;
  const x = `${num(ratio, 1)}x`;
  if ((ratio >= 3 && run >= 0.15) || run >= 0.3) return { key, level: "bad", title, detail: `Up ${Math.round(run * 100)}% in 4 weeks on ${x} normal volume. This is how pump-and-dumps look: early buyers sell to people who arrive late.` };
  if (ratio >= 2 || run >= 0.15) return { key, level: "warn", title, detail: `${run >= 0.15 ? `Up ${Math.round(run * 100)}% in 4 weeks` : `Volume ${x} normal`}. Find out why before you buy; if there is no news, be careful.` };
  return { key, level: "good", title, detail: `Volume ${x} normal and ${pct(run)} in 4 weeks. No sign of a sudden rush.` };
}

function liquidity(p: Pick): TipCheck {
  const key = "liquidity", title = "Easy to sell?";
  const t = p.metrics.avgTurnover ?? 0;
  if (t < MIN_TURNOVER) return { key, level: "bad", title, detail: `Only about ${npr(t)} traded per day. If the price falls, there may be no buyers when you want out.` };
  if (t < MIN_TURNOVER * 5) return { key, level: "warn", title, detail: `About ${npr(t)} traded per day. Thin trading is easy for a few big players to push around.` };
  return { key, level: "good", title, detail: `About ${npr(t)} traded per day, enough to get in and out.` };
}

function results(p: Pick): TipCheck {
  const key = "results", title = "Company results";
  const { eps, epsGrowthYoY: g, pe } = p.metrics;
  const r = p.results;
  if (r.status === "overdue") return { key, level: "bad", title, detail: `${r.expected} results are late. Late reports are often weak ones.` };
  if (eps != null && eps <= 0) return { key, level: "bad", title, detail: `The company is losing money (EPS Rs ${num(eps, 2)}). A rising price here is not backed by profits.` };
  const growth = g == null ? "" : ` Earnings ${g >= 0 ? "grew" : "fell"} ${Math.abs(Math.round(g * 100))}% on a year ago.`;
  if (g != null && g <= -0.2) return { key, level: "warn", title, detail: `Earnings are shrinking.${growth}` };
  if (pe != null && pe > 50) return { key, level: "warn", title, detail: `The price is ${num(pe, 0)} times yearly earnings, expensive for NEPSE.${growth}` };
  if (r.status === "pending" && r.inSeason) return { key, level: "warn", title, detail: `${r.expected} results are due in ${plural(r.daysLeft, "day")}. The price can jump or drop when they come out.${growth}` };
  if (eps == null) return { key, level: "info", title, detail: "We don't have earnings for this company yet. Check its latest report yourself." };
  return { key, level: "good", title, detail: `Profitable (EPS Rs ${num(eps, 2)}${pe != null ? `, P/E ${num(pe, 0)}` : ""}).${growth}` };
}

function history(symbol: string, s: Stats | undefined, since: string): TipCheck {
  const key = "history", title = `Our past signals on ${symbol}`;
  if (!s || s.n < MIN_SYMBOL_TRADES) return { key, level: "info", title, detail: "Too few past signals on this stock to judge." };
  const line = `Since ${since.slice(0, 4)}, ${Math.round(s.winRate * s.n)} of ${s.n} made money, averaging ${s.avgNetPct >= 0 ? "+" : ""}${s.avgNetPct.toFixed(1)}% per trade after costs.`;
  return { key, level: weakHistory(s) ? "bad" : s.avgNetPct > 0 ? "good" : "warn", title, detail: line };
}

function price(p: Pick, horizonAdj: string): TipCheck {
  const key = "price", title = "Is today's price sensible?";
  const range = `Rs ${num(p.entryLow, 0)}–${num(p.entryHigh, 0)}`;
  switch (p.signal) {
    case "ready":
    case "breakout":
      return { key, level: "good", title, detail: `Rs ${num(p.price)} is at our buy price (${range}) for a ${horizonAdj} hold. Sell if it closes below Rs ${num(p.stopLoss)}.` };
    case "wait":
      if (p.aboveZonePct <= 0) return { key, level: "warn", title, detail: `Rs ${num(p.price)} is near our buy range (${range}), but our rules say wait. ${p.note}` };
      return { key, level: "warn", title, detail: `Rs ${num(p.price)} is ${num(p.aboveZonePct, 1)}% above our buy range (${range}). Buying now means chasing the price.` };
    case "not_yet":
      return { key, level: "warn", title, detail: "The price is still falling. Wait for it to settle before buying." };
    default:
      // Avoid means a low score or thin trading; the liquidity check already counts the latter as a problem.
      return { key, level: "warn", title, detail: p.excluded ? "Too thinly traded for us to suggest a buy price." : `Not a buy at any price for now: its quality score is ${Math.round(p.total)}/100, below the 55 we need.` };
  }
}

function rights(actions: Action[]): TipCheck | null {
  const r = actions.at(-1)?.rightRatio;
  return r ? { key: "rights", level: "warn", title: "Right shares pending", detail: `A ${r} right issue is coming. New shares dilute existing ones, and the price usually drops on the book-closure date.` } : null;
}

// A plain verdict on a stock someone saw tipped on social media.
export function checkTip({ pick, candles, actions, history: h, since, horizonAdj }: {
  pick: Pick; candles: Candle[]; actions: Action[]; history?: Stats; since: string; horizonAdj: string;
}): TipVerdict {
  const checks = [circuits(candles), volume(candles), liquidity(pick), results(pick), history(pick.symbol, h, since), price(pick, horizonAdj), rights(actions)]
    .filter((c): c is TipCheck => c !== null);
  const bad = checks.filter((c) => c.level === "bad").length, warn = checks.filter((c) => c.level === "warn").length;
  const pump = checks.some((c) => (c.key === "circuits" || c.key === "volume") && c.level === "bad");

  if (pump) return { level: "bad", pump, checks, headline: "Warning: this looks like a pump", summary: "The price shot up fast. People who buy after a run like this often end up selling at a loss. Don't chase it." };
  if (bad) return { level: "bad", pump, checks, headline: "High risk: think twice", summary: `We found ${plural(bad, "serious problem")}${warn ? ` and ${plural(warn, "warning")}` : ""}. Read them before you put money in.` };
  if (warn >= 2) return { level: "warn", pump, checks, headline: "Be careful", summary: `No serious problems, but ${warn} things to watch. If you buy, keep it small and use a stop-loss.` };
  return { level: "good", pump, checks, headline: "No red flags found", summary: "The numbers look normal. That is not a promise it will rise: use a stop-loss and keep each stock a small part of your money." };
}
