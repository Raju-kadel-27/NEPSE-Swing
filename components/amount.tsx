"use client";

import { useMessages } from "@/components/locale";
import { useStored } from "@/components/stored";
import { num } from "@/lib/format";
import { common } from "@/lib/i18n/messages/common";
import { simple } from "@/lib/i18n/messages/simple";
import { cn } from "@/lib/utils";

const KEY = "nepse-swing:amount";
export const AMOUNTS = [10_000, 25_000, 50_000, 100_000] as const;
export const DEFAULT_AMOUNT = 25_000;

export function useAmount(): [number, (n: number) => void] {
  const [v, set] = useStored(KEY, String(DEFAULT_AMOUNT));
  const n = Number(v);
  return [n > 0 ? n : DEFAULT_AMOUNT, (x) => set(String(x))];
}

// Rupees with Nepali grouping (1,00,000), or "1 lakh" for the round number.
export function useRupees() {
  const rs = useMessages(common).rs;
  const lakh = useMessages(simple).amount.lakh;
  return (n: number, short = false) => (short && n === 100_000 ? `${rs} ${lakh}` : `${rs} ${num(n, 0)}`);
}

// "How much do you want to put in?" chips; the choice is remembered and drives every rupee figure.
export function AmountPicker({ className }: { className?: string }) {
  const [amount, setAmount] = useAmount();
  const t = useMessages(simple).amount;
  const fmt = useRupees();
  return (
    <div role="group" aria-label={t.aria} className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4", className)}>
      {AMOUNTS.map((a) => {
        const on = a === amount;
        return (
          <button
            key={a}
            type="button"
            aria-pressed={on}
            onClick={() => setAmount(a)}
            className={cn(
              "h-11 rounded-xl border text-sm font-semibold tabular-nums transition-all duration-200 active:scale-[0.97]",
              on ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/30" : "bg-background hover:border-primary/40 hover:bg-accent",
            )}
          >
            {fmt(a, true)}
          </button>
        );
      })}
    </div>
  );
}
