import type { HorizonKey } from "../../horizon";
import { isCaution, type Signal } from "../../scoring/entry";
import type { Locale } from "../config";
import { messages } from "../define";

// Nepali vocabulary used across the site: शेयर, किन्ने दायरा (buy range), स्टप-लस, नाफा लक्ष्य (target), होल्ड (hold), टिप्स, पम्प, सर्किट, ब्याकटेस्ट, स्कोर, रु.
const en = {
  siteName: "NEPSE Swing",
  home: "NEPSE Swing home",
  nav: { picks: "Today's Picks", check: "Check a tip", performance: "Performance", learn: "Learn", how: "How it works" },
  langSwitch: { label: "नेपाली", title: "नेपालीमा हेर्नुहोस्" },
  theme: "Toggle theme",
  demoBanner: "Demo data: prices and financials are simulated. Connect a database before trading on these picks.",
  demoStatus: "Demo data",
  pricesAsOf: (d: string) => `Prices as of ${d}`,
  shortHistory: (n: number) => `We started tracking prices recently (${n} trading day${n === 1 ? "" : "s"} so far). Buy ranges and stop levels become more precise over the next few weeks.`,
  footerWarning: "Not investment advice. Most trades in our own backtest did not hit their target; only invest money you can afford to lose.",
  readRisks: "Read the risks",
  dataSource: "Data: ShareSansar, Merolagani",
  rs: "Rs",
  holdFor: (adj: string) => `for a ${adj} hold`,
  horizonLabel: { "1w": "1 week", "15d": "15 days", "30d": "30 days", "45d": "45 days", "2m": "2 months", "3m": "3 months" } as Record<HorizonKey, string>,
  horizonAdj: { "1w": "1-week", "15d": "15-day", "30d": "30-day", "45d": "45-day", "2m": "2-month", "3m": "3-month" } as Record<HorizonKey, string>,
  horizonPicker: {
    question: "How long will you hold?",
    aria: "Holding period",
    lost: "lost money on average",
    lostTitle: (label: string) => `${label}: lost money on average in 10 years of data`,
  },
  signal: { ready: "At buy price", breakout: "Breakout", wait: "Wait for a dip", not_yet: "Still falling", avoid: "Avoid" } as Record<Signal, string>,
  caution: "Buy price, poor record",
  verdict: { illiquid: "Illiquid", strong: "Strong candidate", watch: "Watchlist", avoid: "Avoid for now" },
  part: { fundamental: "Company", technical: "Price trend", risk: "Safety" },
  score: (n: number) => `Score ${n}`,
  scoreAria: (n: number) => `Score ${n} of 100`,
  qualityScore: "Quality score",
  whatMeans: "What does this mean?",
  notFound: { title: "Page not found", text: "We couldn't find that page or stock.", back: "Back to today's picks" },
};

const ne: typeof en = {
  siteName: "NEPSE Swing",
  home: "NEPSE Swing गृहपृष्ठ",
  nav: { picks: "आजका छनोट", check: "टिप्स जाँच्नुहोस्", performance: "नतिजा", learn: "सिक्नुहोस्", how: "कसरी काम गर्छ" },
  langSwitch: { label: "English", title: "View in English" },
  theme: "रङ बदल्नुहोस्",
  demoBanner: "नमुना डाटा: मूल्य र वित्तीय विवरण काल्पनिक हुन्। यी छनोटमा कारोबार गर्नुअघि डाटाबेस जोड्नुहोस्।",
  demoStatus: "नमुना डाटा",
  pricesAsOf: (d) => `${d} को मूल्य`,
  shortHistory: (n) => `हामीले भर्खरै मूल्य राख्न थालेका हौँ (अहिलेसम्म ${n} कारोबार दिन)। आउँदा केही हप्तामा किन्ने दायरा र स्टप-लस अझ सटीक हुँदै जान्छन्।`,
  footerWarning: "यो लगानी सल्लाह होइन। हाम्रै ब्याकटेस्टमा धेरैजसो कारोबार लक्ष्यसम्म पुगेनन्; गुमाउँदा पनि फरक नपर्ने पैसा मात्र लगाउनुहोस्।",
  readRisks: "जोखिमहरू पढ्नुहोस्",
  dataSource: "डाटा: ShareSansar, Merolagani",
  rs: "रु.",
  holdFor: (adj) => `${adj} होल्डका लागि`,
  horizonLabel: { "1w": "1 हप्ता", "15d": "15 दिन", "30d": "30 दिन", "45d": "45 दिन", "2m": "2 महिना", "3m": "3 महिना" },
  horizonAdj: { "1w": "1 हप्ते", "15d": "15 दिने", "30d": "30 दिने", "45d": "45 दिने", "2m": "2 महिने", "3m": "3 महिने" },
  horizonPicker: {
    question: "कति समय राख्नुहुन्छ?",
    aria: "होल्ड अवधि",
    lost: "औसतमा घाटा",
    lostTitle: (label) => `${label}: 10 वर्षको डाटामा औसतमा घाटा`,
  },
  signal: { ready: "किन्ने मूल्यमा", breakout: "ब्रेकआउट", wait: "घट्न पर्खनुहोस्", not_yet: "अझै घट्दै", avoid: "नकिन्नुहोस्" },
  caution: "किन्ने मूल्य, कमजोर रेकर्ड",
  verdict: { illiquid: "कम कारोबार", strong: "बलियो उम्मेदवार", watch: "नजर राख्नुहोस्", avoid: "अहिले नकिन्नुहोस्" },
  part: { fundamental: "कम्पनी", technical: "मूल्यको दिशा", risk: "सुरक्षा" },
  score: (n) => `स्कोर ${n}`,
  scoreAria: (n) => `100 मध्ये ${n} स्कोर`,
  qualityScore: "गुणस्तर स्कोर",
  whatMeans: "यसको अर्थ के हो?",
  notFound: { title: "पेज भेटिएन", text: "त्यो पेज वा शेयर भेटिएन।", back: "आजका छनोटमा फर्कनुहोस्" },
};

export const common = messages(en, ne);

// Badge text for a signal; a buy signal on a stock whose past signals lost money reads as a caution.
export const signalText = (lang: Locale, signal: Signal, weak?: boolean) => (isCaution(signal, weak) ? common[lang].caution : common[lang].signal[signal]);
