"use client";

import { ArrowRight, BellRing, Plus, Search, Star, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "@/components/locale";
import { ChangeText } from "@/components/score";
import { useHydrated } from "@/components/stored";
import { Skeleton } from "@/components/ui/skeleton";
import { useSeen, useWatchlist } from "@/components/watchlist";
import { num } from "@/lib/format";
import { stockHref } from "@/lib/horizon";
import { localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { watch } from "@/lib/i18n/messages/watch";
import { cn } from "@/lib/utils";
import { isNew, MAX_WATCH, markSeen, sortRows, type WatchRow, type WatchStatus } from "@/lib/watchlist";

const TONE: Record<WatchStatus, string> = {
  buy: "bg-success/12 text-success",
  near: "bg-primary/10 text-primary",
  wait: "bg-muted text-muted-foreground",
  falling: "bg-warning/15 text-foreground",
  poor: "bg-warning/15 text-foreground",
  avoid: "bg-destructive/10 text-destructive",
};

function AddForm({ rows, onAdd, full }: { rows: WatchRow[]; onAdd: (s: string) => void; full: boolean }) {
  const lang = useLang();
  const t = watch[lang];
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = value.trim().toUpperCase();
    if (!s) return;
    if (!rows.some((r) => r.symbol === s)) return setError(t.form.unknown(s));
    onAdd(s);
    setValue("");
    setError("");
  };
  return (
    <form onSubmit={submit} className="space-y-1.5">
      <div className="flex gap-2">
        <label htmlFor="watch-symbol" className="sr-only">{t.form.label}</label>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="watch-symbol"
            list="watch-symbols"
            autoComplete="off"
            autoCapitalize="characters"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(""); }}
            placeholder={t.form.placeholder}
            disabled={full}
            aria-invalid={!!error}
            aria-describedby={error ? "watch-error" : undefined}
            className="h-11 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          />
          <datalist id="watch-symbols">
            {rows.map((r) => <option key={r.symbol} value={r.symbol}>{r.name}</option>)}
          </datalist>
        </div>
        <button type="submit" disabled={full} className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform active:scale-[0.97] disabled:opacity-50">
          <Plus className="size-4" /> {t.form.submit}
        </button>
      </div>
      {(error || full) && <p id="watch-error" role="alert" className="text-sm text-destructive">{error || t.full(MAX_WATCH)}</p>}
    </form>
  );
}

function Row({ r, fresh, index, onRemove }: { r: WatchRow; fresh: boolean; index: number; onRemove: () => void }) {
  const lang = useLang();
  const t = watch[lang];
  const rs = (v: number) => `${common[lang].rs} ${num(v, 0)}`;
  const say = {
    buy: t.say.buy(rs(r.entryLow), rs(r.entryHigh)),
    near: t.say.near(num(Math.max(r.aboveZonePct, 0.1), 1), rs(r.entryHigh)),
    wait: r.price <= r.entryHigh ? t.say.waitIn : t.say.wait(rs(r.entryHigh)),
    falling: t.say.falling,
    poor: t.say.poor,
    avoid: t.say.avoid,
  }[r.status];
  return (
    <li style={{ animationDelay: `${index * 60}ms` }} className={cn("animate-rise relative rounded-2xl border bg-card transition-colors hover:border-primary/40", fresh && "border-success/50 ring-1 ring-success/30")}>
      <Link href={localePath(lang, stockHref(r.symbol))} className="flex flex-col gap-2 rounded-2xl p-4 pr-14 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-row sm:items-center sm:gap-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-semibold">{r.symbol}</span>
            {fresh && <span className="rounded-full bg-success px-2 py-0.5 text-[11px] font-bold text-white uppercase">{t.newTag}</span>}
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", TONE[r.status])}>{t.status[r.status]}</span>
          </div>
          <p className="truncate text-sm text-muted-foreground">{r.name}</p>
          <p className="mt-1.5 text-[15px] leading-snug">{say}</p>
        </div>
        <div className="shrink-0 sm:text-right">
          <span className="text-lg font-semibold tabular-nums">{common[lang].rs} {num(r.price)}</span>{" "}
          <ChangeText pct={r.changePct} className="text-sm" />
        </div>
      </Link>
      <button type="button" onClick={onRemove} aria-label={t.removeAria(r.symbol)} className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
        <X className="size-4" />
      </button>
    </li>
  );
}

// The list itself: watched stocks with plain status, newly at a good price first; visiting marks alerts as seen.
export function WatchlistView({ rows, buyNow, asOf, updated }: { rows: WatchRow[]; buyNow: string[]; asOf: string; updated: string }) {
  const lang = useLang();
  const t = watch[lang];
  const hydrated = useHydrated();
  const { list, add, remove, full } = useWatchlist();
  const [seen, setSeen] = useSeen();

  const next = markSeen(list, buyNow, seen, asOf);
  const changed = JSON.stringify(next) !== JSON.stringify(seen);
  // Seen lives in localStorage, not React state, so writing it here only syncs storage.
  useEffect(() => { if (hydrated && changed) setSeen(next); });

  if (!hydrated) return <div className="space-y-3"><Skeleton className="h-11 w-full rounded-xl" /><Skeleton className="h-28 w-full rounded-2xl" /><Skeleton className="h-28 w-full rounded-2xl" /></div>;

  const fresh = (s: string) => isNew(s, buyNow, seen, asOf);
  const bySymbol = new Map(rows.map((r) => [r.symbol, r]));
  const mine = sortRows(list.flatMap((s) => bySymbol.get(s) ?? []), list, fresh);
  const gone = list.filter((s) => !bySymbol.has(s));
  const good = mine.filter((r) => r.status === "buy").length;

  return (
    <div className="space-y-5">
      <AddForm rows={rows} onAdd={add} full={full} />

      {good > 0 && (
        <div className="animate-rise flex items-start gap-3 rounded-2xl bg-success/10 p-4">
          <BellRing className="mt-0.5 size-5 shrink-0 text-success" />
          <div>
            <p className="font-semibold">{t.alertTitle(good)}</p>
            <p className="text-sm text-muted-foreground">{t.alertText}</p>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <div className="animate-rise flex flex-col items-center gap-3 rounded-2xl border border-dashed p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-warning/12"><Star className="size-6 fill-warning text-warning" /></span>
          <p className="text-lg font-semibold">{t.emptyTitle}</p>
          <p className="max-w-md text-muted-foreground">{t.emptyText}</p>
          <Link href={localePath(lang, "/stocks")} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            {t.browse} <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {mine.map((r, i) => <Row key={r.symbol} r={r} index={i} fresh={fresh(r.symbol)} onRemove={() => remove(r.symbol)} />)}
          {gone.map((s) => (
            <li key={s} className="flex items-center justify-between gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
              {t.gone(s)}
              <button type="button" onClick={() => remove(s)} aria-label={t.removeAria(s)} className="flex size-9 items-center justify-center rounded-lg hover:bg-accent"><X className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-1 text-sm text-muted-foreground">
        <p>{updated}</p>
        <p>{t.pushSoon}</p>
      </div>
    </div>
  );
}
