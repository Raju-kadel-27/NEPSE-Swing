import { AlertTriangle, ArrowLeft, CheckCircle2, LineChart } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InfoTip } from "@/components/info-tip";
import { type ChartPoint, PriceChart } from "@/components/price-chart";
import { ChangeText, ScoreMeter, ScoreRing, SignalBadge } from "@/components/score";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ZoneBar } from "@/components/zone-bar";
import { RupeeLine } from "@/components/picks/pick-card";
import { ExternalLinks } from "@/components/external-links";
import { AccumulationBadge, ResultsBadge } from "@/components/results-badges";
import { TrackRecord } from "@/components/track-record";
import { backtestFor, weakHistory } from "@/lib/backtest/results";
import { HorizonPicker } from "@/components/horizon-picker";
import { OddsCard } from "@/components/odds-card";
import { PositionCalculator } from "@/components/position-calculator";
import { Advanced } from "@/components/mode";
import { ReportCardView } from "@/components/report-card-view";
import { WatchButton } from "@/components/watchlist";
import { marketHealth } from "@/lib/market-health";
import { reportCard } from "@/lib/report-card";
import { getMarketOverview, getMeta, getPicks, getStock } from "@/lib/data";
import { DEFAULT_HORIZON, horizonQuery, parseHorizon, stockHref } from "@/lib/horizon";
import { npr, num, pctFrom } from "@/lib/format";
import { type Locale, localePath } from "@/lib/i18n/config";
import { tr } from "@/lib/i18n/dynamic";
import { common } from "@/lib/i18n/messages/common";
import { shared } from "@/lib/i18n/messages/shared";
import { stock as stockMsg } from "@/lib/i18n/messages/stock";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";
import { sma } from "@/lib/indicators";
import { shortDay } from "@/lib/market";
import { isBuyableToday } from "@/lib/scoring";
import { isCaution } from "@/lib/scoring/entry";
import { stockShare } from "@/lib/share";
import type { Pick } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  return (await getMeta()).symbols.map((symbol) => ({ symbol }));
}

export async function generateMetadata(props: PageProps<"/[lang]/stock/[symbol]">): Promise<Metadata> {
  const [symbol, lang] = await Promise.all([props.params.then((p) => p.symbol.toUpperCase()), getLang()]);
  const pick = (await getPicks(DEFAULT_HORIZON)).find((p) => p.symbol === symbol);
  if (!pick) return { title: symbol };
  const { title, description } = stockShare(pick, DEFAULT_HORIZON, lang);
  // Canonical drops ?h= so every holding period counts as one page for search.
  return pageMeta(lang, stockHref(symbol), { title, description, ogTitle: `${symbol}: ${pick.name}` });
}

// The one-sentence answer to "should I buy this today?"
function headline(p: Pick, weak: boolean, lang: Locale): string {
  const t = stockMsg[lang].headline;
  const range = `${common[lang].rs} ${num(p.entryLow, 0)}–${num(p.entryHigh, 0)}`;
  switch (p.signal) {
    case "ready":
    case "breakout":
      if (weak) return t.weak(p.symbol, range);
      return isBuyableToday(p) ? t.good(range) : t.fair(range);
    case "wait":
      return t.wait(num(p.entryHigh, 0));
    case "not_yet":
      return t.notYet;
    default:
      return t.avoid;
  }
}

const DECISION_STYLE: Record<Pick["signal"], string> = {
  ready: "border-success/40 bg-success/5",
  breakout: "border-primary/40 bg-primary/5",
  wait: "border-warning/40 bg-warning/5",
  not_yet: "border-border",
  avoid: "border-destructive/30 bg-destructive/5",
};

function PlanCell({ label, tip, value, sub, className }: { label: string; tip: string; value: string; sub?: string; className?: string }) {
  return (
    <div className="rounded-lg bg-background/70 px-3 py-2.5 ring-1 ring-foreground/5">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">{label} <InfoTip text={tip} /></div>
      <div className={cn("mt-0.5 text-lg font-semibold tabular-nums", className)}>{value}</div>
      {sub && <div className={cn("text-xs tabular-nums opacity-80", className)}>{sub}</div>}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/50 px-3 py-2.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function StockSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-16 w-72" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    </div>
  );
}

// params are read inside Suspense so navigation can show the skeleton instantly.
export default function StockPage(props: PageProps<"/[lang]/stock/[symbol]">) {
  return (
    <Suspense fallback={<StockSkeleton />}>
      <StockView params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function StockView({ params, searchParams }: { params: PageProps<"/[lang]/stock/[symbol]">["params"]; searchParams: PageProps<"/[lang]/stock/[symbol]">["searchParams"] }) {
  const [{ symbol }, query, lang] = await Promise.all([params, searchParams, getLang()]);
  const t = stockMsg[lang];
  const c = common[lang];
  const g = shared[lang].glossary;
  const horizon = parseHorizon(query.h);
  const [stock, picks, overview] = await Promise.all([getStock(symbol.toUpperCase()), getPicks(horizon.key), getMarketOverview()]);
  const pick = picks.find((p) => p.symbol === symbol.toUpperCase());
  if (!stock || !pick) notFound();

  const closes = stock.candles.map((c) => c.close);
  const s50 = sma(closes, 50), s200 = sma(closes, 200);
  const chart: ChartPoint[] = stock.candles
    .map((c, i) => ({ date: c.date, close: c.close, sma50: s50[i] == null ? null : +s50[i]!.toFixed(1), sma200: s200[i] == null ? null : +s200[i]!.toFixed(1) }))
    .slice(-180);
  const m = pick.metrics;
  const bt = backtestFor(horizon.key);
  const weak = weakHistory(bt.bySymbol[pick.symbol]);
  const hasLongAverages = m.sma50 !== null && m.sma200 !== null;
  const health = marketHealth({ market: overview.last, money: overview.money, up: overview.up, down: overview.down, byRegime: bt.byRegime, byMoney: bt.byMoney, lang });
  const card = reportCard({ pick, health, history: bt.bySymbol[pick.symbol], since: bt.from, lang });

  return (
    <div className="space-y-6">
      <Link href={localePath(lang, `/stocks${horizonQuery(horizon)}`)} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {t.allPicks}
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-card p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">{pick.symbol}</h1>
            <Badge variant="secondary">{pick.sector}</Badge>
          </div>
          <p className="text-muted-foreground">{pick.name}</p>
          <ExternalLinks symbol={pick.symbol} className="mt-2" />
        </div>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:flex-col sm:items-end sm:gap-2">
          <div className="sm:text-right">
            <div className="text-3xl font-semibold tabular-nums">{c.rs} {num(pick.price)}</div>
            <ChangeText pct={pick.changePct} className="text-sm" /> <span className="text-xs text-muted-foreground">{t.lastDay}</span>
          </div>
          <WatchButton symbol={pick.symbol} />
        </div>
      </header>

      <ReportCardView card={card} lang={lang} />

      <div className="rounded-2xl border bg-card px-4 py-3">
        <HorizonPicker current={horizon} basePath={stockHref(pick.symbol)} lang={lang} className="sm:justify-between" />
      </div>

      <Card className={cn("border-2 ring-0", isCaution(pick.signal, weak) ? DECISION_STYLE.wait : DECISION_STYLE[pick.signal])}>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <SignalBadge signal={pick.signal} weak={weak} lang={lang} />
              <span className="text-xs text-muted-foreground">{c.holdFor(c.horizonAdj[horizon.key])}</span>
              <AccumulationBadge p={pick} lang={lang} />
              <ResultsBadge p={pick} lang={lang} />
            </div>
            <p className="text-xl font-semibold tracking-tight sm:text-2xl">{headline(pick, weak, lang)}</p>
            <p className="text-sm text-muted-foreground">{tr(lang, pick.note)}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <PlanCell label={t.plan.buyAt} tip={g.buyAt} value={`${num(pick.entryLow, 0)}–${num(pick.entryHigh, 0)}`} />
            <PlanCell label={t.plan.sellIfBelow} tip={g.sellIfBelow} value={num(pick.stopLoss)} sub={t.plan.fromBuy(pctFrom(pick.stopLoss, pick.entryHigh).toFixed(1))} className="text-destructive" />
            <PlanCell label={t.plan.takeProfit} tip={g.takeProfit} value={num(pick.target)} sub={t.plan.fromBuy(`+${pctFrom(pick.target, pick.entryHigh).toFixed(1)}`)} className="text-success" />
            <PlanCell label={t.plan.sellableFrom} tip={g.sellable} value={shortDay(pick.sellableFrom)} sub={t.plan.ifBought(shortDay(pick.buyDate))} />
          </div>

          <ZoneBar stop={pick.stopLoss} low={pick.entryLow} high={pick.entryHigh} target={pick.target} price={pick.price} lang={lang} />
          <RupeeLine p={pick} lang={lang} className="text-sm" />
          <TrackRecord symbol={pick.symbol} stats={bt.bySymbol[pick.symbol]} from={bt.from} lang={lang} className="border-t pt-4" />
        </CardContent>
      </Card>

      <PositionCalculator key={`${pick.symbol}-${horizon.key}`} symbol={pick.symbol} entry={pick.entryHigh} stop={pick.stopLoss} />

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>{t.price}</CardTitle>
          <CardDescription>
            {chart.length >= 20 ? t.priceDesc(Math.min(chart.length, 180)) : t.collecting}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chart.length >= 20 ? (
            <PriceChart data={chart} stopLoss={pick.stopLoss} target={pick.target} />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 text-center text-sm text-muted-foreground">
              <LineChart className="size-8 opacity-50" />
              <p>{t.chartLater(chart.length)}</p>
              <p className="text-xs">{t.averages(num(m.avg120), num(m.avg180))}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Advanced>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>{t.whyGood}</CardTitle></CardHeader>
            <CardContent>
              {pick.reasons.length ? (
                <ul className="space-y-2.5 text-sm">
                  {pick.reasons.map((r) => <li key={r} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />{tr(lang, r)}</li>)}
                </ul>
              ) : <p className="text-sm text-muted-foreground">{t.nothing}</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>{t.watch}</CardTitle></CardHeader>
            <CardContent>
              {pick.flags.length ? (
                <ul className="space-y-2.5 text-sm">
                  {pick.flags.map((f) => <li key={f} className="flex gap-2"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />{tr(lang, f)}</li>)}
                </ul>
              ) : <p className="text-sm text-muted-foreground">{t.noFlags}</p>}
            </CardContent>
          </Card>
        </div>

        <OddsCard horizon={horizon} lang={lang} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">{c.qualityScore} <InfoTip text={g.score} /></CardTitle>
              <CardDescription>{t.qualityDesc(c.horizonAdj[horizon.key])}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <ScoreRing score={pick.total} size={72} lang={lang} />
                <p className="text-sm text-muted-foreground">
                  {pick.total >= 70 ? t.strong : pick.total >= 55 ? t.decent : t.weakOverall} {t.scale}
                </p>
              </div>
              <div className="space-y-3">
                <ScoreMeter label={c.part.fundamental} score={pick.fundamental} tip={g.company} />
                <ScoreMeter label={c.part.technical} score={pick.technical} tip={g.trend} />
                <ScoreMeter label={c.part.risk} score={pick.risk} tip={g.safety} />
              </div>
            </CardContent>
          </Card>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">{t.details}</h2>
          <Tabs defaultValue="numbers" className="gap-4">
            <TabsList>
              <TabsTrigger value="numbers">{t.tabs.numbers}</TabsTrigger>
              <TabsTrigger value="results">{t.tabs.results}</TabsTrigger>
              <TabsTrigger value="dividends">{t.tabs.dividends}</TabsTrigger>
            </TabsList>

            <TabsContent value="numbers">
              <Card>
                <CardContent>
                  <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Metric label={t.metric.eps} value={m.eps == null ? "–" : `${c.rs} ${num(m.eps)}`} />
                    <Metric label={t.metric.pe} value={num(m.pe)} />
                    <Metric label={t.metric.change1y} value={m.change1y == null ? t.metric.notEnough : `${m.change1y > 0 ? "+" : ""}${num(m.change1y)}%`} />
                    <Metric label={t.metric.pbv} value={num(m.pbv, 2)} />
                    <Metric label={t.metric.roe} value={m.roe == null ? "–" : `${num(m.roe)}%`} />
                    <Metric label={t.metric.growth} value={m.epsGrowthYoY == null ? t.metric.notEnough : `${(m.epsGrowthYoY * 100).toFixed(0)}%`} />
                    <Metric label={t.metric.rsi} value={m.rsi == null ? t.metric.notEnough : num(m.rsi)} />
                    <Metric label={t.metric.avg(hasLongAverages ? 50 : 120)} value={num(hasLongAverages ? m.sma50 : m.avg120)} />
                    <Metric label={t.metric.avg(hasLongAverages ? 200 : 180)} value={num(hasLongAverages ? m.sma200 : m.avg180)} />
                    <Metric label={t.metric.turnover} value={npr(m.avgTurnover)} />
                  </dl>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="results">
              <Card>
                <CardHeader><CardDescription>{t.resultsDesc}</CardDescription></CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow><TableHead>{t.quarterCols.quarter}</TableHead><TableHead className="text-right">{t.quarterCols.eps}</TableHead><TableHead className="text-right">{t.quarterCols.book}</TableHead><TableHead className="text-right">{t.quarterCols.roe}</TableHead></TableRow>
                    </TableHeader>
                    <TableBody>
                      {[...stock.quarters].reverse().map((q) => (
                        <TableRow key={`${q.fiscalYear}-${q.quarter}`}>
                          <TableCell>Q{q.quarter} {q.fiscalYear}</TableCell>
                          <TableCell className="text-right tabular-nums">{num(q.eps, 2)}</TableCell>
                          <TableCell className="text-right tabular-nums">{num(q.netWorthPerShare)}</TableCell>
                          <TableCell className="text-right tabular-nums">{num(q.roe)}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="dividends">
              <Card>
                <CardHeader><CardDescription>{t.dividendsDesc}</CardDescription></CardHeader>
                <CardContent>
                  {stock.actions.length ? (
                    <Table>
                      <TableHeader>
                        <TableRow><TableHead>{t.dividendCols.year}</TableHead><TableHead className="text-right">{t.dividendCols.cash}</TableHead><TableHead className="text-right">{t.dividendCols.bonus}</TableHead><TableHead className="text-right">{t.dividendCols.right}</TableHead></TableRow>
                      </TableHeader>
                      <TableBody>
                        {[...stock.actions].reverse().map((a) => (
                          <TableRow key={a.fiscalYear}>
                            <TableCell>{a.fiscalYear}</TableCell>
                            <TableCell className="text-right tabular-nums">{a.cashDividendPct}%</TableCell>
                            <TableCell className="text-right tabular-nums">{a.bonusPct}%</TableCell>
                            <TableCell className="text-right">{a.rightRatio ?? "–"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : <p className="text-sm text-muted-foreground">{t.noDividends}</p>}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      </Advanced>
    </div>
  );
}
