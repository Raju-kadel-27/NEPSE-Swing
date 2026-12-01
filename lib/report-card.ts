import type { Stats } from "./backtest";
import { MIN_SYMBOL_TRADES, weakHistory } from "./backtest/results";
import { netProfit } from "./costs";
import { npr, num } from "./format";
import type { Locale } from "./i18n/config";
import { simple } from "./i18n/messages/simple";
import type { MarketHealth } from "./market-health";
import { isBuyableToday } from "./scoring";
import { MIN_TURNOVER } from "./scoring/risk";
import type { Pick } from "./types";

export type Level = "good" | "warn" | "bad" | "info";
export type ReportCheck = { key: "profit" | "price" | "liquid" | "market" | "record"; level: Level; title: string; detail: string };
export type ReportCard = { level: "good" | "warn" | "bad"; verdict: string; text: string; checks: ReportCheck[] };

const rs = (lang: Locale, v: number) => `${lang === "ne" ? "रु." : "Rs"} ${num(v, 0)}`;
const turnover = (lang: Locale, v: number) => (lang === "ne" ? npr(v).replace("Rs", "रु.").replace("lakh", "लाख").replace("cr", "करोड") : npr(v));

function profit(lang: Locale, p: Pick): ReportCheck {
  const t = simple[lang].report.profit;
  const base = { key: "profit" as const, title: t.title };
  const { eps, epsGrowthYoY: g } = p.metrics;
  if (p.results.status === "overdue") return { ...base, level: "bad", detail: t.late };
  if (eps == null) return { ...base, level: "info", detail: t.none };
  if (eps <= 0) return { ...base, level: "bad", detail: t.losing };
  if (g != null && g <= -0.2) return { ...base, level: "warn", detail: t.falling(Math.round(-g * 100)) };
  return { ...base, level: "good", detail: t.good(`${lang === "ne" ? "रु." : "Rs"} ${num(eps, 1)}`) };
}

function price(lang: Locale, p: Pick): ReportCheck {
  const t = simple[lang].report.price;
  const base = { key: "price" as const, title: t.title };
  const lo = rs(lang, p.entryLow), hi = rs(lang, p.entryHigh);
  switch (p.signal) {
    case "ready":
    case "breakout":
      return isBuyableToday(p) ? { ...base, level: "good", detail: t.good(lo, hi) } : { ...base, level: "warn", detail: t.avoid };
    case "wait":
      return p.aboveZonePct <= 0 ? { ...base, level: "warn", detail: t.near(hi) } : { ...base, level: "warn", detail: t.high(num(p.aboveZonePct, 1), hi) };
    case "not_yet":
      return { ...base, level: "warn", detail: t.falling };
    default:
      return { ...base, level: "bad", detail: p.excluded ? t.thin : t.avoid };
  }
}

function liquid(lang: Locale, p: Pick): ReportCheck {
  const t = simple[lang].report.liquid;
  const v = p.metrics.avgTurnover ?? 0;
  const base = { key: "liquid" as const, title: t.title };
  if (v < MIN_TURNOVER) return { ...base, level: "bad", detail: t.bad(turnover(lang, v)) };
  if (v < MIN_TURNOVER * 5) return { ...base, level: "warn", detail: t.warn(turnover(lang, v)) };
  return { ...base, level: "good", detail: t.good(turnover(lang, v)) };
}

function market(lang: Locale, h: MarketHealth): ReportCheck {
  const level: Level = h.light === "green" ? "good" : h.light === "red" ? "bad" : "warn";
  return { key: "market", title: simple[lang].report.market.title, level, detail: `${h.title}. ${h.advice}` };
}

function record(lang: Locale, s: Stats | undefined, since: string): ReportCheck {
  const t = simple[lang].report.record;
  const base = { key: "record" as const, title: t.title };
  if (!s || s.n < MIN_SYMBOL_TRADES) return { ...base, level: "info", detail: t.few };
  const wins = Math.round(s.winRate * s.n), year = since.slice(0, 4);
  if (weakHistory(s)) return { ...base, level: "bad", detail: t.bad(wins, s.n, year) };
  return s.avgNetPct > 0 ? { ...base, level: "good", detail: t.good(wins, s.n, year) } : { ...base, level: "warn", detail: t.warn(wins, s.n, year) };
}

// Five yes/no checks a beginner can read, plus one verdict: buy only with a fair price and nothing failing.
export function reportCard({ pick, health, history, since, lang = "en" }: { pick: Pick; health: MarketHealth; history?: Stats; since: string; lang?: Locale }): ReportCard {
  const t = simple[lang].report;
  const checks = [profit(lang, pick), price(lang, pick), liquid(lang, pick), market(lang, health), record(lang, history, since)];
  const bad = checks.filter((c) => c.level === "bad").length;
  const priceOk = checks[1].level === "good";
  const level = bad >= 2 || checks[1].level === "bad" ? "bad" : priceOk && bad === 0 ? "good" : "warn";
  const text = level === "good" ? t.verdictText.good(rs(lang, pick.entryLow), rs(lang, pick.entryHigh), rs(lang, pick.stopLoss)) : t.verdictText[level];
  return { level, verdict: t.verdict[level], text, checks };
}

// Up to three plain reasons a pick is worth a look, strongest first.
export function plainReasons(pick: Pick, history: Stats | undefined, lang: Locale = "en"): string[] {
  const t = simple[lang].reasons;
  const m = pick.metrics;
  const out: string[] = [];
  if (m.eps != null && m.eps > 0) out.push(m.epsGrowthYoY != null && m.epsGrowthYoY >= 0.1 ? t.growing(Math.round(m.epsGrowthYoY * 100)) : t.profit);
  const longA = m.sma50 ?? m.avg120, longB = m.sma200 ?? m.avg180;
  if (longA != null && longB != null && pick.price > longA && pick.price > longB) out.push(t.trend);
  if (history && history.n >= MIN_SYMBOL_TRADES && history.avgNetPct > 0) out.push(t.record(Math.round(history.winRate * history.n), history.n));
  if ((m.avgTurnover ?? 0) >= MIN_TURNOVER * 5) out.push(t.liquid(turnover(lang, m.avgTurnover!)));
  return out.slice(0, 3);
}

// Rupee outcome of putting `amount` into a pick at the top of its buy range, after fees and tax.
export function rupeeOutcome(pick: Pick, amount: number) {
  const shares = Math.floor(amount / pick.entryHigh);
  if (shares < 1) return { shares: 0, gain: 0, loss: 0 };
  return { shares, gain: netProfit(pick.entryHigh, pick.target, shares), loss: -netProfit(pick.entryHigh, pick.stopLoss, shares) };
}

// Top picks for the home page: at a good price today, not weak on our own record, best score first.
export function topPicks(picks: Pick[], bySymbol: Record<string, Stats>, n = 3): Pick[] {
  return picks.filter((p) => isBuyableToday(p) && !weakHistory(bySymbol[p.symbol])).sort((a, b) => b.total - a.total).slice(0, n);
}
