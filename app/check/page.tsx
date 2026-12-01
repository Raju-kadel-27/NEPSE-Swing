import { CircleAlert, CircleCheck, CircleHelp, CircleX, Megaphone, ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { TipCheckForm } from "@/components/tip-check-form";
import { Skeleton } from "@/components/ui/skeleton";
import { backtestFor } from "@/lib/backtest/results";
import { getPicks, getStock } from "@/lib/data";
import { num } from "@/lib/format";
import { DEFAULT_HORIZON, HORIZONS, stockHref } from "@/lib/horizon";
import { type CheckLevel, checkTip, type TipVerdict } from "@/lib/tip-check";
import type { Pick } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Check a tip",
  description: "Saw a NEPSE stock tipped on Facebook or Instagram? Check it here first: circuit hits, volume spikes, liquidity, company results and our track record.",
};

const LEVEL: Record<CheckLevel, { icon: typeof CircleCheck; tone: string; label: string }> = {
  good: { icon: CircleCheck, tone: "text-success", label: "OK" },
  warn: { icon: CircleAlert, tone: "text-warning", label: "Caution" },
  bad: { icon: CircleX, tone: "text-destructive", label: "Problem" },
  info: { icon: CircleHelp, tone: "text-muted-foreground", label: "Unknown" },
};

const VERDICT: Record<TipVerdict["level"], { icon: typeof ShieldCheck; box: string; tone: string }> = {
  good: { icon: ShieldCheck, box: "border-success/40 bg-success/5", tone: "text-success" },
  warn: { icon: ShieldQuestion, box: "border-warning/40 bg-warning/5", tone: "text-warning" },
  bad: { icon: ShieldAlert, box: "border-destructive/40 bg-destructive/5", tone: "text-destructive" },
};

// Exact symbol first, then symbol prefix or company name contains the query.
function resolve(q: string, picks: Pick[]): { match: Pick | null; options: Pick[] } {
  const up = q.trim().toUpperCase();
  const exact = picks.find((p) => p.symbol === up);
  if (exact) return { match: exact, options: [] };
  const options = picks.filter((p) => p.symbol.startsWith(up) || p.name.toUpperCase().includes(up)).slice(0, 8);
  return { match: options.length === 1 ? options[0] : null, options };
}

export default function CheckPage(props: PageProps<"/check">) {
  return (
    <div className="space-y-6">
      <PageHeader icon={Megaphone} eyebrow="Saw a tip on Facebook?" title="Check a tip before you buy">
        <p>Type the stock. We check it for the warning signs of a pump, whether you could sell it easily, the company&apos;s results, and how our own signals on it turned out.</p>
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <CheckView searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function CheckView({ searchParams }: { searchParams: PageProps<"/check">["searchParams"] }) {
  const query = await searchParams;
  const horizon = HORIZONS[DEFAULT_HORIZON];
  const q = typeof query.s === "string" ? query.s.trim() : "";
  const picks = await getPicks(horizon.key);
  const options = picks.map((p) => ({ symbol: p.symbol, name: p.name })).sort((a, b) => a.symbol.localeCompare(b.symbol));
  const found = q ? resolve(q, picks) : null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-4 sm:p-5">
        <TipCheckForm key={q} options={options} defaultValue={q} autoFocus={!q} />
      </div>
      {found && (found.match ? <Result pick={found.match} /> : <NoMatch q={q} options={found.options} />)}
    </div>
  );
}

function NoMatch({ q, options }: { q: string; options: Pick[] }) {
  if (options.length) {
    return (
      <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
        <p className="text-sm">Several stocks match &ldquo;{q}&rdquo;. Which one?</p>
        <ul className="flex flex-wrap gap-2">
          {options.map((p) => (
            <li key={p.symbol}>
              <Link href={`/check?s=${encodeURIComponent(p.symbol)}`} className="inline-flex rounded-lg border px-3 py-1.5 text-sm hover:bg-accent">
                <span className="font-medium">{p.symbol}</span><span className="ml-1.5 text-muted-foreground">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="flex gap-3 rounded-2xl border border-warning/40 bg-warning/5 p-4 sm:p-5">
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-warning" />
      <div className="space-y-1 text-sm">
        <p className="font-medium">We don&apos;t track &ldquo;{q}&rdquo;.</p>
        <p className="text-muted-foreground">
          Check the spelling of the symbol. If it is right, the stock may trade too little for us to score, or it may not be listed on NEPSE at all. Be extra careful with any tip we can&apos;t check.
        </p>
      </div>
    </div>
  );
}

// Verdict for the default hold period, which the price check and track record use.
async function Result({ pick }: { pick: Pick }) {
  const stock = await getStock(pick.symbol);
  const bt = backtestFor(DEFAULT_HORIZON);
  const v = checkTip({ pick, candles: stock?.candles ?? [], actions: stock?.actions ?? [], history: bt.bySymbol[pick.symbol], since: bt.from, horizonAdj: HORIZONS[DEFAULT_HORIZON].adj });
  const V = VERDICT[v.level];

  return (
    <div className="space-y-4">
      <section className={cn("rounded-2xl border-2 p-4 sm:p-6", V.box)} aria-label="Verdict">
        <div className="flex items-start gap-3">
          <V.icon className={cn("mt-0.5 size-7 shrink-0", V.tone)} />
          <div className="min-w-0 space-y-1">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{pick.symbol}</span> · {pick.name} · Rs {num(pick.price)}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">{v.headline}</h2>
            <p className="text-sm">{v.summary}</p>
          </div>
        </div>
      </section>

      <ul className="grid gap-3 md:grid-cols-2">
        {v.checks.map((c) => {
          const L = LEVEL[c.level];
          return (
            <li key={c.key} className="flex gap-3 rounded-xl border bg-card p-4">
              <L.icon className={cn("mt-0.5 size-5 shrink-0", L.tone)} aria-label={L.label} />
              <div className="min-w-0 space-y-0.5">
                <p className="font-medium">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href={stockHref(pick.symbol)} className="font-medium text-primary underline-offset-4 hover:underline">See the full {pick.symbol} page</Link>
        <Link href="/learn#pumps" className="font-medium text-primary underline-offset-4 hover:underline">How operator pumps work</Link>
        <Link href="/risks" className="font-medium text-primary underline-offset-4 hover:underline">Read the risks</Link>
      </p>
      <p className="text-xs text-muted-foreground">This is a check of public numbers, not investment advice. A clean result does not mean the price will rise.</p>
    </div>
  );
}
