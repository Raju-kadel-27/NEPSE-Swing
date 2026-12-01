import { Database, HandCoins, Info, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getMeta } from "@/lib/data";
import { longDate } from "@/lib/format";
import { localePath } from "@/lib/i18n/config";
import { simple } from "@/lib/i18n/messages/simple";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta(lang, "/about", simple[lang].about.meta);
}

const ICONS = [Users, HandCoins, Database, ShieldCheck];

export default async function AboutPage() {
  const [lang, { asOf }] = await Promise.all([getLang(), getMeta()]);
  const t = simple[lang].about;
  return (
    <div className="space-y-8">
      <PageHeader icon={Info} eyebrow={t.eyebrow} title={t.title}>
        <p>{t.intro}</p>
        <p className="text-xs">{simple[lang].updated(longDate(asOf))}</p>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2">
        {t.sections.map((s, i) => {
          const Icon = ICONS[i];
          return (
            <section key={s.title} style={{ animationDelay: `${i * 80}ms` }} className="animate-rise space-y-2 rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Icon className="size-5 text-primary" /> {s.title}</h2>
              <p className="leading-relaxed text-muted-foreground">{s.text}</p>
            </section>
          );
        })}
      </div>

      <nav aria-label={t.eyebrow} className="flex flex-wrap gap-3">
        {([["/track-record", t.links.record], ["/methodology", t.links.how], ["/risks", t.links.risks]] as const).map(([href, label]) => (
          <Link key={href} href={localePath(lang, href)} className="inline-flex min-h-11 items-center rounded-xl border bg-card px-4 font-medium hover:border-primary/40 hover:bg-accent">{label}</Link>
        ))}
      </nav>
    </div>
  );
}
