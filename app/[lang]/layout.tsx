import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google";
import { Info } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { Welcome } from "@/components/welcome";
import { LocaleProvider } from "@/components/locale";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { backtestFor } from "@/lib/backtest/results";
import { getMeta, getPicks } from "@/lib/data";
import { DEFAULT_HORIZON } from "@/lib/horizon";
import { buySymbols } from "@/lib/watchlist";
import { longDate } from "@/lib/format";
import { LOCALES, localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { simple } from "@/lib/i18n/messages/simple";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"], weight: ["400", "500", "600", "700"] });

const SITE = {
  en: {
    title: `${SITE_NAME}: check NEPSE stocks before you buy`,
    description: "Not tips. Check any NEPSE stock before you buy: buy range, stop-loss and target, pump warnings, company results and how often trades like it really made money.",
  },
  ne: {
    title: `${SITE_NAME}: शेयर किन्नुअघि जाँच्नुहोस्`,
    description: "टिप्स होइन। कुनै पनि NEPSE शेयर किन्नुअघि जाँच्नुहोस्: किन्ने दायरा, स्टप-लस र नाफा लक्ष्य, पम्पका संकेत, कम्पनीको नतिजा, र यस्ता कारोबारले साँच्चै कति पटक नाफा दिए।",
  },
};

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const { title, description } = SITE[lang];
  return {
    ...pageMeta(lang, "/", { title, description }),
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${SITE_NAME}` },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [{ isDemo, asOf, historyDays }, lang, picks] = await Promise.all([getMeta(), getLang(), getPicks(DEFAULT_HORIZON)]);
  // Stocks at a good price today; any the visitor watches light up the My list tab.
  const buyNow = buySymbols(picks, backtestFor(DEFAULT_HORIZON).bySymbol);
  const t = common[lang];
  const s = simple[lang];
  const dot = <span className={`size-1.5 rounded-full ${isDemo ? "bg-warning" : "bg-success"}`} />;

  const status = (
    <span className="hidden items-center gap-2 rounded-full border px-2.5 py-1 text-xs text-muted-foreground xl:inline-flex">
      {dot}
      {isDemo ? t.demoStatus : t.pricesAsOf(longDate(asOf))}
    </span>
  );

  return (
    <html lang={lang} suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${devanagari.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LocaleProvider lang={lang}>
          <ThemeProvider>
            <TooltipProvider delayDuration={150}>
              {isDemo && (
                <div className="bg-warning/15 px-4 py-2 text-center text-sm text-foreground">
                  {t.demoBanner}
                </div>
              )}
              <SiteHeader status={status} buyNow={buyNow} />
              <p className="flex items-center justify-center gap-2 border-b bg-muted/40 px-4 py-1.5 text-xs text-muted-foreground xl:hidden">
                {dot} {isDemo ? t.demoStatus : s.updated(longDate(asOf))}
              </p>
              {!isDemo && historyDays < 200 && (
                <div className="border-b bg-muted/40">
                  <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-xs text-muted-foreground sm:px-6">
                    <Info className="mt-px size-3.5 shrink-0" />
                    <span>{t.shortHistory(historyDays)}</span>
                  </div>
                </div>
              )}
              <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8"><ViewTransition>{children}</ViewTransition></main>
              <footer className="border-t pb-20 md:pb-0">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-muted-foreground sm:px-6">
                  <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    {([["/about", s.footer.about], ["/track-record", s.tabs.record], ["/methodology", s.footer.how], ["/risks", s.footer.risks]] as const).map(([href, label]) => (
                      <Link key={href} href={localePath(lang, href)} className="font-medium text-foreground underline-offset-4 hover:underline">{label}</Link>
                    ))}
                  </nav>
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                    <p>
                      {t.footerWarning}{" "}
                      <Link href={localePath(lang, "/risks")} className="font-medium text-foreground underline-offset-4 hover:underline">{t.readRisks}</Link>
                    </p>
                    <p className="shrink-0">{t.dataSource}</p>
                  </div>
                </div>
              </footer>
              <BottomNav buyNow={buyNow} />
              <Welcome />
            </TooltipProvider>
          </ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
