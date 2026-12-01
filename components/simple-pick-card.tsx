"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useAmount, useRupees } from "@/components/amount";
import { useLang } from "@/components/locale";
import { useMode } from "@/components/mode";
import { num, pctFrom } from "@/lib/format";
import { type Horizon, stockHref } from "@/lib/horizon";
import { localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { simple } from "@/lib/i18n/messages/simple";
import { rupeeOutcome } from "@/lib/report-card";
import type { Pick } from "@/lib/types";

// Where a price sits between the stop (0%) and the target (100%).
const at = (p: Pick, x: number) => Math.max(0, Math.min(100, ((x - p.stopLoss) / (p.target - p.stopLoss)) * 100));

// Beginner card: plain reasons, what this amount could gain or lose, and the one price rule to follow.
export function SimplePickCard({ p, reasons, horizon, index = 0 }: { p: Pick; reasons: string[]; horizon: Horizon; index?: number }) {
  const lang = useLang();
  const t = simple[lang].picks;
  const c = common[lang];
  const [amount] = useAmount();
  const [mode] = useMode();
  const fmt = useRupees();
  const { shares, gain, loss } = rupeeOutcome(p, amount);
  const lo = at(p, p.entryLow), hi = at(p, p.entryHigh);
  const buy = t.buyOnly(`${c.rs} ${num(p.entryLow, 0)}`, `${c.rs} ${num(p.entryHigh, 0)}`);
  return (
    <Link
      href={localePath(lang, stockHref(p.symbol, horizon))}
      style={{ animationDelay: `${120 + index * 90}ms` }}
      className="group animate-rise flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-lg leading-tight font-semibold">{p.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{p.symbol} · {p.sector}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-semibold tabular-nums">{c.rs} {num(p.price)}</p>
          <span className="mt-1 inline-block rounded-full bg-success/12 px-2 py-0.5 text-xs font-semibold text-success">{t.goodPrice}</span>
        </div>
      </div>

      {reasons.length > 0 && (
        <ul className="space-y-1.5">
          {reasons.map((r) => (
            <li key={r} className="flex items-start gap-2 text-[15px] leading-snug">
              <span className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full bg-success/12 text-success"><Check className="size-3" strokeWidth={3} /></span>
              {r}
            </li>
          ))}
        </ul>
      )}

      {shares > 0 ? (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-success/8 px-3 py-2.5">
              <p className="text-xs text-muted-foreground">{t.ifWell}</p>
              <p className="text-lg font-bold text-success tabular-nums">+{fmt(Math.round(gain))}</p>
            </div>
            <div className="rounded-xl bg-destructive/8 px-3 py-2.5">
              <p className="text-xs text-muted-foreground">{t.ifBad}</p>
              <p className="text-lg font-bold text-destructive tabular-nums">−{fmt(Math.round(loss))}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{t.shares(fmt(amount), shares, c.horizonLabel[horizon.key])}</p>
        </div>
      ) : (
        <p className="rounded-xl bg-muted px-3 py-2.5 text-sm text-muted-foreground">{t.tooSmall(fmt(amount), fmt(Math.round(p.entryHigh)))}</p>
      )}

      <div className="space-y-1.5" aria-hidden>
        <div className="relative h-2.5 rounded-full bg-[linear-gradient(90deg,color-mix(in_oklch,var(--destructive)_25%,var(--muted)),var(--muted)_35%,var(--muted)_65%,color-mix(in_oklch,var(--success)_25%,var(--muted)))]">
          <span className="absolute inset-y-0 rounded-full bg-primary/35" style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 1.5)}%` }} />
          <span className="animate-marker absolute -top-1 h-[18px] w-1 -translate-x-1/2 rounded-sm bg-foreground" style={{ left: `${at(p, p.price)}%`, animationDelay: `${400 + index * 90}ms` }} />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{t.sellBelow(num(p.stopLoss, 0))}</span>
          <span>{t.profitNear(num(p.target, 0))}</span>
        </div>
      </div>

      <p className="rounded-xl bg-primary/8 px-3 py-2.5 text-sm">
        {buy.pre}<strong className="tabular-nums">{buy.lo}</strong>{buy.mid}<strong className="tabular-nums">{buy.hi}</strong>{buy.post}
      </p>

      {mode === "pro" && (
        <p className="text-xs text-muted-foreground tabular-nums">
          {t.pro(p.total, num(p.rewardRisk, 1), `${pctFrom(p.stopLoss, p.entryHigh).toFixed(1)}%`, `+${pctFrom(p.target, p.entryHigh).toFixed(1)}%`)}
        </p>
      )}
    </Link>
  );
}
