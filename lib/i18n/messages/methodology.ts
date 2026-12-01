import { messages } from "../define";

type Section = { title: string; body: string; items: string[] };

// "How it works" page; section keys match the accordion ids.
const en = {
  metaTitle: "How it works",
  metaDescription: "How NEPSE Swing scores stocks: company, price trend and safety, the buy zone, stop-loss and target, and the 10-year backtest behind them.",
  eyebrow: "Transparent by design",
  title: "How the picks are made",
  intro: "Every stock gets a quality score from 0 to 100, built from three parts: Company, Price trend and Safety. Separately, an entry signal says whether today's price is a good place to buy. Each score comes with the reasons and warnings behind it, so you can check the evidence yourself.",
  bands: { strong: "Strong candidate", watch: "Watchlist", avoid: "Avoid for now" },
  componentsTitle: "Scoring components",
  componentsDesc: "What goes into each part of the score",
  sections: (tightRate: number): Record<"fundamental" | "technical" | "risk" | "entry" | "plan" | "data", Section> => ({
    fundamental: {
      title: "Company (fundamentals)",
      body: "From the latest quarterly report the company publishes.",
      items: [
        "EPS growth against the same quarter last year (Nepali fiscal quarters)",
        "P/E and P/B against the median of the stock's own sector, so banks are compared with banks and hydros with hydros",
        "Return on equity",
        "Dividend (cash plus bonus) from the last two fiscal years",
        "Banks: non-performing loans (NPL) and capital adequacy (CAR) against the NRB minimum, when available",
        "Shown but not scored yet: EPS up (or down) year on year over several quarters in a row, faster earnings growth, and book value per share growth. These count once a year of quarters is stored and they can be backtested",
      ],
    },
    technical: {
      title: "Price trend (technicals)",
      body: "From daily closing prices and volume.",
      items: [
        "Trend: price against its 50-day and 200-day averages (120/180-day averages while history is short)",
        "RSI (14): best from 45 up; in NEPSE strong momentum tends to continue, so high RSI is not penalised much, and low RSI (falling) is",
        "MACD histogram: positive and rising is best",
        "Position in the 52-week range",
        "Recent volume against its average (accumulation)",
      ],
    },
    risk: {
      title: "Safety (risk and liquidity)",
      body: "Can you get in and out safely within 2-3 months?",
      items: [
        "Average daily turnover. Stocks under Rs 10 lakh a day are marked illiquid",
        "Volatility (average daily range as a % of price)",
        "Circuit-sized moves (±10%) in the last 3 months, a sign of operator activity",
        "Recent right shares (dilution). An upcoming book closure is not penalised: in the backtest, buys within a month before a bonus or right adjustment did better than average",
        "Recent spikes, which tend to pull back during the settlement lock",
        "Warnings that block a buy signal: a -10% lower circuit in the last 2 weeks, a death cross (50-day average falling below the 200-day) in the last 4 weeks, or heavy selling volume",
      ],
    },
    entry: {
      title: "Buy zone and entry signal",
      body: "The score says whether a stock is good. The entry signal says whether today's price is a good place to buy it.",
      items: [
        "Support is the nearest level under the price: the 20-day average or 20-day low, the 50-day average, or the 120/180-day averages while history is short",
        "Buy zone: from the support up to one average daily range (ATR) above it. It does not move with today's price",
        "At buy price: score 60+ and the last close is inside the zone or within 1% under it, with no sharp run-up in the last few days",
        "Breakout: closed at a new high on at least 1.3x normal volume. The zone sits just above the old high",
        "Wait for a dip: a good stock trading above its zone. Set a limit order at the top of the zone",
        "Still falling: price is below every support. Wait until it closes back above the nearest average",
        `Tight money: while banks lend to each other at ${tightRate}% or more (NRB weighted average interbank rate, 30-day average), no stock is a buy`,
      ],
    },
    plan: {
      title: "Stop, target and settlement",
      body: "Measured from the top of the buy zone, the most you should pay.",
      items: [
        "Stop-loss: one ATR below the zone, and 2 to 4 ATR below its top depending on the holding period, so normal swings (and the settlement lock) don't trigger it",
        "Target: twice the risk above the top of the zone, but no further than the stock usually moves in your holding period, and never more than the period's cap. We publish 97% of the way to that level, so a rally that stalls just short still gets sold",
        "NEPSE trades Monday to Friday. Shares bought on a day can be sold 3 trading days later (buy Monday, sell from Thursday)",
        "Public holidays are not accounted for yet",
      ],
    },
    data: {
      title: "Where the data comes from",
      body: "Public pages, collected once each trading day.",
      items: [
        "Prices: ShareSansar's Today's Share Price page, every listed stock. Each day is stored, so price history grows over time",
        "Fundamentals: each company's Merolagani page (latest EPS, P/E, book value, dividend, bonus and right-share history), refreshed weekly. Each fetch is kept with its date, so trends build up over time",
        "Money conditions: Nepal Rastra Bank's daily interbank rate and liquidity series (from 2016), plus the current rate from its Short Term Interest Rates page each day",
        "EPS growth needs the same quarter a year earlier, so it fills in as quarters are collected",
        "Mutual funds, debentures, bonds and promoter shares are skipped",
      ],
    },
  }),
  holdTitle: "Holding period",
  holdDesc: "Pick how long you plan to hold. Short holds weigh the price trend more; long holds weigh company quality more. Targets are sized to how far a stock usually moves in that time.",
  holdCols: { hold: "Hold", company: "Company", trend: "Price trend", safety: "Safety", maxTarget: "Max target", daysToSell: "Days to sell after T+3" },
  limitsTitle: "Limits",
  limits: "This is a ranking, not a forecast. NEPSE is driven by liquidity cycles, NRB policy and a few large traders, and no score sees those coming. Use the picks as a shortlist, read the company's report yourself, and always set the stop-loss.",
  track: {
    title: "Track record",
    desc: (stocks: number, from: string, to: string) => `The current rules replayed day by day over ${stocks} stocks from ${from} to ${to}, using only the prices known on each day. A buy fills only if the price reaches the zone; it can't be sold before T+3; a day that touches both the stop and the target counts as stopped; results are after commission, fees and 7.5% capital gains tax. Company results have no history, so every company is scored as average here.`,
    cols: { hold: "Hold", trades: "Trades", madeMoney: "Made money", hitTarget: "Hit target", hitStop: "Hit stop", avg: "Avg per trade" },
    byPhase: "2-month hold by market phase (before the falling-market filter)",
    regime: { bull: "Rising market", neutral: "Sideways market", bear: "Falling market" },
    madeMoneyOf: (pct: number, n: string) => `${pct}% of ${n} trades made money`,
    byMoney: "2-month hold by money conditions (before the tight-money filter)",
    easy: (r: number) => `Interbank rate under ${r}%`,
    tight: (r: number) => `Interbank rate ${r}% or more`,
    note: "The market phase and the cost of money decide most of the result, which is why buy signals are held back while the market is falling or banks are short of cash (the interbank rate was 4% or more in early 2018, the first half of 2019, and from late 2021 to late 2023). The typical single trade loses a little; the profit comes from a minority of large winners, so the stop-loss and position size matter more than any one pick. Be aware that results were much better in 2016-2021 than in 2022-2026, when buys made under 1% per trade even with both filters. The one filter that held up in both periods is price: stocks under Rs 500 averaged +1.0% per 2-month trade in 2022-2026, against -1.8% for pricier ones, which is why the picks show stocks under Rs 500 by default.",
  },
};

const ne: typeof en = {
  metaTitle: "कसरी काम गर्छ",
  metaDescription: "NEPSE Swing ले शेयरलाई कसरी स्कोर दिन्छ: कम्पनी, मूल्यको दिशा र सुरक्षा, किन्ने दायरा, स्टप-लस र लक्ष्य, र यसको पछाडिको 10 वर्षको ब्याकटेस्ट।",
  eyebrow: "सबै कुरा खुला",
  title: "छनोटहरू कसरी बन्छन्",
  intro: "हरेक शेयरलाई 0 देखि 100 सम्मको गुणस्तर स्कोर दिइन्छ, जुन तीन भागबाट बन्छ: कम्पनी, मूल्यको दिशा र सुरक्षा। छुट्टै, किन्ने संकेतले आजको मूल्य किन्नका लागि ठीक छ कि छैन भन्छ। हरेक स्कोरसँग त्यसका कारण र चेतावनी पनि देखाइन्छ, ताकि तपाईं आफैँ प्रमाण जाँच्न सक्नुहोस्।",
  bands: { strong: "बलियो उम्मेदवार", watch: "नजर राख्नुहोस्", avoid: "अहिले नकिन्नुहोस्" },
  componentsTitle: "स्कोरका भागहरू",
  componentsDesc: "स्कोरको हरेक भागमा के-के पर्छ",
  sections: (tightRate) => ({
    fundamental: {
      title: "कम्पनी (फन्डामेन्टल)",
      body: "कम्पनीले प्रकाशन गरेको पछिल्लो त्रैमासिक प्रतिवेदनबाट।",
      items: [
        "गत वर्षको सोही त्रैमाससँग तुलना गर्दा EPS (प्रति शेयर आम्दानी) को वृद्धि (नेपाली आर्थिक वर्षका त्रैमास)",
        "P/E र P/B लाई सोही क्षेत्रका शेयरको मध्यिका (median) सँग तुलना, ताकि बैंकलाई बैंकसँग र हाइड्रोलाई हाइड्रोसँग दाँजियोस्",
        "इक्विटीमा प्रतिफल (ROE)",
        "पछिल्ला दुई आर्थिक वर्षको लाभांश (नगद र बोनस)",
        "बैंक: उपलब्ध भएसम्म निष्क्रिय कर्जा (NPL) र पुँजी पर्याप्तता (CAR) लाई NRB को न्यूनतमसँग तुलना",
        "देखाइन्छ तर अझै स्कोरमा गनिँदैन: लगातार धेरै त्रैमास वर्षेनी EPS बढेको (वा घटेको), कमाइको वृद्धि छिटो भएको, र प्रति शेयर बुक भ्यालुको वृद्धि। एक वर्षका त्रैमास जम्मा भएपछि र ब्याकटेस्ट गर्न सकिएपछि यी गनिनेछन्",
      ],
    },
    technical: {
      title: "मूल्यको दिशा (टेक्निकल)",
      body: "दैनिक बन्द मूल्य र भोल्युमबाट।",
      items: [
        "दिशा: मूल्य 50 दिन र 200 दिनको औसतभन्दा माथि छ कि तल (इतिहास छोटो हुँदा 120/180 दिनको औसत)",
        "RSI (14): 45 भन्दा माथि राम्रो; NEPSE मा बलियो गति प्रायः जारी रहन्छ, त्यसैले उच्च RSI लाई धेरै घटाइँदैन, तर कम RSI (घट्दो) लाई घटाइन्छ",
        "MACD हिस्टोग्राम: धनात्मक र बढ्दो भए सबैभन्दा राम्रो",
        "52 हप्ताको दायरामा मूल्य कहाँ छ",
        "हालको भोल्युम आफ्नो औसतको तुलनामा (सञ्चय/accumulation)",
      ],
    },
    risk: {
      title: "सुरक्षा (जोखिम र तरलता)",
      body: "2-3 महिनाभित्र सुरक्षित रूपमा किन्न र बेच्न सकिन्छ?",
      items: [
        "औसत दैनिक कारोबार रकम। दिनको रु. 10 लाखभन्दा कम कारोबार हुने शेयरलाई कम कारोबार (illiquid) मानिन्छ",
        "उतारचढाव (औसत दैनिक दायरा, मूल्यको % मा)",
        "पछिल्लो 3 महिनामा सर्किट जत्रो चाल (±10%), अपरेटर सक्रिय भएको संकेत",
        "हालैको हकप्रद शेयर (डाइलुसन)। आउँदै गरेको बुक क्लोजलाई घटाइँदैन: ब्याकटेस्टमा बोनस वा हकप्रद समायोजनअघिको एक महिनाभित्र किन्दा औसतभन्दा राम्रो नतिजा आयो",
        "हालैको अचानक उछाल, जुन सेटलमेन्ट अवधिमा प्रायः फर्किन्छ",
        "किन्ने संकेत रोक्ने चेतावनी: पछिल्लो 2 हप्तामा -10% तल्लो सर्किट, पछिल्लो 4 हप्तामा डेथ क्रस (50 दिनको औसत 200 दिनको औसतभन्दा तल झरेको), वा धेरै बिक्री भोल्युम",
      ],
    },
    entry: {
      title: "किन्ने दायरा र किन्ने संकेत",
      body: "स्कोरले शेयर राम्रो हो कि होइन भन्छ। किन्ने संकेतले आजको मूल्य किन्नका लागि ठीक छ कि छैन भन्छ।",
      items: [
        "सपोर्ट भनेको मूल्यभन्दा तलको सबैभन्दा नजिकको स्तर हो: 20 दिनको औसत वा 20 दिनको न्यूनतम, 50 दिनको औसत, वा इतिहास छोटो हुँदा 120/180 दिनको औसत",
        "किन्ने दायरा: सपोर्टदेखि त्यसभन्दा एक औसत दैनिक दायरा (ATR) माथिसम्म। यो आजको मूल्यसँगै सर्दैन",
        "किन्ने मूल्यमा: स्कोर 60+ र अन्तिम बन्द मूल्य दायराभित्र वा त्यसभन्दा 1% भित्र तल, र पछिल्ला केही दिनमा तीव्र उछाल नभएको",
        "ब्रेकआउट: सामान्यभन्दा कम्तीमा 1.3 गुणा भोल्युमसहित नयाँ उच्च मूल्यमा बन्द भएको। दायरा पुरानो उच्च मूल्यभन्दा अलि माथि हुन्छ",
        "घट्न पर्खनुहोस्: राम्रो शेयर, तर दायराभन्दा माथि कारोबार भइरहेको। दायराको माथिल्लो मूल्यमा लिमिट अर्डर राख्नुहोस्",
        "अझै घट्दै: मूल्य सबै सपोर्टभन्दा तल छ। नजिकको औसतभन्दा माथि फेरि बन्द नभएसम्म पर्खनुहोस्",
        `पैसा कसिलो: बैंकहरूले एकअर्कालाई ${tightRate}% वा बढीमा कर्जा दिइरहेसम्म (NRB को भारित औसत अन्तरबैंक दर, 30 दिनको औसत) कुनै पनि शेयर किन्ने संकेतमा देखाइँदैन`,
      ],
    },
    plan: {
      title: "स्टप, लक्ष्य र सेटलमेन्ट",
      body: "किन्ने दायराको माथिल्लो मूल्य (तपाईंले तिर्नुपर्ने अधिकतम) बाट नापिन्छ।",
      items: [
        "स्टप-लस: दायराभन्दा एक ATR तल, र होल्ड अवधिअनुसार दायराको माथिल्लो मूल्यभन्दा 2 देखि 4 ATR तल, ताकि सामान्य उतारचढाव (र सेटलमेन्ट अवधि) ले यो नछोओस्",
        "लक्ष्य: दायराको माथिल्लो मूल्यभन्दा जोखिमको दोब्बर माथि, तर तपाईंको होल्ड अवधिमा शेयर सामान्यतया जति चल्छ त्योभन्दा बढी होइन, र अवधिको अधिकतम सीमाभन्दा कहिल्यै बढी होइन। हामी त्यो स्तरको 97% मा लक्ष्य देखाउँछौँ, ताकि अलिकति नपुगी रोकिएको उकालोमा पनि बिक्री होस्",
        "NEPSE मा सोमबारदेखि शुक्रबार कारोबार हुन्छ। कुनै दिन किनेको शेयर 3 कारोबार दिनपछि बेच्न मिल्छ (सोमबार किन्नुभयो भने बिहीबारदेखि बेच्न सकिन्छ)",
        "सार्वजनिक बिदा अझै गनिएको छैन",
      ],
    },
    data: {
      title: "डाटा कहाँबाट आउँछ",
      body: "सार्वजनिक पेजहरू, हरेक कारोबार दिन एक पटक सङ्कलन गरिन्छ।",
      items: [
        "मूल्य: ShareSansar को Today's Share Price पेज, सबै सूचीकृत शेयर। हरेक दिन सुरक्षित गरिन्छ, त्यसैले मूल्यको इतिहास समयसँगै बढ्दै जान्छ",
        "फन्डामेन्टल: हरेक कम्पनीको Merolagani पेज (पछिल्लो EPS, P/E, बुक भ्यालु, लाभांश, बोनस र हकप्रदको इतिहास), हरेक हप्ता अद्यावधिक। हरेक पटकको डाटा मितिसहित राखिन्छ, त्यसैले समयसँगै प्रवृत्ति देखिँदै जान्छ",
        "पैसाको अवस्था: नेपाल राष्ट्र बैंकको दैनिक अन्तरबैंक दर र तरलताको तथ्यांक (2016 देखि), साथै हरेक दिन यसको Short Term Interest Rates पेजबाट हालको दर",
        "EPS वृद्धिका लागि एक वर्षअघिको सोही त्रैमास चाहिन्छ, त्यसैले त्रैमास जम्मा हुँदै गएपछि यो भरिन्छ",
        "म्युचुअल फन्ड, डिबेन्चर, बन्ड र संस्थापक शेयर समावेश गरिँदैन",
      ],
    },
  }),
  holdTitle: "होल्ड अवधि",
  holdDesc: "कति समय राख्ने योजना छ, छान्नुहोस्। छोटो होल्डमा मूल्यको दिशालाई बढी महत्त्व दिइन्छ; लामो होल्डमा कम्पनीको गुणस्तरलाई। लक्ष्य त्यति समयमा शेयर सामान्यतया जति चल्छ, त्यसैअनुसार राखिन्छ।",
  holdCols: { hold: "होल्ड", company: "कम्पनी", trend: "मूल्यको दिशा", safety: "सुरक्षा", maxTarget: "अधिकतम लक्ष्य", daysToSell: "T+3 पछि बेच्न बाँकी दिन" },
  limitsTitle: "सीमाहरू",
  limits: "यो क्रम (ranking) हो, भविष्यवाणी होइन। NEPSE तरलताको चक्र, NRB को नीति र केही ठूला कारोबारीले चलाउँछन्, र कुनै पनि स्कोरले ती पहिल्यै देख्दैन। छनोटलाई छोटो सूचीका रूपमा प्रयोग गर्नुहोस्, कम्पनीको प्रतिवेदन आफैँ पढ्नुहोस्, र सधैँ स्टप-लस राख्नुहोस्।",
  track: {
    title: "विगतको रेकर्ड",
    desc: (stocks, from, to) => `हालका नियमलाई ${from} देखि ${to} सम्म ${stocks} शेयरमा दिनदिनै दोहोर्‍याइएको, हरेक दिन थाहा भएको मूल्य मात्र प्रयोग गरेर। मूल्य दायरामा पुगेमा मात्र खरिद हुन्छ; T+3 अघि बेच्न मिल्दैन; एकै दिन स्टप र लक्ष्य दुवै छोएमा स्टप भएको मानिन्छ; नतिजा कमिसन, शुल्क र 7.5% पुँजीगत लाभ करपछिको हो। कम्पनीको नतिजाको इतिहास नभएकाले यहाँ हरेक कम्पनीलाई औसत मानिएको छ।`,
    cols: { hold: "होल्ड", trades: "कारोबार", madeMoney: "नाफा भयो", hitTarget: "लक्ष्यमा पुग्यो", hitStop: "स्टपमा पुग्यो", avg: "प्रति कारोबार औसत" },
    byPhase: "बजारको अवस्थाअनुसार 2 महिने होल्ड (घट्दो बजारको फिल्टरअघि)",
    regime: { bull: "बढ्दो बजार", neutral: "स्थिर बजार", bear: "घट्दो बजार" },
    madeMoneyOf: (pct, n) => `${n} कारोबारमध्ये ${pct}% मा नाफा भयो`,
    byMoney: "पैसाको अवस्थाअनुसार 2 महिने होल्ड (कसिलो पैसाको फिल्टरअघि)",
    easy: (r) => `अन्तरबैंक दर ${r}% भन्दा कम`,
    tight: (r) => `अन्तरबैंक दर ${r}% वा बढी`,
    note: "नतिजाको धेरैजसो भाग बजारको अवस्था र पैसाको लागतले निर्धारण गर्छ, त्यसैले बजार घट्दा वा बैंकमा पैसाको अभाव हुँदा किन्ने संकेत रोकिन्छ (अन्तरबैंक दर 2018 को सुरुमा, 2019 को पहिलो आधामा, र 2021 को अन्त्यदेखि 2023 को अन्त्यसम्म 4% वा बढी थियो)। सामान्य एउटा कारोबारमा अलिकति घाटा हुन्छ; नाफा थोरै ठूला जित्ने कारोबारबाट आउँछ, त्यसैले कुनै एउटा छनोटभन्दा स्टप-लस र कति रकम राख्ने भन्ने कुरा बढी महत्त्वपूर्ण छ। ध्यान दिनुहोस्: 2016-2021 मा नतिजा 2022-2026 भन्दा धेरै राम्रो थियो; 2022-2026 मा दुवै फिल्टर लगाउँदा पनि प्रति कारोबार 1% भन्दा कम कमाइ भयो। दुवै अवधिमा काम गरेको एउटै फिल्टर मूल्य हो: 2022-2026 मा रु. 500 भन्दा सस्ता शेयरले प्रति 2 महिने कारोबार औसत +1.0% दिए, महँगाले -1.8%; त्यसैले छनोटमा पूर्वनिर्धारित रूपमा रु. 500 भन्दा कम मूल्यका शेयर देखाइन्छ।",
  },
};

export const methodology = messages(en, ne);
