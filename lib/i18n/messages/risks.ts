import { messages } from "../define";

// /risks page.
const en = {
  meta: {
    title: "Risks",
    description: "Read this before you buy any NEPSE stock: how often trades really make money, simple rules for beginners, and how to spot a pump-and-dump tip.",
  },
  eyebrow: "Read this before you buy",
  title: "The risks, in plain words",
  intro: "This site shows what the numbers say about a stock. It is not investment advice, and we are not a licensed investment adviser. You decide what to buy, and you carry the risk.",
  howOften: "How often it works",
  oddsLine: (adj: string, wins: number, median: string, avg: string) =>
    `Over 10 years of past prices, trades that followed our rules for a ${adj} hold made money about ${wins} times in 10. The typical trade returned ${median} and the average ${avg} after fees and tax.`,
  oddsMeaning: "So most of the profit comes from a few big winners, and you need to stay in the game through many small losses to catch them. Losing several trades in a row is normal. Past results do not promise future ones.",
  seeResults: "See every result",
  rulesTitle: "Simple rules that protect you",
  rules: [
    "Only invest money you won't need for at least a year. Never use loan or margin money.",
    "Put no more than about a tenth of your money in any one stock.",
    "Decide your stop-loss before you buy, and sell if the price closes below it. Small losses are part of the plan.",
    "Remember T+3: shares you buy can only be sold 3 trading days later, so you can't escape a fall in the first days.",
    "Don't buy because a price jumped. Wait for it to come back to its buy range.",
    "Check the company's latest quarterly results yourself. A good story is not a good result.",
  ],
  trapTitle: "Signs a tip is a trap",
  tipSigns: [
    "Promises like \"guaranteed\", \"double in a month\" or \"last chance\"",
    "Screenshots of other people's profits, or paid VIP groups",
    "Several upper circuits (+10% days) in a row on a small company with weak results",
    "Volume suddenly many times higher than normal with no news",
    "Pressure to buy today, before you have time to check",
    "The person sharing the tip already owns the stock and needs buyers",
  ],
  trapNote: "Groups sometimes buy a small stock cheaply, push the price up, then sell to the people who arrive late. Look up any tip here before you act on it.",
  dataTitle: "About our data",
  data1: "Prices and company results are collected from public websites after each trading day. They can be late or wrong, and company announcements such as bonus or right shares can take a day to show up.",
  data2: "Check important numbers with the company's own report or the official NEPSE website before trading.",
};

const ne: typeof en = {
  meta: {
    title: "जोखिमहरू",
    description: "कुनै पनि NEPSE शेयर किन्नुअघि यो पढ्नुहोस्: कारोबारमा साँच्चै कति पटक नाफा हुन्छ, सुरुवातीका लागि सजिला नियम, र पम्प-एन्ड-डम्प टिप्स कसरी चिन्ने।",
  },
  eyebrow: "किन्नुअघि यो पढ्नुहोस्",
  title: "जोखिमहरू, सजिलो भाषामा",
  intro: "यो साइटले शेयरबारे अंकहरूले के भन्छन् भनेर देखाउँछ। यो लगानी सल्लाह होइन, र हामी इजाजतप्राप्त लगानी सल्लाहकार होइनौँ। के किन्ने भन्ने निर्णय तपाईंको हो, र जोखिम पनि तपाईंकै हो।",
  howOften: "कति पटक सफल हुन्छ",
  oddsLine: (adj, wins, median, avg) =>
    `विगत 10 वर्षको मूल्यमा, ${adj} होल्डका लागि हाम्रा नियम पालना गरेका कारोबारमा 10 मध्ये करिब ${wins} पटक नाफा भयो। शुल्क र करपछि सामान्य कारोबारको प्रतिफल ${median} र औसत ${avg} रह्यो।`,
  oddsMeaning: "यसको मतलब धेरैजसो नाफा केही ठूला जितबाट आउँछ, र ती समात्न धेरै साना घाटा सहँदै बजारमा टिकिरहनुपर्छ। लगातार केही कारोबार हार्नु सामान्य हो। विगतको नतिजाले भविष्यको ग्यारेन्टी दिँदैन।",
  seeResults: "सबै नतिजा हेर्नुहोस्",
  rulesTitle: "तपाईंलाई जोगाउने सजिला नियम",
  rules: [
    "कम्तीमा एक वर्ष नचाहिने पैसा मात्र लगानी गर्नुहोस्। ऋण वा मार्जिनको पैसा कहिल्यै नलगाउनुहोस्।",
    "कुनै एउटा शेयरमा आफ्नो पैसाको करिब दशौँ भागभन्दा बढी नराख्नुहोस्।",
    "किन्नुअघि नै स्टप-लस तय गर्नुहोस्, र मूल्य त्यसभन्दा तल बन्द भयो भने बेच्नुहोस्। साना घाटा योजनाकै भाग हुन्।",
    "T+3 सम्झनुहोस्: किनेको शेयर 3 कारोबार दिनपछि मात्र बेच्न मिल्छ, त्यसैले सुरुका दिनको गिरावटबाट भाग्न सकिँदैन।",
    "मूल्य उफ्रियो भनेर नकिन्नुहोस्। किन्ने दायरामा फर्कन पर्खनुहोस्।",
    "कम्पनीको पछिल्लो त्रैमासिक नतिजा आफैँ हेर्नुहोस्। राम्रो कथा राम्रो नतिजा होइन।",
  ],
  trapTitle: "टिप्स पासो हो भन्ने संकेत",
  tipSigns: [
    "\"ग्यारेन्टी\", \"एक महिनामा दोब्बर\" वा \"अन्तिम मौका\" जस्ता वाचा",
    "अरूको नाफाका स्क्रिनसट, वा पैसा तिर्नुपर्ने VIP समूह",
    "कमजोर नतिजा भएको सानो कम्पनीमा लगातार धेरै माथिल्लो सर्किट (+10% का दिन)",
    "कुनै समाचार बिना भोल्युम अचानक सामान्यभन्दा कैयौँ गुणा बढ्नु",
    "जाँच्ने समय नै नदिई आजै किन्न दबाब",
    "टिप्स सेयर गर्ने व्यक्तिसँग पहिले नै त्यो शेयर छ र उसलाई किन्ने मान्छे चाहिएको छ",
  ],
  trapNote: "कहिलेकाहीँ समूहहरूले सानो शेयर सस्तोमा किन्छन्, मूल्य माथि धकेल्छन्, अनि ढिलो आउनेहरूलाई बेच्छन्। कुनै पनि टिप्समा काम गर्नुअघि यहाँ हेर्नुहोस्।",
  dataTitle: "हाम्रो डाटाबारे",
  data1: "मूल्य र कम्पनीको नतिजा हरेक कारोबार दिनपछि सार्वजनिक वेबसाइटबाट संकलन गरिन्छ। यी ढिलो वा गलत हुन सक्छन्, र बोनस वा हकप्रद शेयर जस्ता कम्पनीका घोषणा देखिन एक दिन लाग्न सक्छ।",
  data2: "कारोबार गर्नुअघि महत्त्वपूर्ण अंकहरू कम्पनीकै रिपोर्ट वा NEPSE को आधिकारिक वेबसाइटमा जाँच्नुहोस्।",
};

export const risks = messages(en, ne);
