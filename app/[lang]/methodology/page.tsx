import { BookOpen, CalendarClock, Crosshair, Database, Gauge, LineChart, ShieldAlert, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { backtestFor } from "@/lib/backtest/results";
import { daysToExit, HORIZON_KEYS, HORIZONS, type Weights } from "@/lib/horizon";
import { TIGHT_RATE } from "@/lib/scoring/money";
import type { Regime } from "@/lib/scoring/regime";
import type { Locale } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { methodology } from "@/lib/i18n/messages/methodology";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";

const signed = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(1)}%`;

// e.g. "10-45%": the range a weight takes across holding periods.
const weightRange = (k: keyof Weights) => {
  const ws = HORIZON_KEYS.map((h) => Math.round(HORIZONS[h].weights[k] * 100));
  return `${Math.min(...ws)}-${Math.max(...ws)}%`;
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = methodology[lang];
  return pageMeta(lang, "/methodology", { title: t.metaTitle, description: t.metaDescription });
}

const SECTIONS = [
  { id: "fundamental", icon: Gauge, weight: weightRange("fundamental") },
  { id: "technical", icon: LineChart, weight: weightRange("technical") },
  { id: "risk", icon: ShieldAlert, weight: weightRange("risk") },
  { id: "entry", icon: Crosshair, weight: null },
  { id: "plan", icon: CalendarClock, weight: null },
  { id: "data", icon: Database, weight: null },
] as const;

export default async function Methodology() {
  const lang = await getLang();
  const t = methodology[lang];
  const text = t.sections(TIGHT_RATE);
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader icon={BookOpen} eyebrow={t.eyebrow} title={t.title}>
        <p>{t.intro}</p>
      </PageHeader>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: t.bands.strong, range: "70 – 100", cls: "bg-success/10 text-success" },
          { label: t.bands.watch, range: "55 – 69", cls: "bg-warning/10 text-warning" },
          { label: t.bands.avoid, range: "0 – 54", cls: "bg-destructive/10 text-destructive" },
        ].map((b) => (
          <Card key={b.label} size="sm">
            <CardContent>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${b.cls}`}>{b.label}</span>
              <p className="mt-2 text-xl font-semibold tabular-nums">{b.range}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.componentsTitle}</CardTitle>
          <CardDescription>{t.componentsDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" defaultValue={["fundamental"]}>
            {SECTIONS.map((s) => (
              <AccordionItem key={s.id} value={s.id}>
                <AccordionTrigger>
                  <span className="flex items-center gap-3">
                    <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"><s.icon className="size-4" /></span>
                    {text[s.id].title}
                    {s.weight && <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">{s.weight}</span>}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground">{text[s.id].body}</p>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5">{text[s.id].items.map((i) => <li key={i}>{i}</li>)}</ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.holdTitle}</CardTitle>
          <CardDescription>{t.holdDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.holdCols.hold}</TableHead>
                <TableHead className="text-right">{t.holdCols.company}</TableHead>
                <TableHead className="text-right">{t.holdCols.trend}</TableHead>
                <TableHead className="text-right">{t.holdCols.safety}</TableHead>
                <TableHead className="text-right">{t.holdCols.maxTarget}</TableHead>
                <TableHead className="text-right">{t.holdCols.daysToSell}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {HORIZON_KEYS.map((k) => {
                const h = HORIZONS[k];
                return (
                  <TableRow key={k}>
                    <TableCell className="font-medium">{common[lang].horizonLabel[k]}</TableCell>
                    <TableCell className="text-right tabular-nums">{Math.round(h.weights.fundamental * 100)}%</TableCell>
                    <TableCell className="text-right tabular-nums">{Math.round(h.weights.technical * 100)}%</TableCell>
                    <TableCell className="text-right tabular-nums">{Math.round(h.weights.risk * 100)}%</TableCell>
                    <TableCell className="text-right tabular-nums">+{Math.round(h.targetCap * 100)}%</TableCell>
                    <TableCell className="text-right tabular-nums">{daysToExit(h)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <TrackRecordCard lang={lang} />

      <Alert>
        <TriangleAlert />
        <AlertTitle>{t.limitsTitle}</AlertTitle>
        <AlertDescription>{t.limits}</AlertDescription>
      </Alert>
    </div>
  );
}

// Backtest of the current rules: every holding period's main strategy, and the 2-month hold by market phase.
function TrackRecordCard({ lang }: { lang: Locale }) {
  const t = methodology[lang].track;
  const main = backtestFor("2m");
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.desc(main.stocks, main.from.slice(0, 4), main.to.slice(0, 4))}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.cols.hold}</TableHead>
              <TableHead className="text-right">{t.cols.trades}</TableHead>
              <TableHead className="text-right">{t.cols.madeMoney}</TableHead>
              <TableHead className="text-right">{t.cols.hitTarget}</TableHead>
              <TableHead className="text-right">{t.cols.hitStop}</TableHead>
              <TableHead className="text-right">{t.cols.avg}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {HORIZON_KEYS.map((k) => {
              const st = backtestFor(k).strategies.buy_now_regime;
              return (
                <TableRow key={k}>
                  <TableCell className="font-medium">{common[lang].horizonLabel[k]}</TableCell>
                  <TableCell className="text-right tabular-nums">{st.n.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-right tabular-nums">{Math.round(st.winRate * 100)}%</TableCell>
                  <TableCell className="text-right tabular-nums">{Math.round(st.targetRate * 100)}%</TableCell>
                  <TableCell className="text-right tabular-nums">{Math.round(st.stopRate * 100)}%</TableCell>
                  <TableCell className={`text-right tabular-nums ${st.avgNetPct >= 0 ? "text-success" : "text-destructive"}`}>{signed(st.avgNetPct)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <div className="space-y-2">
          <p className="text-sm font-medium">{t.byPhase}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(["bull", "neutral", "bear"] as Regime[]).map((r) => {
              const st = main.byRegime[r];
              if (!st) return null;
              return (
                <div key={r} className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">{t.regime[r]}</p>
                  <p className={`text-lg font-semibold tabular-nums ${st.avgNetPct >= 0 ? "text-success" : "text-destructive"}`}>{signed(st.avgNetPct)}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">{t.madeMoneyOf(Math.round(st.winRate * 100), st.n.toLocaleString("en-IN"))}</p>
                </div>
              );
            })}
          </div>
          {main.byMoney && (
            <>
              <p className="pt-2 text-sm font-medium">{t.byMoney}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {([["easy", t.easy(TIGHT_RATE)], ["tight", t.tight(TIGHT_RATE)]] as const).map(([k, label]) => {
                  const st = main.byMoney![k];
                  if (!st) return null;
                  return (
                    <div key={k} className="rounded-lg border p-3">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className={`text-lg font-semibold tabular-nums ${st.avgNetPct >= 0 ? "text-success" : "text-destructive"}`}>{signed(st.avgNetPct)}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">{t.madeMoneyOf(Math.round(st.winRate * 100), st.n.toLocaleString("en-IN"))}</p>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <p id="price-filter" className="scroll-mt-24 text-sm text-muted-foreground">{t.note}</p>
        </div>
      </CardContent>
    </Card>
  );
}
