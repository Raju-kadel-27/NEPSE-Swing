import { CalendarDays, ChevronDown, CircleDollarSign, Crosshair, Landmark, Lightbulb, ListChecks, Megaphone, ShieldCheck, Target, TrendingDown } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { HorizonPicker } from "@/components/horizon-picker";
import { MarketHealthCard } from "@/components/market-health-card";
import { MarketStrip } from "@/components/market-strip";
import { OddsCard } from "@/components/odds-card";
import { PicksExplorer } from "@/components/picks/picks-explorer";
import { ZoneAlerts } from "@/components/picks/zone-alerts";
import { TipCheckForm } from "@/components/tip-check-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { backtestFor, weakHistory } from "@/lib/backtest/results";
import { getMarketOverview, getMeta, getPicks, getSparklines, getZoneChanges } from "@/lib/data";
import { longDate } from "@/lib/format";
import { type Horizon, parseHorizon } from "@/lib/horizon";
import { shortDay, tradeWindow } from "@/lib/market";
import { marketHealth } from "@/lib/market-health";
import { isBuyableToday, isPreferredPrice, PREFERRED_MAX_PRICE } from "@/lib/scoring";
import { BEAR_MIN_SCORE } from "@/lib/scoring/entry";
import { TIGHT_RATE } from "@/lib/scoring/money";

const steps = (h: Horizon) => [
  { icon: ListChecks, title: "Pick a stock", text: "Start with At buy price: good stocks trading at a sensible price right now. Read why, and what to watch, before you buy." },
  { icon: CircleDollarSign, title: "Buy inside the range", text: "Place a limit order in the Buy at range. Never chase above the top number." },
  { icon: ShieldCheck, title: "Set your exits", text: `Sell if it closes below the stop. Take profit near the target within ${h.label}.` },
];

function HomeSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-9 w-full max-w-xl" />
      </div>
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
      </div>
    </div>
  );
}

// searchParams are read inside Suspense so switching holding period streams in behind a skeleton.
export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeView searchParams={props.searchParams} />
    </Suspense>
  );
}

async function HomeView({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const horizon = parseHorizon((await searchParams).h);
  const [ds, picks, overview, zone, sparks] = await Promise.all([getMeta(), getPicks(horizon.key), getMarketOverview(), getZoneChanges(horizon.key), getSparklines()]);
  const market = overview.last;
  const buyToday = picks.filter((p) => isBuyableToday(p) && isPreferredPrice(p)).length;
  const { buyDate } = tradeWindow(ds.asOf);
  const bt = backtestFor(horizon.key);
  const bySymbol = bt.bySymbol;
  const health = marketHealth({ market, money: overview.money, up: overview.up, down: overview.down, byRegime: bt.byRegime, byMoney: bt.byMoney });
  const tipOptions = picks.map((p) => ({ symbol: p.symbol, name: p.name })).sort((a, b) => a.symbol.localeCompare(b.symbol));
  const weak = picks.filter((p) => weakHistory(bySymbol[p.symbol])).map((p) => p.symbol);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border bg-card">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent),radial-gradient(40%_70%_at_100%_100%,color-mix(in_oklch,var(--success)_10%,transparent),transparent)]" />
        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10 lg:p-8">
          <div className="space-y-4">
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border bg-background/70 py-1 pr-3 pl-2.5 text-xs font-medium backdrop-blur">
              <CalendarDays className="size-3.5 text-primary" />
              <span>Buy window: {shortDay(buyDate)}</span>
              <span className="text-muted-foreground">· from {longDate(ds.asOf)} close</span>
            </p>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]">
              {buyToday > 0
                ? <><span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent tabular-nums">{buyToday}</span> {buyToday === 1 ? "stock" : "stocks"} under Rs {PREFERRED_MAX_PRICE} at their buy price for a {horizon.adj} hold</>
                : <>No stocks at a good buying price for a {horizon.adj} hold</>}
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Not tips. Check any NEPSE stock against its real numbers: where to buy, where to cut a loss, where to take profit, and how often trades like it actually made money.
            </p>
            <ul className="flex flex-wrap gap-2 text-xs font-medium">
              {[
                { icon: Crosshair, label: "Buy range", tone: "text-primary" },
                { icon: ShieldCheck, label: "Stop-loss", tone: "text-destructive" },
                { icon: Target, label: "Profit target", tone: "text-success" },
              ].map((f) => (
                <li key={f.label} className="inline-flex items-center gap-1.5 rounded-lg border bg-background/70 px-2.5 py-1.5 backdrop-blur">
                  <f.icon className={`size-3.5 ${f.tone}`} /> {f.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2.5 rounded-2xl border bg-background/80 p-4 shadow-sm backdrop-blur lg:w-[22rem]">
            <HorizonPicker current={horizon} className="sm:flex-col sm:items-start sm:gap-2.5 [&>nav]:w-full" />
            <p className="text-xs text-muted-foreground">
              Buy ranges, stops and targets update for the period you pick. <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-destructive" /> lost money on average</span>
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <MarketHealthCard health={health} horizonAdj={horizon.adj} />
        <section aria-label="Check a tip" className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:p-5">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Check a tip</p>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Megaphone className="size-4 text-primary" /> Saw a stock tipped on Facebook?</h2>
          <p className="text-sm text-muted-foreground">Type it here. We look for pump signs, check you could sell it, and show its results and our track record on it.</p>
          <TipCheckForm options={tipOptions} className="mt-auto" />
          <p className="text-xs text-muted-foreground">New to shares? <Link href="/learn" className="font-medium text-primary underline-offset-4 hover:underline">One-minute lessons</Link></p>
        </section>
      </div>

      <MarketStrip {...overview} checked={picks.length} />

      <OddsCard horizon={horizon} />

      {overview.money?.tight && (
        <Alert className="border-destructive/40 bg-destructive/5">
          <Landmark className="text-destructive" />
          <AlertTitle>Money is tight</AlertTitle>
          <AlertDescription>
            Banks are lending to each other at {overview.money.rate}% (NRB interbank rate, 30-day average). In the 2016-2026 backtest, buys made while
            this rate was {TIGHT_RATE}% or more lost money on average, whatever their score, so no stock is shown as a buy until it eases.
          </AlertDescription>
        </Alert>
      )}

      {market?.regime === "bear" && (
        <Alert className="border-destructive/40 bg-destructive/5">
          <TrendingDown className="text-destructive" />
          <AlertTitle>The market is falling</AlertTitle>
          <AlertDescription>
            Only {Math.round(market.breadth * 100)}% of stocks are above their 50-day average and the market index is below its own. Most buys lose
            money in this phase, so only stocks scoring {BEAR_MIN_SCORE}+ are shown as buys. Keep positions small, or wait for the market to turn.
          </AlertDescription>
        </Alert>
      )}

      <ZoneAlerts entered={zone.entered} near={zone.near} picks={picks} horizon={horizon} />

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Picks</h2>
          <details className="group w-full rounded-xl border bg-card text-sm open:pb-1 sm:w-auto sm:min-w-80">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
              <Lightbulb className="size-4 text-primary" /> New here? How to use these picks
              <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" />
            </summary>
            <ol className="space-y-3 px-3 pt-1 pb-2">
              {steps(horizon).map((st, i) => (
                <li key={st.title} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><st.icon className="size-3.5" /></span>
                  <div>
                    <p className="font-medium">{i + 1}. {st.title}</p>
                    <p className="text-xs text-muted-foreground">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        </div>
        <PicksExplorer key={horizon.key} picks={picks} horizon={horizon} sparks={sparks} weak={weak} />
      </section>
    </div>
  );
}
