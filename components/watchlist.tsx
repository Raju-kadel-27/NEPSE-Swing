"use client";

import { Star } from "lucide-react";
import { useMessages } from "@/components/locale";
import { useHydrated, useStored } from "@/components/stored";
import { watch } from "@/lib/i18n/messages/watch";
import { cn } from "@/lib/utils";
import { MAX_WATCH, parseList, parseSeen, unseenAlerts } from "@/lib/watchlist";

const LIST_KEY = "nepse-swing:watch";
const SEEN_KEY = "nepse-swing:watch-seen";

export function useWatchlist() {
  const [raw, set] = useStored(LIST_KEY, "[]");
  const list = parseList(raw);
  const save = (l: string[]) => set(JSON.stringify(l));
  return {
    list,
    has: (s: string) => list.includes(s),
    add: (s: string) => { if (!list.includes(s) && list.length < MAX_WATCH) save([...list, s]); },
    remove: (s: string) => save(list.filter((x) => x !== s)),
    full: list.length >= MAX_WATCH,
  };
}

export function useSeen(): [Record<string, string>, (v: Record<string, string>) => void] {
  const [raw, set] = useStored(SEEN_KEY, "{}");
  return [parseSeen(raw), (v) => set(JSON.stringify(v))];
}

// Number of watched stocks newly at a good price, for the My list tab; 0 until hydrated.
export function useAlertCount(buyNow: string[]) {
  const { list } = useWatchlist();
  const [seen] = useSeen();
  return useHydrated() ? unseenAlerts(list, buyNow, seen).length : 0;
}

export function AlertDot({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return <span className={cn("animate-rise inline-flex min-w-4.5 items-center justify-center rounded-full bg-success px-1 text-[10px] leading-4.5 font-bold text-white tabular-nums", className)}>{n}</span>;
}

// Star toggle for a stock page; the label changes so it reads well without the icon.
export function WatchButton({ symbol, className }: { symbol: string; className?: string }) {
  const t = useMessages(watch);
  const { has, add, remove, full } = useWatchlist();
  const on = useHydrated() && has(symbol);
  const blocked = !on && full;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t.removeAria(symbol) : t.addAria(symbol)}
      title={blocked ? t.full(MAX_WATCH) : undefined}
      disabled={blocked}
      onClick={() => (on ? remove(symbol) : add(symbol))}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50",
        on ? "border-warning/40 bg-warning/12 text-foreground" : "bg-background hover:border-primary/40 hover:bg-accent",
        className,
      )}
    >
      <Star className={cn("size-4 transition-transform duration-300", on ? "scale-110 fill-warning text-warning" : "text-muted-foreground")} />
      {on ? t.added : t.add}
    </button>
  );
}
