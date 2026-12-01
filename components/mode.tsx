"use client";

import { ChevronDown, Gauge, Sparkles } from "lucide-react";
import { useMessages } from "@/components/locale";
import { useStored } from "@/components/stored";
import { simple } from "@/lib/i18n/messages/simple";
import { cn } from "@/lib/utils";

export type Mode = "simple" | "pro";
const KEY = "nepse-swing:mode";

export function useMode(): [Mode, (m: Mode) => void] {
  const [v, set] = useStored(KEY, "simple");
  return [v === "pro" ? "pro" : "simple", set];
}

// Header switch between the beginner view and the full numbers.
export function ModeToggle({ className }: { className?: string }) {
  const [mode, setMode] = useMode();
  const t = useMessages(simple).mode;
  const pro = mode === "pro";
  return (
    <button
      type="button"
      onClick={() => setMode(pro ? "simple" : "pro")}
      aria-pressed={pro}
      title={t.title}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors",
        pro ? "border-foreground bg-foreground text-background" : "hover:bg-accent",
        className,
      )}
    >
      {pro ? <Gauge className="size-4" /> : <Sparkles className="size-4 text-primary" />}
      {pro ? t.pro : t.simple}
    </button>
  );
}

// Expert sections: open in Pro mode, folded behind one plain heading in Simple mode.
export function Advanced({ children, className }: { children: React.ReactNode; className?: string }) {
  const [mode] = useMode();
  const t = useMessages(simple).report;
  if (mode === "pro") return <div className={cn("space-y-6", className)}>{children}</div>;
  return (
    <details className={cn("group rounded-2xl border bg-card", className)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
        {t.more}
        <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-6 border-t p-4">{children}</div>
    </details>
  );
}
