import type { Stats } from "./backtest";
import { weakHistory } from "./backtest/results";
import { isBuyableToday, NEAR_ZONE_PCT } from "./scoring";
import type { Pick } from "./types";

export const MAX_WATCH = 30;

// What a beginner should do about a watched stock today, best first.
export const STATUSES = ["buy", "near", "wait", "falling", "poor", "avoid"] as const;
export type WatchStatus = (typeof STATUSES)[number];

// The few fields the My list page needs, so the client gets a small payload instead of full picks.
export type WatchRow = {
  symbol: string; name: string; sector: string; price: number; changePct: number; status: WatchStatus;
  entryLow: number; entryHigh: number; stopLoss: number; aboveZonePct: number;
};

export function watchStatus(p: Pick, history?: Stats): WatchStatus {
  if (isBuyableToday(p)) return weakHistory(history) ? "poor" : "buy";
  if (p.excluded || p.signal === "avoid") return "avoid";
  if (p.signal === "not_yet") return "falling";
  if (p.signal === "wait" && p.total >= 60 && p.aboveZonePct <= NEAR_ZONE_PCT) return "near";
  return "wait";
}

export function watchRows(picks: Pick[], bySymbol: Record<string, Stats>): WatchRow[] {
  return picks.map((p) => ({
    symbol: p.symbol, name: p.name, sector: p.sector, price: p.price, changePct: p.changePct, status: watchStatus(p, bySymbol[p.symbol]),
    entryLow: p.entryLow, entryHigh: p.entryHigh, stopLoss: p.stopLoss, aboveZonePct: p.aboveZonePct,
  }));
}

// Symbols at a good price today with a decent record: the ones worth an alert.
export const buySymbols = (picks: Pick[], bySymbol: Record<string, Stats>) => picks.filter((p) => watchStatus(p, bySymbol[p.symbol]) === "buy").map((p) => p.symbol);

// Stored list: tolerant of bad JSON, upper-cased, no duplicates, capped.
export function parseList(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((s): s is string => typeof s === "string" && s.trim() !== "").map((s) => s.trim().toUpperCase()))].slice(0, MAX_WATCH);
  } catch {
    return [];
  }
}

// Stored "seen at a good price" map: symbol -> trading day we first showed it.
export function parseSeen(raw: string): Record<string, string> {
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === "string"));
  } catch {
    return {};
  }
}

// Watched stocks at a good price that the user hasn't been shown yet: the tab badge.
export const unseenAlerts = (list: string[], buyNow: string[], seen: Record<string, string>) => list.filter((s) => buyNow.includes(s) && !seen[s]);

// Seen map after a visit: keep only stocks still at a good price, stamping new ones with today's date, so a stock that leaves and comes back alerts again.
export function markSeen(list: string[], buyNow: string[], seen: Record<string, string>, asOf: string): Record<string, string> {
  return Object.fromEntries(list.filter((s) => buyNow.includes(s)).map((s) => [s, seen[s] ?? asOf]));
}

// "New" on the list page: first shown at a good price on the latest trading day (or not yet marked).
export const isNew = (symbol: string, buyNow: string[], seen: Record<string, string>, asOf: string) => buyNow.includes(symbol) && (seen[symbol] ?? asOf) === asOf;

// List page order: new alerts, then by status, then as added.
export function sortRows(rows: WatchRow[], list: string[], isNewFn: (s: string) => boolean): WatchRow[] {
  const rank = (r: WatchRow) => (isNewFn(r.symbol) ? -1 : STATUSES.indexOf(r.status));
  return [...rows].sort((a, b) => rank(a) - rank(b) || list.indexOf(a.symbol) - list.indexOf(b.symbol));
}
