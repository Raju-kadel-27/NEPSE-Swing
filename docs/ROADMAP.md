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
- [x] Simplify the picks table: done by the Phase 3.5 Simple/Pro switch (table only in Pro on wide screens).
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

- [x] Home page mockup (design canvas artifact) approved before code.
- [x] Home answers three questions in order: is today a good day to buy (`components/today-light.tsx`, odds as 10 dots), which 3 stocks are worth a look (`topPicks`, `components/simple-pick-card.tsx`), and check a tip. Full list, hold picker, market strip and odds detail moved to `/stocks`; home fixed at 2M.
- [x] Simple mode by default, Pro switch in the header (`components/mode.tsx`, localStorage): Pro gets the table on wide screens, score/R:R on cards and expert stock sections open. Closes "Simplify the picks table".
- [x] Rupee language: "How much do you want to put in?" (`components/amount.tsx`) drives after-fee gain/loss on every card (`rupeeOutcome`); plain reasons (`plainReasons`) with no P/E, ROE or score words.
- [x] Stock page report card (`lib/report-card.ts`): 5 yes/no checks plus a verdict; never "good" unless the price check passes. Why/watch, odds, score and detail tabs fold under "More details" in Simple mode.
- [x] Visual polish: phone bottom tab bar (Today, All stocks, Check a tip, Learn), header nav on desktop only, Nepali grouping (1,00,000), bigger touch targets. "My list" tab added in Phase 4.
- [x] Motion: rising cards with stagger, traffic light glow, price marker slide, route crossfade via React `<ViewTransition>`; all off under prefers-reduced-motion; prices never animate.
- [x] Trust: `/about` (who we are, how we make money, data sources), "Prices from ... close" on every page, footer links, first-visit 3-screen welcome (`components/welcome.tsx`). About copy needs the owner's review.
- [x] `/stocks` hero: headline is just the count at a good price; the Rs 500 default moved to a scope line with "at any price" count and a "why?" link to `/methodology#price-filter`; one "See the N stocks" button jumps to the list.
- [x] Readability: `text-xs` is 13px (theme override in `globals.css`), no 10/11px text, darker muted grey, and notes/disclaimers/hints moved to `text-sm`.
- [ ] Hallway test with 5 non-investors before Phase 4.

## Phase 4: retention

- [x] Watchlist (`lib/watchlist.ts`, `components/watchlist.tsx`, `/watchlist`): star on stock pages, "My list" tab, no sign-up (stays in the browser, up to 30 stocks). Plain status per stock (good price, almost there, wait, falling, careful, not now).
- [x] In-app alerts: a number on the My list tab for watched stocks newly at a good price; "New" tag on the list for that trading day; a stock that leaves and re-enters its buy range alerts again.
- [ ] Phone notifications for the watchlist (web push after the daily scrape; needs subscriptions stored server-side).
- [ ] Weekly "what happened to last month's tips" post.

## Before public launch

- [ ] Legal: check with a Nepali securities lawyer whether publishing buy signals needs a SEBON investment-advisor licence.
- [ ] Data rights: backfill source has no licence; check ShareSansar/Merolagani terms for a public, ad-supported site.
- [ ] Run the daily scrape on production 4-8 weeks so the live track record has data.
- [ ] Analytics, privacy page, contact page, scraper-failure monitoring.

## Later: ads

- AdSense once traffic exists. Keep ads away from the buy/stop/target boxes. Never accept tip-group, "guaranteed return" or paid-signal ads.
