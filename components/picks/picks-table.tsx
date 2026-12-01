"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { ExternalLinks } from "@/components/external-links";
import { useLang, useLocalePath } from "@/components/locale";
import { Sparkline } from "@/components/sparkline";
import { ChangeText, SignalBadge, toneOf } from "@/components/score";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { num } from "@/lib/format";
import { type Horizon, stockHref } from "@/lib/horizon";
import { picks as picksMsg } from "@/lib/i18n/messages/picks";
import type { Pick } from "@/lib/types";
import { cn } from "@/lib/utils";

const scoreText = { success: "text-success", warning: "text-warning", destructive: "text-destructive" };

export function PicksTable({ picks, horizon, sparks, weak }: { picks: Pick[]; horizon: Horizon; sparks?: Record<string, number[]>; weak?: Set<string> }) {
  const router = useRouter();
  const lang = useLang();
  const lp = useLocalePath();
  const t = picksMsg[lang].table;
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="pl-4">{t.stock}</TableHead>
            <TableHead className="text-right">{t.price}</TableHead>
            {sparks && <TableHead className="hidden w-28 md:table-cell">{t.days60}</TableHead>}
            <TableHead>{t.whatToDo}</TableHead>
            <TableHead className="hidden text-right xl:table-cell">{t.eps}</TableHead>
            <TableHead className="hidden text-right xl:table-cell">{t.pe}</TableHead>
            <TableHead className="hidden text-right lg:table-cell">{t.yield}</TableHead>
            <TableHead className="hidden text-right md:table-cell">{t.buyAt}</TableHead>
            <TableHead className="hidden text-right lg:table-cell">{t.sellBelow}</TableHead>
            <TableHead className="hidden text-right lg:table-cell">{t.takeProfit}</TableHead>
            <TableHead className="hidden text-right sm:table-cell">{t.netRs}</TableHead>
            <TableHead className="text-right">{t.score}</TableHead>
            <TableHead className="w-8 pr-4" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {picks.map((p) => (
            <TableRow key={p.symbol} className="group cursor-pointer" onClick={() => router.push(lp(stockHref(p.symbol, horizon)))}>
              <TableCell className="pl-4">
                <div className="font-semibold">{p.symbol}</div>
                <div className="max-w-48 truncate text-xs text-muted-foreground">{p.sector}</div>
                <ExternalLinks symbol={p.symbol} compact className="mt-1 hidden gap-1 sm:flex" />
              </TableCell>
              <TableCell className="text-right">
                <div className="tabular-nums">{num(p.price)}</div>
                <ChangeText pct={p.changePct} className="text-xs" />
              </TableCell>
              {sparks && (
                <TableCell className="hidden md:table-cell">
                  <Sparkline points={sparks[p.symbol] ?? []} band={[p.entryLow, p.entryHigh]} height={28} className="w-24" />
                </TableCell>
              )}
              <TableCell>
                <SignalBadge signal={p.signal} weak={weak?.has(p.symbol)} lang={lang} />
                {p.signal === "wait" && <div className="mt-1 text-xs text-warning tabular-nums">{t.abovePrice(p.aboveZonePct)}</div>}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums xl:table-cell">{num(p.metrics.eps)}</TableCell>
              <TableCell className="hidden text-right tabular-nums xl:table-cell">{num(p.metrics.pe)}</TableCell>
              <TableCell className={cn("hidden text-right tabular-nums lg:table-cell", p.metrics.change1y == null ? "" : p.metrics.change1y >= 0 ? "text-success" : "text-destructive")}>
                {p.metrics.change1y == null ? "–" : `${p.metrics.change1y > 0 ? "+" : ""}${num(p.metrics.change1y)}%`}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums md:table-cell">{num(p.entryLow, 0)}–{num(p.entryHigh, 0)}</TableCell>
              <TableCell className="hidden text-right tabular-nums text-destructive lg:table-cell">{num(p.stopLoss, 0)}</TableCell>
              <TableCell className="hidden text-right tabular-nums text-success lg:table-cell">{num(p.target, 0)}</TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">
                <span className="text-success">+{num(p.netGainPerUnit, 0)}</span>
                <span className="text-muted-foreground"> / </span>
                <span className="text-destructive">-{num(p.netRiskPerUnit, 0)}</span>
              </TableCell>
              <TableCell className="text-right">
                <span className={cn("text-base font-semibold tabular-nums", scoreText[toneOf(p.total)])}>{p.total}</span>
              </TableCell>
              <TableCell className="pr-4"><ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
