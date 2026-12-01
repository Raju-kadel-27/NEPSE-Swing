# NEPSE Swing roadmap

Goal: protect beginner investors who follow Facebook/Instagram tips. Show them the truth about a stock and the market before they buy. Position: "check before you buy", not "a better tip page".

Update the checkboxes as work lands so any session can pick up from here.

## Facts that shape the product

- Backtest 2016-2026 (`lib/backtest/results/`, strategy `buy_now_regime`): 3M holds average +3.2% per trade but the median trade loses 1.6%, 47% winners, worst losing streak 84. 1W and 15D lose money on average.
- Audience is on phones, reads Facebook in Nepali, and knows the official NEPSE index number.
- Our "Market index" is an equal-weight average of tracked stocks, not the official NEPSE index.

## Phase 1: trust and mobile

- [x] Reword away from tips: "Buy today"/"Ready to buy" became "At buy price" (not "In buy range": ready includes closes up to 1% under the zone); hero says "Not tips".
- [x] Honesty block (`components/odds-card.tsx`) on home and stock pages: win rate, median and average trade, stop-loss rate for the selected hold period, from the backtest.
- [x] Red dot on hold periods that lost money on average (from backtest data, not hardcoded); default stays 2M.
- [x] Mixed signals ("Buy price, poor record" badge, `weakHistory`): when a stock's own past signals lost money, downgrade the badge instead of showing "Ready to buy" next to a warning.
- [x] Phone layout: card view by default under 768px.
- [ ] Simplify the picks table (fewer columns, e.g. drop EPS/P/E/Yield by default).
- [x] Performance page: backtest tiles + year-by-year table until live picks exist.
- [x] `/risks` page (odds, beginner rules, signs a tip is a trap, data caveats), linked from footer and odds card.
- [ ] Official NEPSE index alongside our equal-weight index (needs a data source; scraper does not collect it yet).
- [x] Stock page chart renders on phones (earlier blank was a screenshot timing issue).

## Phase 2: beginner value

- [x] "Check a tip" (`/check`, `lib/tip-check.ts`, box on home): verdict from circuit hits, volume spike + run-up (pump), liquidity, results, our history, today's price, pending rights. A low score ("avoid") is only a caution so "High risk" means a real problem.
- [x] "Market health today" traffic light (`lib/market-health.ts`) on home: red for tight money or falling market, green for rising, amber otherwise, with the backtest average for that state.
- [x] "How much should I put in?" calculator on stock pages (`lib/position-size.ts`): 1/2/3% risk to the stop including fees, capped at 10% of capital per stock (matches `/risks`); capital remembered in localStorage.
- [x] `/learn`: one-minute cards on T+3, stop-loss, circuits, why tips fail, right shares, operator pumps; in the nav with "Check a tip".

## Phase 3: reach

- [x] Nepali language: every page at `/ne/...` (English stays at bare URLs), toggle in the header, hreflang links, Nepali titles and descriptions for sharing (share-image cards stay English: Satori cannot shape Devanagari). Text in `lib/i18n/messages/`; generated pick sentences in `lib/i18n/dynamic.ts`. Needs a native speaker to proofread before launch.
- [x] Open Graph share images per stock for Facebook (`app/stock/[symbol]/opengraph-image.tsx`: price, signal, buy range, stop, target for the 2M hold) plus a site card.
- [x] SEO: per-stock titles/descriptions (`lib/share.ts`), canonical URLs without `?h=`, `sitemap.xml`, `robots.txt`. Site URL in `lib/site.ts` (`NEXT_PUBLIC_SITE_URL` overrides).
- [ ] Soft launch in 2-3 Facebook groups.

## Phase 3.5: UI for beginners

Goal: a non-investor understands the home page in 10 seconds. Simple must not hide the honest odds.

- [ ] Home page mockup (artifact) approved before code.
- [ ] Home answers three questions in order: is today a good day to buy (one traffic light, plain sentence), which 3-5 stocks are worth a look, and check a tip. Market strip, interbank, odds detail and hold picker move off home; home fixed at 2M.
- [ ] Simple mode by default, Pro toggle in the header brings back the full table, scores and indicators (closes "Simplify the picks table").
- [ ] Rupee language: ask "how much do you want to invest?" once and show gain/loss in their rupees; no breadth, R:R, score, regime or zone words in Simple mode.
- [ ] Stock page report card: 5 yes/no checks (profit, fair price, easy to sell, market OK, our record) plus a one-line verdict; chart and calculator below.
- [ ] Visual polish: one accent colour, one badge per card, bigger mobile text, bottom tab bar (Today, Check a tip, Learn, My list), Devanagari font, lakh number format.
- [ ] Motion: staggered card fade-in, count-up hero number, traffic light glow, zone marker slide, view transitions; off under prefers-reduced-motion; prices never animate.
- [ ] Trust: About page, how we make money, data sources, "last updated" time on every page, first-visit 3-screen welcome.
- [ ] Hallway test with 5 non-investors before Phase 4.

## Phase 4: retention

- [ ] Watchlist and alerts ("tell me when X enters its buy range").
- [ ] Weekly "what happened to last month's tips" post.

## Before public launch

- [ ] Legal: check with a Nepali securities lawyer whether publishing buy signals needs a SEBON investment-advisor licence.
- [ ] Data rights: backfill source has no licence; check ShareSansar/Merolagani terms for a public, ad-supported site.
- [ ] Run the daily scrape on production 4-8 weeks so the live track record has data.
- [ ] Analytics, privacy page, contact page, scraper-failure monitoring.

## Later: ads

- AdSense once traffic exists. Keep ads away from the buy/stop/target boxes. Never accept tip-group, "guaranteed return" or paid-signal ads.
