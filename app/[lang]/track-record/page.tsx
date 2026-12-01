import { ChartNoAxesCombined, ChevronDown, History, Info, ListChecks } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HorizonPicker } from "@/components/horizon-picker";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Stats } from "@/lib/backtest";
import { backtestFor, oddsFor } from "@/lib/backtest/results";
import { getTrackRecord } from "@/lib/data";
import { longDate, num, signedPct } from "@/lib/format";
import { type Horizon, parseHorizon, stockHref } from "@/lib/horizon";
import { PREFERRED_MAX_PRICE } from "@/lib/scoring";
import { type GradedPick, type MoveSummary, type Status, summarizeMoves, summarizeTrack, type TrackSummary } from "@/lib/track";
import { type Locale, localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { trackRecord } from "@/lib/i18n/messages/track-record";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = trackRecord[lang];
  return pageMeta(lang, "/track-record", { title: t.metaTitle, description: t.metaDescription });
}

type T = (typeof trackRecord)["en"];

// Below this many finished trades the averages are mostly noise.
const MIN_CLOSED = 30;
const MAX_ROWS = 300;

const STATUS_CLS: Record<Status, string> = {
  waiting: "bg-muted text-muted-foreground",
  missed: "bg-muted text-muted-foreground",
  open: "bg-primary/10 text-primary",
  target: "bg-success/10 text-success",
  stop: "bg-destructive/10 text-destructive",
  time: "bg-warning/10 text-warning",
};

const tone = (x: number | null) => (x == null ? "" : x > 0 ? "text-success" : x < 0 ? "text-destructive" : "");
const pct = (x: number | null) => (x == null ? "–" : signedPct(x, 1));

export default function TrackRecordPage(props: PageProps<"/[lang]/track-record">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <TrackView searchParams={props.searchParams} />
    </Suspense>
  );
}

async function TrackView({ searchParams }: { searchParams: PageProps<"/[lang]/track-record">["searchParams"] }) {
  const horizon = parseHorizon((await searchParams).h);
  const [{ since, picks }, lang] = await Promise.all([getTrackRecord(horizon.key), getLang()]);
  const t = trackRecord[lang];
  const label = common[lang].horizonLabel[horizon.key];
  const closed = summarizeTrack(picks).closed;
  const cheap = picks.filter((p) => p.price < PREFERRED_MAX_PRICE);
  const bt = backtestFor(horizon.key).strategies.buy_now_regime;

  return (
    <div className="space-y-8">
      <PageHeader
        icon={History}
        eyebrow={t.eyebrow}
        title={t.title}
        aside={<>
          <HorizonPicker current={horizon} basePath="/track-record" lang={lang} className="sm:flex-col sm:items-start sm:gap-2.5 [&>nav]:w-full" />
          <p className="text-sm text-muted-foreground">{since ? t.since(longDate(since)) : t.noSince}</p>
        </>}
      >
        <p>{t.intro}</p>
        <details className="group text-sm">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-1 font-medium text-foreground [&::-webkit-details-marker]:hidden">
            {t.howGrade} <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 text-muted-foreground">{t.gradeText(label)}</p>
        </details>
      </PageHeader>

      {!since ? (
        <BacktestView horizon={horizon} lang={lang} />
      ) : (
        <Tabs defaultValue="results" className="gap-6">
          <TabsList className="h-auto! w-full sm:w-fit">
            <TabsTrigger value="results" className="px-3 py-1.5"><ListChecks /> {t.tabResults}</TabsTrigger>
            <TabsTrigger value="moves" className="px-3 py-1.5"><ChartNoAxesCombined /> {t.tabMoves}</TabsTrigger>
          </TabsList>
          <TabsContent value="results" className="space-y-6">
            {closed < MIN_CLOSED && (
              <Alert>
                <Info />
                <AlertTitle>{t.tooEarly}</AlertTitle>
                <AlertDescription>
                  {t.tooEarlyText(closed, common[lang].horizonAdj[horizon.key], MIN_CLOSED, signedPct(bt.avgNetPct, 1), Math.round(bt.winRate * 100))}
                </AlertDescription>
              </Alert>
            )}
            <div className="grid gap-6 lg:grid-cols-2">
              <SummaryBlock title={t.headline(PREFERRED_MAX_PRICE)} s={summarizeTrack(cheap)} t={t} />
              <SummaryBlock title={t.allPicks} s={summarizeTrack(picks)} t={t} />
            </div>
            <p className="text-sm text-muted-foreground">
              {t.typicalNote(backtestFor(horizon.key).from.slice(0, 4), backtestFor(horizon.key).to.slice(0, 4), signedPct(bt.avgNetPct, 1), Math.round(bt.winRate * 100))}
            </p>
            <PicksLog picks={picks} horizon={horizon} lang={lang} />
            {closed < MIN_CLOSED && <BacktestView horizon={horizon} lang={lang} live />}
          </TabsContent>
          <TabsContent value="moves" className="space-y-6">
            <MovesView picks={picks} cheap={cheap} horizon={horizon} lang={lang} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function SummaryBlock({ title, s, t: { summary: t } }: { title: string; s: TrackSummary; t: T }) {
  const tiles = [
    { label: t.picks, value: num(s.picks, 0), sub: t.picksSub(s.waiting, s.missed) },
    { label: t.closed, value: num(s.closed, 0), sub: t.closedSub(s.targets, s.stops, s.timeExits) },
    { label: t.winners, value: s.winRate == null ? "–" : `${Math.round(s.winRate * 100)}%`, sub: t.winnersSub },
    { label: t.avg, value: pct(s.avgNetPct), sub: t.median(pct(s.medianNetPct)), cls: tone(s.avgNetPct) },
    { label: t.market, value: pct(s.avgMarketPct), sub: t.marketSub, cls: tone(s.avgMarketPct) },
    { label: t.open, value: num(s.open, 0), sub: s.openAvgNetPct == null ? t.noOpen : t.ifSold(pct(s.openAvgNetPct)), cls: "" },
  ];
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((x) => (
          <Card key={x.label} size="sm">
            <CardContent>
              <p className="text-xs text-muted-foreground">{x.label}</p>
              <p className={cn("mt-1 text-xl font-semibold tabular-nums", x.cls)}>{x.value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{x.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function PicksLog({ picks, horizon, lang }: { picks: GradedPick[]; horizon: Horizon; lang: Locale }) {
  const tr = trackRecord[lang];
  const t = tr.log;
  const rows = picks.slice(0, MAX_ROWS);
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{t.title}</h2>
      <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="pl-4">{t.pickedOn}</TableHead>
              <TableHead>{t.stock}</TableHead>
              <TableHead className="hidden text-right md:table-cell">{t.buyAt}</TableHead>
              <TableHead className="hidden text-right lg:table-cell">{t.stop}</TableHead>
              <TableHead className="hidden text-right lg:table-cell">{t.target}</TableHead>
              <TableHead>{t.result}</TableHead>
              <TableHead className="hidden text-right sm:table-cell">{t.bought}</TableHead>
              <TableHead className="hidden text-right sm:table-cell">{t.soldNow}</TableHead>
              <TableHead className="text-right">{t.net}</TableHead>
              <TableHead className="hidden pr-4 text-right md:table-cell">{t.typical}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={`${p.symbol}-${p.asOf}`}>
                <TableCell className="pl-4 whitespace-nowrap tabular-nums">{longDate(p.asOf)}</TableCell>
                <TableCell>
                  <Link href={localePath(lang, stockHref(p.symbol, horizon))} className="font-semibold hover:underline">{p.symbol}</Link>
                  <div className="max-w-40 truncate text-xs text-muted-foreground">{p.price >= PREFERRED_MAX_PRICE ? t.notHeadline(num(p.price, 0)) : p.sector}</div>
                </TableCell>
                <TableCell className="hidden text-right tabular-nums md:table-cell">{num(p.entryLow, 0)}–{num(p.entryHigh, 0)}</TableCell>
                <TableCell className="hidden text-right tabular-nums text-destructive lg:table-cell">{num(p.stopLoss, 0)}</TableCell>
                <TableCell className="hidden text-right tabular-nums text-success lg:table-cell">{num(p.target, 0)}</TableCell>
                <TableCell>
                  <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CLS[p.status])}>{tr.status[p.status]}</span>
                  {p.exitDate && p.status !== "open" && <div className="mt-1 text-xs text-muted-foreground">{longDate(p.exitDate)}</div>}
                </TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{num(p.entry, 1)}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{num(p.exit, 1)}</TableCell>
                <TableCell className={cn("text-right font-medium tabular-nums", tone(p.netPct))}>{pct(p.netPct)}</TableCell>
                <TableCell className={cn("hidden pr-4 text-right tabular-nums md:table-cell", tone(p.marketPct))}>{pct(p.marketPct)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {picks.length > MAX_ROWS && <p className="text-xs text-muted-foreground">{t.showing(MAX_ROWS, picks.length)}</p>}
      <p className="text-sm text-muted-foreground">{t.note}</p>
    </section>
  );
}

function MovesView({ picks, cheap, horizon, lang }: { picks: GradedPick[]; cheap: GradedPick[]; horizon: Horizon; lang: Locale }) {
  const tr = trackRecord[lang];
  const t = tr.moves;
  const all = summarizeMoves(picks);
  return (
    <>
      <p className="max-w-3xl text-sm text-muted-foreground">{t.intro(common[lang].horizonLabel[horizon.key])}</p>
      {all.tracked === 0 ? (
        <Alert>
          <Info />
          <AlertTitle>{t.nothing}</AlertTitle>
          <AlertDescription>{t.nothingText}</AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <MoveBlock title={tr.headline(PREFERRED_MAX_PRICE)} s={summarizeMoves(cheap)} t={tr} />
          <MoveBlock title={tr.allPicks} s={all} t={tr} />
        </div>
      )}
      <MovesLog picks={picks} horizon={horizon} lang={lang} />
    </>
  );
}

const share = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");

function MoveBlock({ title, s, t: { moves: t, summary } }: { title: string; s: MoveSummary; t: T }) {
  const tiles = [
    { label: t.up, value: share(s.up, s.tracked), sub: t.upSub(s.up, s.tracked) },
    { label: t.inProfit, value: share(s.inProfit, s.tracked), sub: t.afterCosts },
    { label: t.avgChange, value: pct(s.avgChangePct), sub: summary.median(pct(s.medianChangePct)), cls: tone(s.avgChangePct) },
    { label: t.best, value: pct(s.avgBestPct), sub: t.bestSub, cls: tone(s.avgBestPct) },
    { label: t.halfway, value: share(s.halfway, s.tracked), sub: t.reachedSub(s.reachedTarget) },
    { label: summary.market, value: pct(s.avgMarketPct), sub: summary.marketSub, cls: tone(s.avgMarketPct) },
  ];
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((x) => (
          <Card key={x.label} size="sm">
            <CardContent>
              <p className="text-xs text-muted-foreground">{x.label}</p>
              <p className={cn("mt-1 text-xl font-semibold tabular-nums", x.cls)}>{x.value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{x.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

// Bar from the buy price (0%) to the target (100%), filled to the best price reached.
function TargetBar({ reach, target, t }: { reach: number | null; target: number; t: T["moves"] }) {
  if (reach == null) return <span className="text-xs text-muted-foreground">–</span>;
  const p = Math.round(reach * 100);
  return (
    <div className="min-w-28 space-y-1">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={t.toTarget(p)}>
        <div className={cn("h-full rounded-full", p >= 100 ? "bg-success" : p >= 50 ? "bg-primary" : "bg-muted-foreground/40")} style={{ width: `${p}%` }} />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">{p >= 100 ? t.reached : t.ofWay(p)} · {num(target, 0)}</p>
    </div>
  );
}

function MovesLog({ picks, horizon, lang }: { picks: GradedPick[]; horizon: Horizon; lang: Locale }) {
  const tr = trackRecord[lang];
  const t = tr.moves;
  const rows = picks.filter((p) => p.move && p.move.days > 0).slice(0, MAX_ROWS);
  if (!rows.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{tr.log.title}</h2>
      <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="pl-4">{tr.log.pickedOn}</TableHead>
              <TableHead>{tr.log.stock}</TableHead>
              <TableHead className="hidden text-right sm:table-cell">{t.from}</TableHead>
              <TableHead className="hidden text-right sm:table-cell">{t.now}</TableHead>
              <TableHead className="text-right">{t.change}</TableHead>
              <TableHead className="hidden text-right md:table-cell">{t.bestWorst}</TableHead>
              <TableHead className="hidden lg:table-cell">{t.toward}</TableHead>
              <TableHead className="hidden pr-4 md:table-cell">{t.byPlan}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => {
              const m = p.move!;
              return (
                <TableRow key={`${p.symbol}-${p.asOf}`}>
                  <TableCell className="pl-4 whitespace-nowrap tabular-nums">{longDate(p.asOf)}</TableCell>
                  <TableCell>
                    <Link href={localePath(lang, stockHref(p.symbol, horizon))} className="font-semibold hover:underline">{p.symbol}</Link>
                    <div className="text-xs text-muted-foreground">{t.days(m.days)}</div>
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {num(m.from, 1)}
                    <div className="text-xs text-muted-foreground">{m.bought ? t.boughtLabel : t.pickDayClose}</div>
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {num(m.last, 1)}
                    <div className="text-xs text-muted-foreground">{longDate(m.lastDate)}</div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    <span className={cn("font-medium", tone(m.changePct))}>{pct(m.changePct)}</span>
                    <div className={cn("text-xs", m.netIfSoldPct > 0 ? "text-success" : "text-muted-foreground")}>{t.afterCostsShort(pct(m.netIfSoldPct))}</div>
                  </TableCell>
                  <TableCell className="hidden text-right whitespace-nowrap tabular-nums md:table-cell">
                    <span className="text-success">{pct(m.bestPct)}</span> <span className="text-muted-foreground">/</span> <span className="text-destructive">{pct(m.worstPct)}</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell"><TargetBar reach={m.targetReach} target={p.levels.target} t={t} /></TableCell>
                  <TableCell className="hidden pr-4 md:table-cell">
                    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CLS[p.status])}>{tr.status[p.status]}</span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <p className="text-sm text-muted-foreground">{t.note}</p>
    </section>
  );
}

// Until live results are meaningful: the same rules replayed on past prices, clearly labelled, with every year so bad years show.
function BacktestView({ horizon, lang, live }: { horizon: Horizon; lang: Locale; live?: boolean }) {
  const t = trackRecord[lang].backtest;
  const bt = backtestFor(horizon.key);
  const s = oddsFor(horizon.key);
  const years = Object.entries(bt.byYear).filter(([, y]) => y.n > 0).sort(([a], [b]) => b.localeCompare(a));
  const tiles = [
    { label: t.trades, value: s.n.toLocaleString("en-IN"), sub: t.tradesSub(bt.from.slice(0, 4), bt.to.slice(0, 4)) },
    { label: t.winners, value: `${Math.round(s.winRate * 100)}%`, sub: t.afterCosts },
    { label: t.typical, value: pct(s.medianNetPct), sub: t.typicalSub, cls: tone(s.medianNetPct) },
    { label: t.avg, value: pct(s.avgNetPct), sub: s.avgNetPct > 0 && s.avgNetPct > s.medianNetPct ? t.lifted : t.afterCosts, cls: tone(s.avgNetPct) },
    { label: t.hitStop, value: `${Math.round(s.stopRate * 100)}%`, sub: t.hitTarget(Math.round(s.targetRate * 100)) },
    { label: t.worstRun, value: num(s.worstLosingStreak, 0), sub: t.worstRunSub },
  ];
  return (
    <div className="space-y-6">
      <Alert>
        <Info />
        <AlertTitle>{live ? t.liveTitle : t.noLiveTitle}</AlertTitle>
        <AlertDescription>
          {t.text} {live ? t.liveGoes(MIN_CLOSED) : t.replaces}
        </AlertDescription>
      </Alert>
      <section className="space-y-3">
        <h2 className="font-semibold">{t.heading(common[lang].horizonAdj[horizon.key])}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {tiles.map((x) => (
            <Card key={x.label} size="sm">
              <CardContent>
                <p className="text-xs text-muted-foreground">{x.label}</p>
                <p className={cn("mt-1 text-xl font-semibold tabular-nums", x.cls)}>{x.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{x.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <YearTable years={years} t={trackRecord[lang].years} />
    </div>
  );
}

function YearTable({ years, t }: { years: [string, Stats][]; t: T["years"] }) {
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{t.title}</h2>
      <p className="text-sm text-muted-foreground">{t.intro}</p>
      <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="pl-4">{t.year}</TableHead>
              <TableHead className="text-right">{t.trades}</TableHead>
              <TableHead className="text-right">{t.winners}</TableHead>
              <TableHead className="text-right">{t.typical}</TableHead>
              <TableHead className="pr-4 text-right">{t.average}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {years.map(([y, st]) => (
              <TableRow key={y}>
                <TableCell className="pl-4 tabular-nums">{y}</TableCell>
                <TableCell className="text-right tabular-nums">{num(st.n, 0)}</TableCell>
                <TableCell className="text-right tabular-nums">{Math.round(st.winRate * 100)}%</TableCell>
                <TableCell className={cn("text-right tabular-nums", tone(st.medianNetPct))}>{pct(st.medianNetPct)}</TableCell>
                <TableCell className={cn("pr-4 text-right font-medium tabular-nums", tone(st.avgNetPct))}>{pct(st.avgNetPct)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-sm text-muted-foreground">{t.missing}</p>
    </section>
  );
}
