"use client";

import { BookOpen, GraduationCap, Languages, LineChart, ListChecks, type LucideIcon, ShieldQuestion } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useLang, useLocalePath, useMessages } from "@/components/locale";
import { ThemeToggle } from "@/components/theme";
import { switchLocalePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { cn } from "@/lib/utils";

const NAV: { href: string; key: keyof (typeof common)["en"]["nav"]; icon: LucideIcon }[] = [
  { href: "/", key: "picks", icon: ListChecks },
  { href: "/check", key: "check", icon: ShieldQuestion },
  { href: "/track-record", key: "performance", icon: LineChart },
  { href: "/learn", key: "learn", icon: GraduationCap },
  { href: "/methodology", key: "how", icon: BookOpen },
];

// Same page in the other language, keeping the query (holding period, tip search).
function LangLinkView({ path, qs = "" }: { path: string; qs?: string }) {
  const lang = useLang();
  const t = useMessages(common);
  const href = switchLocalePath(path, lang === "ne" ? "en" : "ne") + (qs ? `?${qs}` : "");
  return (
    <Link href={href} title={t.langSwitch.title} hrefLang={lang === "ne" ? "en" : "ne"} className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium hover:bg-accent">
      <Languages className="size-4 text-muted-foreground" />
      {t.langSwitch.label}
    </Link>
  );
}

function LangLinkWithQuery({ path }: { path: string }) {
  return <LangLinkView path={path} qs={useSearchParams().toString()} />;
}

function LangLink({ path }: { path: string }) {
  return (
    <Suspense fallback={<LangLinkView path={path} />}>
      <LangLinkWithQuery path={path} />
    </Suspense>
  );
}

// Brand mark: a price line dipping into a highlighted buy-zone band on a gradient tile.
function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.62 0.17 258)" />
          <stop offset="100%" stopColor="oklch(0.5 0.19 275)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#logo-g)" />
      <rect x="5" y="15" width="22" height="8" rx="2" fill="white" fillOpacity="0.22" />
      <path d="M7 10l5 3.5 4 6.5 3-4 6 -7" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="20" r="2.4" fill="oklch(0.85 0.17 155)" />
    </svg>
  );
}

export function SiteHeader({ status }: { status: React.ReactNode }) {
  const fullPath = usePathname();
  const path = fullPath.replace(/^\/ne(?=\/|$)/, "") || "/";
  const t = useMessages(common);
  const lp = useLocalePath();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/65">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-8 sm:px-6">
        <Link href={lp("/")} className="flex items-center gap-2.5" aria-label={t.home}>
          <Logo />
          <span className="hidden text-base font-semibold tracking-tight sm:inline">NEPSE <span className="text-primary">Swing</span></span>
        </Link>
        <nav aria-label="Main" className="flex min-w-0 items-center gap-1 overflow-x-auto overflow-y-hidden text-sm sm:overflow-visible">
          {NAV.map((n) => {
            const active = n.href === "/" ? path === "/" || path.startsWith("/stock") : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={lp(n.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 whitespace-nowrap transition-colors sm:px-3",
                  active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <n.icon className="hidden size-4 sm:block" />
                {t.nav[n.key]}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {status}
          <LangLink path={fullPath} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
