import { CalendarClock, Divide, GraduationCap, Megaphone, OctagonX, ShieldCheck, Waves } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { oddsFor } from "@/lib/backtest/results";
import { signedPct } from "@/lib/format";
import { DEFAULT_HORIZON, HORIZONS } from "@/lib/horizon";

export const metadata: Metadata = {
  title: "Learn",
  description: "One-minute lessons for new NEPSE investors: T+3, stop-loss, circuits, why tips fail, right-share dilution and operator pumps.",
};

type Lesson = { id: string; icon: typeof GraduationCap; tone: string; title: string; points: string[]; takeaway: string };

function lessons(): Lesson[] {
  const h = HORIZONS[DEFAULT_HORIZON];
  const s = oddsFor(h.key);
  return [
    {
      id: "t3", icon: CalendarClock, tone: "text-primary", title: "T+3: you can't sell straight away",
      points: [
        "Shares you buy reach your demat account a few days later. You can sell them from the 3rd trading day after you buy (buy Monday, sell from Thursday).",
        "If the price falls in those first days, you have to watch. Your stop-loss can't protect you yet.",
        "This is why buying right after a big jump is risky: the pullback often comes before you are allowed to sell.",
      ],
      takeaway: "Only buy what you are happy to hold for at least a few days, whatever happens.",
    },
    {
      id: "stop-loss", icon: ShieldCheck, tone: "text-success", title: "Stop-loss: decide your exit before you buy",
      points: [
        "A stop-loss is the price where you admit you were wrong and sell. Pick it before you buy, when you are calm.",
        "Most brokers' trading systems (TMS) don't sell for you automatically. Check the closing price each day and sell if it closed below your stop.",
        "Selling at a 7% loss feels bad. Holding and watching it become a 40% loss feels much worse, and takes years to recover.",
      ],
      takeaway: "Small losses are part of the plan. Big losses come from not having one.",
    },
    {
      id: "circuits", icon: OctagonX, tone: "text-warning", title: "Circuits: the 10% daily limit",
      points: [
        "A NEPSE stock can't move more than 10% up or down from the previous day's close. Hitting that limit is called a circuit.",
        "At an upper circuit everyone wants to buy and almost no one sells, so most buy orders never fill. At a lower circuit it is the other way: you can't sell.",
        "Several upper circuits in a row on a small company with no news is a classic sign of a pump.",
      ],
      takeaway: "A stock hitting circuits is not a bargain. It is a warning to slow down.",
    },
    {
      id: "tips", icon: Megaphone, tone: "text-destructive", title: "Why tips fail",
      points: [
        "By the time a tip reaches your feed, the people who shared it usually bought earlier and cheaper. Your buying is what lets them sell.",
        "Tip pages post their winners and quietly delete the losers, so they look far better than they are.",
        `Even careful rules lose often. Over 10 years, trades following our own rules for a ${h.adj} hold made money about ${Math.round(s.winRate * 10)} times in 10; the typical trade returned ${signedPct(s.medianNetPct, 1)}.`,
      ],
      takeaway: "Nobody can promise a return. Anyone who does is selling something.",
    },
    {
      id: "rights", icon: Divide, tone: "text-primary", title: "Right shares: why the price drops",
      points: [
        "A right issue lets existing shareholders buy new shares, usually at Rs 100 each, often far below the market price.",
        "After the book-closure date the market price adjusts down, because there are now more shares for the same company.",
        "If you don't pay to take up your rights, your share of the company shrinks. That is dilution.",
      ],
      takeaway: "A coming right issue is not free money. Plan for the price drop and the cash you will need.",
    },
    {
      id: "pumps", icon: Waves, tone: "text-destructive", title: "Operator pumps: how they work",
      points: [
        "1. A group quietly buys a small, thinly traded stock while it is cheap.",
        "2. They trade it among themselves to push the price up, often with several upper circuits and volume many times normal.",
        "3. Posts appear everywhere: \"next multibagger\", \"last chance\", screenshots of profits.",
        "4. New buyers rush in. The group sells to them. With no buyers left, the price falls hard, sometimes with lower circuits you can't sell into.",
      ],
      takeaway: "Fast rise + huge volume + no news + hype online = stay away.",
    },
  ];
}

export default function LearnPage() {
  const all = lessons();
  return (
    <div className="space-y-8">
      <PageHeader icon={GraduationCap} eyebrow="One minute each" title="Learn the basics before you buy">
        <p>Six short lessons that protect new investors from the most common, most expensive mistakes on NEPSE.</p>
      </PageHeader>

      <nav aria-label="Lessons" className="flex flex-wrap gap-2 text-sm">
        {all.map((l) => (
          <a key={l.id} href={`#${l.id}`} className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 hover:bg-accent">
            <l.icon className={`size-3.5 ${l.tone}`} /> {l.title.split(":")[0]}
          </a>
        ))}
      </nav>

      <div className="grid gap-4 lg:grid-cols-2">
        {all.map((l) => (
          <article key={l.id} id={l.id} className="flex scroll-mt-24 flex-col gap-3 rounded-2xl border bg-card p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted"><l.icon className={`size-4 ${l.tone}`} /></span>
              {l.title}
            </h2>
            <ul className="space-y-2 text-sm">
              {l.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <p className="mt-auto rounded-lg bg-muted/60 px-3 py-2 text-sm font-medium">{l.takeaway}</p>
          </article>
        ))}
      </div>

      <p className="text-sm">
        Got a tip? <Link href="/check" className="font-medium text-primary underline-offset-4 hover:underline">Check it here first</Link>, and{" "}
        <Link href="/risks" className="font-medium text-primary underline-offset-4 hover:underline">read the risks</Link>.
      </p>
    </div>
  );
}
