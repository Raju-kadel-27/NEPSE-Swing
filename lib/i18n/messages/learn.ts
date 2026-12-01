import { messages } from "../define";

export type LessonId = "t3" | "stop-loss" | "circuits" | "tips" | "rights" | "pumps";
export type LessonText = { short: string; title: string; points: string[]; takeaway: string };
type Odds = { adj: string; wins: number; median: string };

// /learn: one-minute lessons; ids stay the same in every language so #anchors work.
const en = {
  meta: {
    title: "Learn",
    description: "One-minute lessons for new NEPSE investors: T+3, stop-loss, circuits, why tips fail, right-share dilution and operator pumps.",
  },
  eyebrow: "One minute each",
  title: "Learn the basics before you buy",
  intro: "Six short lessons that protect new investors from the most common, most expensive mistakes on NEPSE.",
  navAria: "Lessons",
  gotTip: "Got a tip?",
  checkFirst: "Check it here first",
  and: ", and",
  readRisks: "read the risks",
  end: ".",
  lessons: (o: Odds): Record<LessonId, LessonText> => ({
    t3: {
      short: "T+3", title: "T+3: you can't sell straight away",
      points: [
        "Shares you buy reach your demat account a few days later. You can sell them from the 3rd trading day after you buy (buy Monday, sell from Thursday).",
        "If the price falls in those first days, you have to watch. Your stop-loss can't protect you yet.",
        "This is why buying right after a big jump is risky: the pullback often comes before you are allowed to sell.",
      ],
      takeaway: "Only buy what you are happy to hold for at least a few days, whatever happens.",
    },
    "stop-loss": {
      short: "Stop-loss", title: "Stop-loss: decide your exit before you buy",
      points: [
        "A stop-loss is the price where you admit you were wrong and sell. Pick it before you buy, when you are calm.",
        "Most brokers' trading systems (TMS) don't sell for you automatically. Check the closing price each day and sell if it closed below your stop.",
        "Selling at a 7% loss feels bad. Holding and watching it become a 40% loss feels much worse, and takes years to recover.",
      ],
      takeaway: "Small losses are part of the plan. Big losses come from not having one.",
    },
    circuits: {
      short: "Circuits", title: "Circuits: the 10% daily limit",
      points: [
        "A NEPSE stock can't move more than 10% up or down from the previous day's close. Hitting that limit is called a circuit.",
        "At an upper circuit everyone wants to buy and almost no one sells, so most buy orders never fill. At a lower circuit it is the other way: you can't sell.",
        "Several upper circuits in a row on a small company with no news is a classic sign of a pump.",
      ],
      takeaway: "A stock hitting circuits is not a bargain. It is a warning to slow down.",
    },
    tips: {
      short: "Why tips fail", title: "Why tips fail",
      points: [
        "By the time a tip reaches your feed, the people who shared it usually bought earlier and cheaper. Your buying is what lets them sell.",
        "Tip pages post their winners and quietly delete the losers, so they look far better than they are.",
        `Even careful rules lose often. Over 10 years, trades following our own rules for a ${o.adj} hold made money about ${o.wins} times in 10; the typical trade returned ${o.median}.`,
      ],
      takeaway: "Nobody can promise a return. Anyone who does is selling something.",
    },
    rights: {
      short: "Right shares", title: "Right shares: why the price drops",
      points: [
        "A right issue lets existing shareholders buy new shares, usually at Rs 100 each, often far below the market price.",
        "After the book-closure date the market price adjusts down, because there are now more shares for the same company.",
        "If you don't pay to take up your rights, your share of the company shrinks. That is dilution.",
      ],
      takeaway: "A coming right issue is not free money. Plan for the price drop and the cash you will need.",
    },
    pumps: {
      short: "Operator pumps", title: "Operator pumps: how they work",
      points: [
        "1. A group quietly buys a small, thinly traded stock while it is cheap.",
        "2. They trade it among themselves to push the price up, often with several upper circuits and volume many times normal.",
        "3. Posts appear everywhere: \"next multibagger\", \"last chance\", screenshots of profits.",
        "4. New buyers rush in. The group sells to them. With no buyers left, the price falls hard, sometimes with lower circuits you can't sell into.",
      ],
      takeaway: "Fast rise + huge volume + no news + hype online = stay away.",
    },
  }),
};

const ne: typeof en = {
  meta: {
    title: "सिक्नुहोस्",
    description: "नयाँ NEPSE लगानीकर्ताका लागि एक मिनेटका पाठ: T+3, स्टप-लस, सर्किट, टिप्स किन असफल हुन्छन्, हकप्रद शेयरको डाइलुसन र अपरेटर पम्प।",
  },
  eyebrow: "हरेक एक मिनेटको",
  title: "किन्नुअघि आधारभूत कुरा सिक्नुहोस्",
  intro: "छवटा छोटा पाठ, जसले नयाँ लगानीकर्तालाई NEPSE मा सबैभन्दा धेरै हुने र सबैभन्दा महँगो पर्ने गल्तीबाट जोगाउँछन्।",
  navAria: "पाठहरू",
  gotTip: "टिप्स पाउनुभयो?",
  checkFirst: "पहिले यहाँ जाँच्नुहोस्",
  and: ", र",
  readRisks: "जोखिमहरू पढ्नुहोस्",
  end: "।",
  lessons: (o) => ({
    t3: {
      short: "T+3", title: "T+3: किन्नेबित्तिकै बेच्न मिल्दैन",
      points: [
        "किनेको शेयर केही दिनपछि मात्र तपाईंको डिम्याट खातामा आउँछ। किनेको 3 कारोबार दिनपछिदेखि मात्र बेच्न सकिन्छ (सोमबार किने, बिहीबारदेखि बेच्न मिल्छ)।",
        "ती सुरुका दिनमा मूल्य झर्‍यो भने तपाईंले हेरेर बस्नुपर्छ। स्टप-लसले अझै जोगाउन सक्दैन।",
        "त्यसैले ठूलो उछालपछि तुरुन्तै किन्नु जोखिमपूर्ण हुन्छ: बेच्न पाउनुअघि नै मूल्य प्रायः फर्किन्छ।",
      ],
      takeaway: "जे भए पनि कम्तीमा केही दिन राख्न तयार हुनुहुन्छ भने मात्र किन्नुहोस्।",
    },
    "stop-loss": {
      short: "स्टप-लस", title: "स्टप-लस: किन्नुअघि नै निस्कने बाटो तय गर्नुहोस्",
      points: [
        "स्टप-लस भनेको आफ्नो अनुमान गलत भयो भनेर स्वीकारेर बेच्ने मूल्य हो। यसलाई किन्नुअघि, शान्त हुँदा नै तय गर्नुहोस्।",
        "धेरैजसो ब्रोकरको कारोबार प्रणाली (TMS) ले तपाईंका लागि आफैँ बेचिदिँदैन। हरेक दिन बन्द मूल्य हेर्नुहोस्, र स्टपभन्दा तल बन्द भयो भने बेच्नुहोस्।",
        "7% घाटामा बेच्दा नरमाइलो लाग्छ। राखिरहँदा त्यो 40% घाटा बनेको हेर्नु झन् धेरै नरमाइलो हुन्छ, र पूर्ति हुन वर्षौँ लाग्छ।",
      ],
      takeaway: "साना घाटा योजनाकै भाग हुन्। ठूला घाटा योजना नहुँदा आउँछन्।",
    },
    circuits: {
      short: "सर्किट", title: "सर्किट: दिनको 10% सीमा",
      points: [
        "NEPSE को कुनै शेयर अघिल्लो दिनको बन्द मूल्यभन्दा 10% भन्दा बढी माथि वा तल जान सक्दैन। त्यो सीमामा पुग्नुलाई सर्किट भनिन्छ।",
        "माथिल्लो सर्किटमा सबैजना किन्न चाहन्छन् र बेच्ने लगभग कोही हुँदैन, त्यसैले धेरैजसो किन्ने अर्डर पूरा हुँदैनन्। तल्लो सर्किटमा उल्टो हुन्छ: तपाईं बेच्न सक्नुहुन्न।",
        "कुनै समाचार नभएको सानो कम्पनीमा लगातार धेरै माथिल्लो सर्किट लाग्नु पम्पको पुरानो संकेत हो।",
      ],
      takeaway: "सर्किट लागिरहेको शेयर सस्तो अवसर होइन। यो बिस्तारै जानुहोस् भन्ने चेतावनी हो।",
    },
    tips: {
      short: "टिप्स किन असफल", title: "टिप्स किन असफल हुन्छन्",
      points: [
        "टिप्स तपाईंको फिडमा आइपुग्दासम्म, सेयर गर्नेहरूले प्रायः पहिले नै सस्तोमा किनिसकेका हुन्छन्। तपाईंले किन्दा नै उनीहरूले बेच्न पाउँछन्।",
        "टिप्स पेजहरूले जितेका पोस्ट राख्छन् र हारेका चुपचाप मेटाउँछन्, त्यसैले उनीहरू वास्तविकताभन्दा धेरै राम्रो देखिन्छन्।",
        `सावधानीपूर्ण नियम पनि धेरै पटक हार्छन्। 10 वर्षमा, ${o.adj} होल्डका लागि हाम्रै नियम पालना गरेका कारोबारमा 10 मध्ये करिब ${o.wins} पटक नाफा भयो; सामान्य कारोबारको प्रतिफल ${o.median} रह्यो।`,
      ],
      takeaway: "कसैले पनि प्रतिफलको वाचा गर्न सक्दैन। गर्छ भने उसले केही बेच्दैछ।",
    },
    rights: {
      short: "हकप्रद शेयर", title: "हकप्रद शेयर: मूल्य किन घट्छ",
      points: [
        "हकप्रद शेयरले भइरहेका शेयरधनीलाई नयाँ शेयर किन्न दिन्छ, प्रायः रु. 100 मा, जुन बजार मूल्यभन्दा धेरै कम हुन सक्छ।",
        "बुक क्लोज भएपछि बजार मूल्य तल समायोजन हुन्छ, किनकि उही कम्पनीका अब धेरै शेयर हुन्छन्।",
        "आफ्नो हकप्रद शेयर पैसा तिरेर नलिनुभयो भने कम्पनीमा तपाईंको हिस्सा घट्छ। यसैलाई डाइलुसन भनिन्छ।",
      ],
      takeaway: "आउँदै गरेको हकप्रद शेयर सित्तैको पैसा होइन। मूल्य घट्ने र चाहिने नगदको योजना बनाउनुहोस्।",
    },
    pumps: {
      short: "अपरेटर पम्प", title: "अपरेटर पम्प: कसरी हुन्छ",
      points: [
        "1. एउटा समूहले कम कारोबार हुने सानो शेयर सस्तो हुँदा चुपचाप किन्छ।",
        "2. उनीहरू आपसमै किनबेच गरेर मूल्य माथि धकेल्छन्, प्रायः लगातार माथिल्लो सर्किट र सामान्यभन्दा कैयौँ गुणा भोल्युमसहित।",
        "3. जताततै पोस्ट देखिन्छन्: \"अर्को मल्टिब्यागर\", \"अन्तिम मौका\", नाफाका स्क्रिनसट।",
        "4. नयाँ किन्नेहरू दौडिएर आउँछन्। समूहले उनीहरूलाई बेच्छ। किन्ने कोही नबाँकेपछि मूल्य जोडले झर्छ, कहिलेकाहीँ तल्लो सर्किटसहित, जहाँ बेच्नै सकिँदैन।",
      ],
      takeaway: "छिटो उकालो + ठूलो भोल्युम + कुनै समाचार छैन + अनलाइनमा हल्ला = टाढै बस्नुहोस्।",
    },
  }),
};

export const learn = messages(en, ne);
