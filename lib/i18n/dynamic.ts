import type { Locale } from "./config";

const N = "([-+]?[\\d.,]+)";
const FY = "([\\d/]+)";

// Support/average labels from lib/scoring/entry.ts and technical.ts ("50-day average", "20-day low", "50-day").
export function level(label: string): string {
  let m: RegExpMatchArray | null;
  if ((m = label.match(/^(\d+)-day average$/))) return `${m[1]} दिने औसत`;
  if ((m = label.match(/^(\d+)-day low$/))) return `${m[1]} दिनको न्यूनतम`;
  if ((m = label.match(/^(\d+)-day$/))) return `${m[1]} दिने`;
  if (label === "breakout level") return "ब्रेकआउट स्तर";
  return label;
}

const money = (s: string) => s.replace(/ crore$/, " करोड").replace(/ lakh$/, " लाख");
const days = (d: string) => (d === "today" ? "आज" : d.replace(/^(\d+) trading days? ago$/, "$1 कारोबार दिनअघि"));

type Rule = [RegExp, (...m: string[]) => string];
const re = (s: string) => new RegExp(`^${s}$`);

// Ordered: the first matching pattern wins. Templates mirror lib/scoring (reasons, flags, notes) and lib/scoring/warnings.ts.
const RULES: Rule[] = [
  // Notes that wrap another sentence.
  [/^(.+)\. Wait until the selling stops before buying\.$/, (w) => `${tr("ne", w)}। बिक्री रोकिएपछि मात्र किन्नुहोस्।`],
  // entry.ts notes
  [re("Too illiquid to trade safely\\."), () => "सुरक्षित रूपमा किनबेच गर्न धेरै कम कारोबार हुन्छ।"],
  [re("Score is too low; not a buy at any price for now\\."), () => "स्कोर धेरै कम छ; अहिले जुनसुकै मूल्यमा पनि नकिन्नुहोस्।"],
  [re(`Closed at a new high above ${N} on ${N}x normal volume\\. Buy only inside the zone; don't chase a gap up\\.`),
    (h, v) => `सामान्यभन्दा ${v} गुणा भोल्युमसँग ${h} भन्दा माथि नयाँ उच्च मूल्यमा बन्द भयो। किन्ने दायराभित्र मात्र किन्नुहोस्; उफ्रिएको मूल्यको पछि नदौडिनुहोस्।`],
  [re(`Trading below its (.+) \\(${N}\\)\\. Wait until it closes back above it\\.`),
    (l, v) => `मूल्य आफ्नो ${level(l)} (${v}) भन्दा तल छ। फेरि त्यसभन्दा माथि बन्द नभएसम्म पर्खनुहोस्।`],
  [re("Price is falling with no support nearby\\. Wait for it to stabilise\\."), () => "मूल्य घट्दैछ र नजिकै कुनै सहारा छैन। स्थिर नभएसम्म पर्खनुहोस्।"],
  [re(`Ran up sharply in the last few days\\. Wait for it to settle back toward ${N} before buying\\.`),
    (v) => `पछिल्ला केही दिनमा मूल्य धेरै उक्लियो। किन्नुअघि ${v} तिर फर्किन्जेल पर्खनुहोस्।`],
  [re(`In the buy zone, just above its (.+) \\(${N}\\)\\. Use a limit order inside the zone\\.`),
    (l, v) => `किन्ने दायराभित्र छ, आफ्नो ${level(l)} (${v}) भन्दा अलि माथि। दायराभित्र लिमिट अर्डर राख्नुहोस्।`],
  [re(`Extended: ${N}% above its buy zone\\. Good stock, but buying here means a wide stop\\.`),
    (g) => `धेरै माथि पुगेको: किन्ने दायराभन्दा ${g}% माथि। शेयर राम्रो हो, तर यहाँ किन्दा स्टप-लस टाढा पर्छ।`],
  [re(`${N}% above the buy zone\\. Set a limit order at ${N} or lower and wait for a dip\\.`),
    (g, v) => `किन्ने दायराभन्दा ${g}% माथि। ${v} वा कममा लिमिट अर्डर राखेर मूल्य घट्न पर्खनुहोस्।`],
  [re("The price is at a buy level, but the whole market is falling \\(most stocks are below their 50-day average\\)\\. Wait for the market to turn\\."),
    () => "मूल्य किन्ने स्तरमा छ, तर पूरै बजार घट्दैछ (धेरैजसो शेयर आफ्नो 50 दिने औसतभन्दा तल छन्)। बजार फर्किन्जेल पर्खनुहोस्।"],
  [re(`Money is tight: banks are lending to each other at ${N}% \\(30-day average\\)\\. In the 2016-2026 backtest, buys at 4% or more lost money on average\\. Wait for rates to ease\\.`),
    (r) => `बजारमा पैसा कसिलो छ: बैंकहरूले एकअर्कालाई ${r}% मा ऋण दिइरहेका छन् (30 दिनको औसत)। 2016-2026 को ब्याकटेस्टमा यो दर 4% वा बढी हुँदा किनेका शेयरमा औसतमा घाटा भयो। ब्याजदर घट्न पर्खनुहोस्।`],
  // warnings.ts
  [/^Hit the -10% lower circuit (today|\d+ trading days? ago): panic selling tends to continue$/,
    (d) => `${days(d)} -10% तल्लो सर्किट लाग्यो: डरले हुने बिक्री प्रायः जारी रहन्छ`],
  [re("Death cross: the 50-day average fell below the 200-day average in the last 4 weeks"),
    () => "डेथ क्रस: पछिल्लो 4 हप्तामा 50 दिने औसत 200 दिने औसतभन्दा तल झर्‍यो"],
  [re(`Heavy selling: volume ${N}x normal with ${N}% of it on down days`),
    (v, p) => `भारी बिक्री: भोल्युम सामान्यभन्दा ${v} गुणा, जसको ${p}% मूल्य घटेका दिनमा`],
  // index.ts
  [re(`Priced above Rs ${N}: in the backtest, buys at these prices did worse \\(${N}% vs ${N}% per 2-month trade in 2022-26\\)`),
    (p, a, b) => `रु. ${p} भन्दा महँगो: ब्याकटेस्टमा यस्तो मूल्यका शेयर किन्दा नतिजा कमजोर भयो (2022-26 मा 2 महिने कारोबारमा ${a}%, अरूमा ${b}%)`],
  // fundamental.ts
  [re(`Earnings improving: EPS up year on year in each of the last ${N} reported quarters`),
    (n) => `कमाइ सुधारिँदै: पछिल्ला ${n} त्रैमासिक नतिजा सबैमा EPS गत वर्षभन्दा बढी`],
  [re("Earnings weakening: EPS down year on year in the last 2 reported quarters"),
    () => "कमाइ कमजोर हुँदै: पछिल्ला 2 त्रैमासिक नतिजामा EPS गत वर्षभन्दा कम"],
  [re(`Earnings growth speeding up: ${N}% then ${N}% year on year`),
    (a, b) => `कमाइको वृद्धि तीव्र हुँदै: गत वर्षको तुलनामा ${a}% पछि ${b}%`],
  [re(`Book value per share up ${N}% in a year`), (p) => `प्रति शेयर बुक भ्यालु एक वर्षमा ${p}% बढ्यो`],
  [re(`Book value per share down ${N}% in a year`), (p) => `प्रति शेयर बुक भ्यालु एक वर्षमा ${p}% घट्यो`],
  [re(`EPS up ${N}% year on year \\(Q(\\d) ${FY}\\)`), (p, q, y) => `EPS गत वर्षभन्दा ${p}% बढ्यो (Q${q} ${y})`],
  [re(`Strong ROE of ${N}%`), (r) => `बलियो ROE: ${r}%`],
  [re(`Weak ROE of ${N}%`), (r) => `कमजोर ROE: ${r}%`],
  [re(`Clean loan book: NPL ${N}%`), (n) => `ऋण राम्रो अवस्थामा: खराब कर्जा (NPL) ${n}%`],
  [re(`High bad loans: NPL ${N}%`), (n) => `खराब कर्जा धेरै: NPL ${n}%`],
  [re(`Capital adequacy close to the NRB minimum \\(CAR ${N}%\\)`), (c) => `पुँजी पर्याप्तता NRB को न्यूनतम सीमा नजिक (CAR ${c}%)`],
  [re("No financial reports available"), () => "वित्तीय विवरण उपलब्ध छैन"],
  [re(`EPS down ${N}% year on year`), (p) => `EPS गत वर्षभन्दा ${p}% घट्यो`],
  [re("Loss-making or zero EPS"), () => "घाटामा वा EPS शून्य"],
  [re(`Cheap vs peers: P/E ${N} vs sector ${N}`), (a, b) => `उस्तै कम्पनीभन्दा सस्तो: P/E ${a}, क्षेत्रको ${b}`],
  [re(`Expensive vs peers: P/E ${N} vs sector ${N}`), (a, b) => `उस्तै कम्पनीभन्दा महँगो: P/E ${a}, क्षेत्रको ${b}`],
  [re(`Good payout: ${N}% dividend \\(cash \\+ bonus\\) for ${FY}`), (p, y) => `राम्रो लाभांश: ${y} का लागि ${p}% (नगद + बोनस)`],
  [re(`No dividend since ${FY}`), (y) => `${y} पछि लाभांश छैन`],
  [re("No dividend history"), () => "लाभांशको इतिहास छैन"],
  // technical.ts
  [re("Uptrend: price above its (\\d+-day) and (\\d+-day) averages"), (a, b) => `बढ्दो दिशा: मूल्य आफ्नो ${level(a)} र ${level(b)} औसतभन्दा माथि`],
  [re("Downtrend: price below its (\\d+-day) and (\\d+-day) averages"), (a, b) => `घट्दो दिशा: मूल्य आफ्नो ${level(a)} र ${level(b)} औसतभन्दा तल`],
  [re("Mixed trend: above its (\\d+-day) but below its (\\d+-day) average"), (a, b) => `मिश्रित दिशा: ${level(a)} औसतभन्दा माथि तर ${level(b)} औसतभन्दा तल`],
  [re("Short-term weakness: below its (\\d+-day) average"), (a) => `छोटो अवधिको कमजोरी: ${level(a)} औसतभन्दा तल`],
  [re(`Healthy momentum \\(RSI ${N}\\)`), (r) => `स्वस्थ गति (RSI ${r})`],
  [re(`Strong momentum \\(RSI ${N}\\); in NEPSE this usually continues`), (r) => `बलियो गति (RSI ${r}); NEPSE मा यो प्रायः जारी रहन्छ`],
  [re(`Very stretched \\(RSI ${N}\\): strong, but expect sharp swings`), (r) => `धेरै तन्किएको (RSI ${r}): बलियो छ, तर ठूलो उतारचढाव आउन सक्छ`],
  [re(`Oversold \\(RSI ${N}\\): falling stocks in NEPSE usually keep falling`), (r) => `धेरै बिक्री भएको (RSI ${r}): NEPSE मा घट्दै गरेका शेयर प्रायः घट्दै जान्छन्`],
  [re("MACD bullish and strengthening"), () => "MACD सकारात्मक र बलियो हुँदै"],
  [re("Trading near its 52-week high \\(possible breakout\\)"), () => "52 हप्ताको उच्च मूल्य नजिक (ब्रेकआउट हुन सक्छ)"],
  [re("Trading near its 52-week low"), () => "52 हप्ताको न्यूनतम मूल्य नजिक"],
  [re(`Volume rising \\(${N}x its recent average\\)`), (v) => `भोल्युम बढ्दै (हालको औसतभन्दा ${v} गुणा)`],
  // risk.ts
  [re("Illiquid: about NPR (.+) traded per day"), (a) => `कम कारोबार: दिनमा करिब रु. ${money(a)} मात्र`],
  [re("Liquid: about NPR (.+) traded per day"), (a) => `राम्रो कारोबार: दिनमा करिब रु. ${money(a)}`],
  [re(`Very volatile: moves about ${N}% a day`), (p) => `धेरै उतारचढाव: दिनमा करिब ${p}% चल्छ`],
  [re(`${N} circuit-sized moves in 3 months, possible operator activity`), (n) => `3 महिनामा ${n} पटक सर्किट जत्रो चाल, अपरेटर सक्रिय हुन सक्छ`],
  [re(`Up ${N}% in (5 days|1 day): a pullback is likely before new shares can be sold \\(T\\+3\\)`),
    (p, d) => `${d === "1 day" ? "1 दिनमा" : "5 दिनमा"} ${p}% बढ्यो: नयाँ किनेको शेयर बेच्न मिल्नुअघि (T+3) मूल्य फर्किन सक्छ`],
  [re("Right share issue pending \\((.+)\\), dilutes existing holders"), (r) => `हकप्रद शेयर जारी हुन बाँकी (${r}), हालका शेयरधनीको हिस्सा घट्छ`],
];

// Translates sentences built in lib/ (pick reasons, flags, notes, support labels); unknown text falls back to English.
export function tr(lang: Locale, text: string): string {
  if (lang === "en") return text;
  for (const [rx, f] of RULES) {
    const m = text.match(rx);
    if (m) return f(...m.slice(1));
  }
  return level(text);
}

export const RULE_COUNT = RULES.length;
