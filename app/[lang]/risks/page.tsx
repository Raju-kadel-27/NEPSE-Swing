import { CircleAlert, Megaphone, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { oddsFor } from "@/lib/backtest/results";
import { signedPct } from "@/lib/format";
import { DEFAULT_HORIZON } from "@/lib/horizon";
import { localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { risks } from "@/lib/i18n/messages/risks";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta(lang, "/risks", risks[lang].meta);
}

export default async function RisksPage() {
  const lang = await getLang();
  const t = risks[lang];
  const s = oddsFor(DEFAULT_HORIZON);
  return (
    <div className="space-y-8">
      <PageHeader icon={TriangleAlert} eyebrow={t.eyebrow} title={t.title}>
        <p>{t.intro}</p>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CircleAlert className="size-4 text-warning" /> {t.howOften}</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{t.oddsLine(common[lang].horizonAdj[DEFAULT_HORIZON], Math.round(s.winRate * 10), signedPct(s.medianNetPct, 1), signedPct(s.avgNetPct, 1))}</p>
            <p>{t.oddsMeaning}</p>
            <Link href={localePath(lang, "/track-record")} className="inline-block font-medium text-primary underline-offset-4 hover:underline">{t.seeResults}</Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="size-4 text-success" /> {t.rulesTitle}</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm">
              {t.rules.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Megaphone className="size-4 text-destructive" /> {t.trapTitle}</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ul className="list-disc space-y-2 pl-5">
              {t.tipSigns.map((r) => <li key={r}>{r}</li>)}
            </ul>
            <p className="text-muted-foreground">{t.trapNote}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CircleAlert className="size-4 text-muted-foreground" /> {t.dataTitle}</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{t.data1}</p>
            <p>{t.data2}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
