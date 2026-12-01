import { CircleAlert, Megaphone, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { oddsFor } from "@/lib/backtest/results";
import { signedPct } from "@/lib/format";
import { DEFAULT_HORIZON, HORIZONS } from "@/lib/horizon";

export const metadata: Metadata = {
  title: "Risks",
  description: "Read this before you buy any NEPSE stock: how often trades really make money, simple rules for beginners, and how to spot a pump-and-dump tip.",
};

const RULES = [
  "Only invest money you won't need for at least a year. Never use loan or margin money.",
  "Put no more than about a tenth of your money in any one stock.",
  "Decide your stop-loss before you buy, and sell if the price closes below it. Small losses are part of the plan.",
  "Remember T+3: shares you buy can only be sold 3 trading days later, so you can't escape a fall in the first days.",
  "Don't buy because a price jumped. Wait for it to come back to its buy range.",
  "Check the company's latest quarterly results yourself. A good story is not a good result.",
];

const TIP_SIGNS = [
  "Promises like \"guaranteed\", \"double in a month\" or \"last chance\"",
  "Screenshots of other people's profits, or paid VIP groups",
  "Several upper circuits (+10% days) in a row on a small company with weak results",
  "Volume suddenly many times higher than normal with no news",
  "Pressure to buy today, before you have time to check",
  "The person sharing the tip already owns the stock and needs buyers",
];

export default function RisksPage() {
  const h = HORIZONS[DEFAULT_HORIZON];
  const s = oddsFor(h.key);
  return (
    <div className="space-y-8">
      <PageHeader icon={TriangleAlert} eyebrow="Read this before you buy" title="The risks, in plain words">
        <p>
          This site shows what the numbers say about a stock. It is not investment advice, and we are not a licensed investment adviser. You
          decide what to buy, and you carry the risk.
        </p>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CircleAlert className="size-4 text-warning" /> How often it works</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Over 10 years of past prices, trades that followed our rules for a {h.adj} hold made money about {Math.round(s.winRate * 10)} times
              in 10. The typical trade returned {signedPct(s.medianNetPct, 1)} and the average {signedPct(s.avgNetPct, 1)} after fees and tax.
            </p>
            <p>
              So most of the profit comes from a few big winners, and you need to stay in the game through many small losses to catch them.
              Losing several trades in a row is normal. Past results do not promise future ones.
            </p>
            <Link href="/track-record" className="inline-block font-medium text-primary underline-offset-4 hover:underline">See every result</Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="size-4 text-success" /> Simple rules that protect you</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm">
              {RULES.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Megaphone className="size-4 text-destructive" /> Signs a tip is a trap</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ul className="list-disc space-y-2 pl-5">
              {TIP_SIGNS.map((r) => <li key={r}>{r}</li>)}
            </ul>
            <p className="text-muted-foreground">
              Groups sometimes buy a small stock cheaply, push the price up, then sell to the people who arrive late. Look up any tip here
              before you act on it.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CircleAlert className="size-4 text-muted-foreground" /> About our data</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Prices and company results are collected from public websites after each trading day. They can be late or wrong, and company
              announcements such as bonus or right shares can take a day to show up.
            </p>
            <p>Check important numbers with the company&apos;s own report or the official NEPSE website before trading.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
