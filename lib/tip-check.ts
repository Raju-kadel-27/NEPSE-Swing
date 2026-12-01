import type { Stats } from "./backtest";
import { MIN_SYMBOL_TRADES, weakHistory } from "./backtest/results";
import { npr, num } from "./format";
import type { Locale } from "./i18n/config";
import { tr } from "./i18n/dynamic";
import { check } from "./i18n/messages/check";
import { MIN_TURNOVER } from "./scoring/risk";
import type { Action, Candle, Pick } from "./types";

export type CheckLevel = "good" | "warn" | "bad" | "info";
export type TipCheck = { key: string; level: CheckLevel; title: string; detail: string };
export type TipVerdict = { level: "good" | "warn" | "bad"; pump: boolean; headline: string; summary: string; checks: TipCheck[] };

// A close-to-close move this big is a circuit hit (NEPSE limit is 10% a day).
const CIRCUIT = 0.095;

const pct = (x: number) => `${x >= 0 ? "+" : ""}${Math.round(x * 100)}%`;
type T = (typeof check)["en"]["tip"];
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

function circuits(t: T, candles: Candle[]): TipCheck {
  const key = "circuits", title = t.circuitsTitle;
  if (candles.length < 21) return { key, level: "info", title, detail: t.noHistory };
  const { up, down, streak } = circuitHits(candles);
  if (streak >= 2 || up >= 3) return { key, level: "bad", title, detail: t.circuitsBad(t.upper(up), streak) };
  if (up >= 1 || down >= 1) {
    const parts = [up ? t.upper(up) : "", down ? t.lower(down) : ""].filter(Boolean);
    return { key, level: "warn", title, detail: t.circuitsWarn(parts) };
  }
  return { key, level: "good", title, detail: t.circuitsGood };
}

// Last 5 sessions' volume against the 60 before, plus the price move over the last 20 sessions.
function volume(t: T, candles: Candle[]): TipCheck {
  const key = "volume", title = t.volumeTitle;
  const n = candles.length;
  if (n < 66) return { key, level: "info", title, detail: t.volumeNoHistory };
  const v5 = avg(candles.slice(-5).map((c) => c.volume)), v60 = avg(candles.slice(-65, -5).map((c) => c.volume));
  const ratio = v60 > 0 ? v5 / v60 : 0;
  const run = candles[n - 1].close / candles[n - 21].close - 1;
  const x = `${num(ratio, 1)}x`;
  if ((ratio >= 3 && run >= 0.15) || run >= 0.3) return { key, level: "bad", title, detail: t.volumeBad(Math.round(run * 100), x) };
  if (ratio >= 2 || run >= 0.15) return { key, level: "warn", title, detail: t.volumeWarn(run >= 0.15 ? t.upIn4w(Math.round(run * 100)) : t.volumeX(x)) };
  return { key, level: "good", title, detail: t.volumeGood(x, pct(run)) };
}

function liquidity(t: T, p: Pick): TipCheck {
  const key = "liquidity", title = t.liquidityTitle;
  const v = p.metrics.avgTurnover ?? 0;
  if (v < MIN_TURNOVER) return { key, level: "bad", title, detail: t.liquidityBad(npr(v)) };
  if (v < MIN_TURNOVER * 5) return { key, level: "warn", title, detail: t.liquidityWarn(npr(v)) };
  return { key, level: "good", title, detail: t.liquidityGood(npr(v)) };
}

function results(t: T, p: Pick): TipCheck {
  const key = "results", title = t.resultsTitle;
  const { eps, epsGrowthYoY: g, pe } = p.metrics;
  const r = p.results;
  if (r.status === "overdue") return { key, level: "bad", title, detail: t.resultsLate(r.expected) };
  if (eps != null && eps <= 0) return { key, level: "bad", title, detail: t.losing(num(eps, 2)) };
  const growth = g == null ? "" : t.growth(g >= 0, Math.abs(Math.round(g * 100)));
  if (g != null && g <= -0.2) return { key, level: "warn", title, detail: t.shrinking(growth) };
  if (pe != null && pe > 50) return { key, level: "warn", title, detail: t.expensive(num(pe, 0), growth) };
  if (r.status === "pending" && r.inSeason) return { key, level: "warn", title, detail: t.due(r.expected, r.daysLeft, growth) };
  if (eps == null) return { key, level: "info", title, detail: t.noEarnings };
  return { key, level: "good", title, detail: t.profitable(num(eps, 2), pe != null ? num(pe, 0) : null, growth) };
}

function history(t: T, symbol: string, s: Stats | undefined, since: string): TipCheck {
  const key = "history", title = t.historyTitle(symbol);
  if (!s || s.n < MIN_SYMBOL_TRADES) return { key, level: "info", title, detail: t.historyFew };
  const line = t.historyLine(since.slice(0, 4), Math.round(s.winRate * s.n), s.n, `${s.avgNetPct >= 0 ? "+" : ""}${s.avgNetPct.toFixed(1)}%`);
  return { key, level: weakHistory(s) ? "bad" : s.avgNetPct > 0 ? "good" : "warn", title, detail: line };
}

function price(t: T, lang: Locale, p: Pick, horizonAdj: string): TipCheck {
  const key = "price", title = t.priceTitle;
  const range = `Rs ${num(p.entryLow, 0)}–${num(p.entryHigh, 0)}`;
  switch (p.signal) {
    case "ready":
    case "breakout":
      return { key, level: "good", title, detail: t.priceGood(num(p.price), range, horizonAdj, num(p.stopLoss)) };
    case "wait":
      if (p.aboveZonePct <= 0) return { key, level: "warn", title, detail: t.priceNear(num(p.price), range, tr(lang, p.note)) };
      return { key, level: "warn", title, detail: t.priceAbove(num(p.price), num(p.aboveZonePct, 1), range) };
    case "not_yet":
      return { key, level: "warn", title, detail: t.priceFalling };
    default:
      // Avoid means a low score or thin trading; the liquidity check already counts the latter as a problem.
      return { key, level: "warn", title, detail: p.excluded ? t.priceThin : t.priceLowScore(Math.round(p.total)) };
  }
}

function rights(t: T, actions: Action[]): TipCheck | null {
  const r = actions.at(-1)?.rightRatio;
  return r ? { key: "rights", level: "warn", title: t.rightsTitle, detail: t.rights(r) } : null;
}

// A plain verdict on a stock someone saw tipped on social media; horizonAdj must already be in `lang`.
export function checkTip({ pick, candles, actions, history: h, since, horizonAdj, lang = "en" }: {
  pick: Pick; candles: Candle[]; actions: Action[]; history?: Stats; since: string; horizonAdj: string; lang?: Locale;
}): TipVerdict {
  const t = check[lang].tip;
  const checks = [circuits(t, candles), volume(t, candles), liquidity(t, pick), results(t, pick), history(t, pick.symbol, h, since), price(t, lang, pick, horizonAdj), rights(t, actions)]
    .filter((c): c is TipCheck => c !== null);
  const bad = checks.filter((c) => c.level === "bad").length, warn = checks.filter((c) => c.level === "warn").length;
  const pump = checks.some((c) => (c.key === "circuits" || c.key === "volume") && c.level === "bad");

  if (pump) return { level: "bad", pump, checks, headline: t.pumpHeadline, summary: t.pumpSummary };
  if (bad) return { level: "bad", pump, checks, headline: t.badHeadline, summary: t.badSummary(bad, warn) };
  if (warn >= 2) return { level: "warn", pump, checks, headline: t.warnHeadline, summary: t.warnSummary(warn) };
  return { level: "good", pump, checks, headline: t.goodHeadline, summary: t.goodSummary };
}
