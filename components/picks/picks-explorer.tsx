"use client";

import { Hourglass, LayoutGrid, List, Search, SearchX, ShoppingCart, TableProperties } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useLang } from "@/components/locale";
import { useMode } from "@/components/mode";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { isBuyableToday, isPreferredPrice, PREFERRED_MAX_PRICE } from "@/lib/scoring";
import type { Horizon } from "@/lib/horizon";
import { picks as picksMsg } from "@/lib/i18n/messages/picks";
import type { Pick } from "@/lib/types";
import { PickCard } from "./pick-card";
import { PicksTable } from "./picks-table";

type Bucket = "buy" | "wait" | "all";
type View = "cards" | "table";

// Simple mode and phones get cards (the table needs ~900px); Pro mode on wide screens gets the full table.
const WIDE = "(min-width: 768px)";
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);
type SortKey = "total" | "nearest" | "rupees" | "upside" | "pe" | "symbol";
// Minimum net profit per share (after fees and tax) if the target is reached.
const MIN_GAINS = [0, 10, 20, 30, 50] as const;

const isWaiting = (p: Pick) => p.signal === "wait" || ((p.signal === "ready" || p.signal === "breakout") && !isBuyableToday(p));

const TABS: Record<Bucket, { icon: React.ElementType; filter: (p: Pick) => boolean; sort: SortKey }> = {
  buy: { icon: ShoppingCart, filter: isBuyableToday, sort: "total" },
  wait: { icon: Hourglass, filter: isWaiting, sort: "nearest" },
  all: { icon: TableProperties, filter: () => true, sort: "total" },
};

const SORTS: Record<SortKey, (a: Pick, b: Pick) => number> = {
  total: (a, b) => b.total - a.total,
  nearest: (a, b) => a.aboveZonePct - b.aboveZonePct,
  rupees: (a, b) => b.netGainPerUnit - a.netGainPerUnit,
  upside: (a, b) => b.target / b.entryHigh - a.target / a.entryHigh,
  pe: (a, b) => (a.metrics.pe ?? Infinity) - (b.metrics.pe ?? Infinity),
  symbol: (a, b) => a.symbol.localeCompare(b.symbol),
};

type PriceBand = "preferred" | "any";
const inBand = (p: Pick, band: PriceBand) => band === "any" || isPreferredPrice(p);

export function PicksExplorer({ picks, horizon, sparks, weak }: { picks: Pick[]; horizon: Horizon; sparks: Record<string, number[]>; weak: string[] }) {
  const [bucket, setBucket] = useState<Bucket>("buy");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("all");
  const [minGain, setMinGain] = useState("0");
  const [priceBand, setPriceBand] = useState<PriceBand>("preferred");
  const [sort, setSort] = useState<SortKey>(TABS.buy.sort);
  const [chosenView, setView] = useState<View | null>(null);
  const wide = useWide();
  const [mode] = useMode();
  const lang = useLang();
  const t = picksMsg[lang];
  const view: View = chosenView ?? (mode === "pro" && wide ? "table" : "cards");
  const weakSet = useMemo(() => new Set(weak), [weak]);

  const sectors = useMemo(() => [...new Set(picks.map((p) => p.sector))].sort(), [picks]);
  const counts = useMemo(
    () => Object.fromEntries((Object.keys(TABS) as Bucket[]).map((b) => [b, picks.filter((p) => TABS[b].filter(p) && (b === "all" || inBand(p, priceBand))).length])) as Record<Bucket, number>,
    [picks, priceBand],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return picks
      .filter(TABS[bucket].filter)
      .filter((p) => sector === "all" || p.sector === sector)
      .filter((p) => p.netGainPerUnit >= Number(minGain))
      .filter((p) => bucket === "all" || inBand(p, priceBand))
      .filter((p) => !q || p.symbol.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
      .sort(SORTS[sort]);
  }, [picks, bucket, sector, minGain, priceBand, query, sort]);

  const switchTab = (b: Bucket) => {
    setBucket(b);
    setSort(TABS[b].sort);
  };

  return (
    <div className="space-y-4">
      <Tabs value={bucket} onValueChange={(v) => switchTab(v as Bucket)} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <TabsList className="h-auto w-max justify-start gap-1 p-1">
          {(Object.keys(TABS) as Bucket[]).map((b) => {
            const T = TABS[b];
            return (
              <TabsTrigger key={b} value={b} className="flex-none gap-1.5 px-3 py-1.5">
                <T.icon className="size-4" />
                {t.tabs[b].label}
                <span className="rounded-full bg-background/60 px-1.5 text-xs tabular-nums text-muted-foreground">{counts[b]}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
      <p className="text-sm text-muted-foreground">{t.tabs[bucket].hint}</p>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="pl-8" aria-label={t.searchAria} />
        </div>
        <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-1 lg:overflow-visible lg:px-0">
          <Select value={sector} onValueChange={setSector}>
            <SelectTrigger className="w-40 shrink-0" aria-label={t.sector}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.allSectors}</SelectItem>
              {sectors.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={priceBand} onValueChange={(v) => setPriceBand(v as PriceBand)}>
            <SelectTrigger className="w-36 shrink-0" aria-label={t.priceRange}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="preferred">{t.under(PREFERRED_MAX_PRICE)}</SelectItem>
              <SelectItem value="any">{t.anyPrice}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={minGain} onValueChange={setMinGain}>
            <SelectTrigger className="w-44 shrink-0" aria-label={t.minProfit}><SelectValue /></SelectTrigger>
            <SelectContent>
              {MIN_GAINS.map((g) => <SelectItem key={g} value={String(g)}>{g ? t.profitAtLeast(g) : t.anyProfit}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-48 shrink-0" aria-label={t.sortAria}><SelectValue /></SelectTrigger>
            <SelectContent>
              {(Object.keys(SORTS) as SortKey[]).map((k) => <SelectItem key={k} value={k}>{t.sortBy(t.sorts[k])}</SelectItem>)}
            </SelectContent>
          </Select>
          <ToggleGroup type="single" variant="outline" value={view} onValueChange={(v) => v && setView(v as View)} aria-label={t.view} className="ml-auto shrink-0">
            <ToggleGroupItem value="cards" aria-label={t.cardView}><LayoutGrid className="size-4" /></ToggleGroupItem>
            <ToggleGroupItem value="table" aria-label={t.tableView}><List className="size-4" /></ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center text-sm text-muted-foreground">
          <SearchX className="size-6" />
          {query || sector !== "all" || minGain !== "0" || priceBand !== "any" ? t.noMatch : t.nothing}
        </div>
      ) : view === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => <PickCard key={p.symbol} p={p} horizon={horizon} lang={lang} spark={sparks[p.symbol]} weak={weakSet.has(p.symbol)} />)}
        </div>
      ) : (
        <PicksTable picks={shown} horizon={horizon} sparks={sparks} weak={weakSet} />
      )}
    </div>
  );
}
