"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocalePath, useMessages } from "@/components/locale";
import { isActive, NAV } from "@/components/site-header";
import { simple } from "@/lib/i18n/messages/simple";
import { cn } from "@/lib/utils";

// Phone tab bar: the four main pages within thumb reach.
export function BottomNav() {
  const path = usePathname().replace(/^\/ne(?=\/|$)/, "") || "/";
  const t = useMessages(simple).tabs;
  const lp = useLocalePath();
  return (
    <nav aria-label={t.aria} className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <ul className="grid grid-cols-4">
        {NAV.filter((n) => n.phone).map((n) => {
          const active = isActive(n.href, path);
          return (
            <li key={n.href}>
              <Link
                href={lp(n.href)}
                aria-current={active ? "page" : undefined}
                className={cn("flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors", active ? "text-primary" : "text-muted-foreground")}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-all duration-300", active && "bg-primary/12")}>
                  <n.icon className={cn("size-5 transition-transform duration-300", active && "scale-110")} />
                </span>
                {t[n.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
