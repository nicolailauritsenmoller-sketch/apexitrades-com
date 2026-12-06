# Velocity Trade Roadmap

## In Progress

- [x] Restore simulation-only global/account/trade outcome controls with isolated virtual balances and private audits. Repaired the invalid scalp-expiry SQL expression; verified scenario priority, duplicate protection and wallet isolation in database tests, plus live virtual open/close, staff Force win, persisted customer readback, automatic scalp expiry and mobile fit. Funded execution is unchanged.

- [ ] Correct leverage, decimal position sizing, fill-based P&L and atomic settlement; synchronize history/receipts/exports, flag legacy reconciliation without rewriting records, and verify financial tests.
- [ ] Finish reference-style Careers hiring homepage, featured openings and searchable roles with detail/application links.
- [ ] Add administrator-only Careers opening creation, editing, publication and closure with persistent storage and audit history; verify public visibility and admin access.

- [x] Add Careers beneath Important Information in the footer and a reference-style public Careers page with Earth visual, culture, joining paths, teal mission banner and draft candidate disclosures. Footer order, role dialogs, all five section pages and mobile light/dark layouts verified without runtime errors.
- [ ] Publish verified Careers vacancies and finalize recruitment/privacy copy - user will provide openings for this page; awaiting role details and approved policy wording. No candidate applications are collected.

- [x] Add footer Blog link, reference-style public index and seven readable article pages; user confirmed reference treatment, with editorial-preview labels and noindex until approved copy is provided. Footer navigation, all article deep links, missing-article state and mobile layouts verified without runtime errors.

- [x] Add approved Lv.2 Delete Live Photo with irreversible-action confirmation and mandatory audit reason; administrator-only exact-path storage removal and service-only finalization preserve approvals and review history while clearing capture evidence and atomically auditing. Twenty-six regression tests pass and preview builds cleanly. The available signed-in account redirects out of the console, so live officer deletion remains unverified; no customer photos were deleted during testing.

- [x] Repair resolved VIP chat reconnection and legacy specialist acceptance; explicit reconnect reopens the owner's thread and resurfaces it for staff, while legacy assignees can use atomic Accept & join without unassigning. Fourteen regression tests pass, including message readback and acceptance/ownership privacy gates. Signed-in customer department dialog verified; live staff recovery could not be exercised because the available session redirects out of the console.

- [x] Send the exact institutional welcome notification at account creation, unread on first login. Applied trigger definition confirmed; 12 database/filter tests pass, preserving provisioning, recipient isolation and read state across logins. Existing signed-in bell opens and reads historical notifications; fresh-account first-login browser verification was not performed. No existing accounts backfilled.

- [x] Match VIP Portal to the supplied slate reference with compact proportional typography, account metrics, outlined progression and service rows; preserve ETH, crown, configured limits and live actions. Signed-in desktop/mobile appearance, no overflow, Deposit and credit dialog verified; five regression tests pass and build is healthy.

- [x] Enable Fee Rate ETH toggle with instant 25% displayed maker/taker reductions across all tiers and markets; preserve execution fees and clearly disclose preview-only ETH payment. Eight tests pass; signed-in five-tier recalculation, OFF restoration, futures/scalp state and desktop/mobile fit verified without runtime errors.

- [x] Match VIP reference typography, borderless benefit cards, line icons and Rising Star layout; preserve live status, account widgets and shared navigation. Signed-in desktop/mobile verified: six cards, borderless obsidian surfaces, 24px medium-weight mobile heading, no horizontal overflow, working Portal navigation and no runtime errors.

- [x] Add one-click institutional approval and rejection operator notes to the Deposit clearing review modal, with the note field remaining editable before submission. Signed-in Approve Deposit modal verified: both presets present, exact note text filled, operator edit appended, Cancel closes without recording.

- [x] Add VIP Control Center at /admin?tab=vipecosystem with tier/AUM/collateral/ETH management, optional server-verified automatic promotion, persisted gift catalog/daily rotation/override/stock, department routing and accepted-staff badge identity, atomic credit simulation review/drawdown tracking and portal ETH/withdrawal display settings. Forty-five tests pass; signed-in gift override/customer readback/restoration, tier rename/customer readback/restoration, structured credit submission/staff approval/customer approved drawdown/readback and mobile fit verified without errors. Automatic promotion remains off until enabled; gifts remain previews and loans remain non-executing simulations.

- [x] Build Institutional Loan collateral/LTV/rate simulation with real wallet/market references, 70% LTV ceiling, adjustable illustrative APR, risk buffer and frozen drawdown preview. Persist non-executing Treasury Operations support tickets; seven tests pass. Signed-in request VT-297201, drawdown, desktop/mobile fit and staff workspace scenario readback verified without runtime errors. Real lending and financial movements remain disabled.

- [x] Update VIP Portal withdrawal display to 5,000,000.00 USDT and replace VIP-related BNB references with real ETH holdings. Two metric tests pass; signed-in desktop/mobile portal, fee discount and article verified without overflow or runtime errors. Enforced account limits remain unchanged; unavailable ETH qualification/discount controls remain disabled.

- [x] Replace Priority Support agent browsing with department selection and private pending queue; actual assigned staff identity is gated on atomic acceptance/join and active status uses a 60-second heartbeat. Signed-in Treasury pending state, staff Accept & join, customer identity/status readback, message sending and mobile layout verified. Direct specialist-table reads restricted to staff; privacy and handler tests added.

- [x] Add daily preview-only VIP gift collections with UTC 24-hour rotation/countdown and four merchandise visuals. Four boundary/cycle/countdown tests pass; signed-in midnight rollover, all collection images, countdown reset, dismissal and desktop/mobile fit verified. Claims intentionally unavailable.

- [x] Link My VIP to a Velocity Trade feature article with branded graphics, all reference sections, working reading actions and a live cryptocurrency ticker. Signed-in navigation, banner loading, contents menu, like control and changing BTC/ETH/BNB/SOL prices verified on desktop/mobile without runtime errors; two real-quote safeguards tests pass.

- [x] Link VIP Portal to a dedicated account dashboard with real account standing, limits, swipeable collateral progression and honest institutional-service availability. Signed-in card navigation, account readback, tier controls, Deposit dialog, service disclosures and mobile fit verified without runtime errors; six collateral tests pass. BNB qualification, average-asset history and institutional services remain unconfigured.

- [x] Link Lower Fee to a dedicated Fee Rate schedule with configured percentage rates, reference-style tabs and honest unavailable program states. Signed-in navigation, spot/stocks/futures filtering, program states, disabled BNB discount and mobile refresh verified; six collateral/fee tests pass.

- [x] Match the VIP destination to the six-card exclusive-benefits dashboard with live USDT Rising Star progress and existing funding/support actions. Signed-in desktop/mobile, fee matrix, funding and gift disclosure verified; six collateral tests pass. Gifts remain unprovisioned.

- [x] Redesign VIP Membership as Institutional Tier Allocation with 10k/20k/50k/100k collateral requirements, configured basis-point fees, reviewed allocation requests and user-scoped realtime status. Twelve rule/handler/PostgreSQL tests pass; signed-in tier selection, live balance, funding dialog and desktop/mobile layout verified. No live customer allocation submitted during verification. FIX, priority routing and tier-specific encumbrance limits remain explicitly unprovisioned.

- [x] Apply the approved Precision V artwork across public, customer, staff and support surfaces, with theme-aware original wordmarks and matching browser/install icons. Light/dark auth artwork, signed-in trader/staff headers, mobile layouts and all four icon URLs verified without runtime errors.

- [x] Normalize platform typography to the supplied exchange reference: shared 14px body scale, compact headings, 32px account totals and 12px mobile navigation. Signed-in Home, Portfolio, Markets, Assets, Profile, Terminal and Operations Console checked at desktop/mobile sizes with no page overflow or runtime errors.

- [x] Allow rejected lead-trader applications to be revised and resubmitted: inputs unlock and keep the trader's previous details, the disclosure switch stays editable, submit becomes "Resubmit leader application", the console queue sorts by latest submission, and the alert watcher re-fires on resubmission. Database policy blocks self-approval and edits to approved applications; 4 PostgreSQL tests pass and the signed-in rejected-state dialog was inspected live.

- [x] Refine Futures Copy Trading enrollment, directory, allocation and shared leaderboard cards with micro-borders, emerald consent/leverage controls and gold primary actions; signed-in desktop/mobile consent and leverage checks pass without overflow or errors, 10 tests pass. Current directory has no approved traders, so populated live-card inspection is unavailable.

- [x] Add a protected operations health center with durable rate-limited provider samples while the console is open, ledger reconciliation counts, notification dispatch/read visibility, risk exposure and compliance/support queue ages; signed-in persisted checks verified.
- [x] Enforce receiving-address asset/network format validation on writes and customer reads; settle confirmations atomically, prevent repeated chain transfer credits and make withdrawal holds and corrections atomic.
- [x] Add immutable trigger-captured configuration history and guarded restoration; preserve role boundaries with fail-closed caller-role checks.
- [x] Add distinct-operator approval and recent app 2FA checks for high-value stablecoin withdrawals/corrections when existing large-withdrawal review controls are enabled; preserve the operator's current disabled setting. Add operator re-verification control.
- [ ] Verify a production recovery drill - blocked on operator-controlled backup inventory and a separate restore destination; daily snapshots exclude storage files.
- [ ] Connect external push/email dispatch receipts and verified blockchain deposit receipt reconciliation - blocked on selected delivery/custody providers and credentials; existing skips are reported honestly. Hash-depth checks alone no longer authorize automatic credits: deposits remain pending until an authorized finance reviewer approves.

- [x] Make movement alerts open pair-specific live chart dialogs styled like the reference: filled price line, neutral moving-average overlay, compact 15m/1h/4h/1d selectors and volume histogram. Signed-in SOL alert, all four timeframe selections, changing live price and mobile no-overflow verified; no page errors. Closing keeps the original URL.

- [x] Restore live New and Alpha feeds by separating public moderation access from signed-in administrator checks and enforcing safe-column reads; both signed-in tabs show current provider rows and change automatically after 30 seconds. Nineteen regression tests pass; provider outages remain honestly reported rather than fabricated.

- [x] Add scalping maximum stake, eligible pair selection, additive protocol commission and UTC expiry-day aggregate payout budget; database tier lock and atomic debit protect entry, accepted terms remain unchanged. Signed-in create/reload/edit/pair presets/remove verified; 37 unit/PostgreSQL tests pass. Test tiers removed; no customer funds used.

- [x] Fix reason-free scalping confirmations at the database trigger; 22 tests pass and signed-in creation, persisted reload, editing, activation, deactivation and removal work without manual audit text. Temporary test tiers removed.

- [x] Keep scalping tier changes silent for customers and reasons exclusively in admin audit logs. Validated empty-reason storage constraint, 18 tests pass; signed-in edit/deactivate/reactivate/remove updates trading without alerts or reason leaks, notification count unchanged. Temporary tier removed.

- [x] Add audited Scalping Management CRUD, live tier synchronization, server-side minimum/return validation and preserve existing open-contract terms. Fifteen tests pass; signed-in create/edit/reload/deactivate/reactivate/remove and live trader minimum/ROI updates verified, mobile has no page overflow. Temporary tiers removed; no financial trades executed during testing.

- [x] Generate durable admin-only high-priority alerts on new Lv.2 pending transitions; console realtime pop-ups open the exact Lv.2 review and reconcile reconnect gaps. Publication, trigger and admin-only policy verified; thirteen tests pass and signed-in live SYSTEM TEST alert-to-review flow passes without errors. Temporary alerts removed; no customer's verification status changed to test the trigger.

- [x] Add the user-approved free Lv.2 head-turn movement check with automatic selfie capture and final officer review; no paid provider or certified anti-spoofing/depth claim. Eleven tests pass; browser model/camera startup, missing-face blocking and cancel verified. Actual human movement and signed-in Lv.2 submission remain unverified because the available account lacks approved Lv.1.

- [x] Simplify Lv.2 submission, review and database validation to live biometric selfie only; retain camera metadata and staff approval. Schema checked and 13 focused tests pass; signed-in page omits PoA. Live submission remains unverified because the available account has not passed Lv.1.

- [x] Update Lv.2 with optional recent Proof of Address, required live selfie, private paired admin previews and submission/approval guards. Twelve tests pass; signed-in image upload preview, fake-device camera capture and mobile layout verified. Admin paired inspection renders; legacy evidence files did not render, and no live customer submission or approval was performed. Automated biometric matching is not claimed.

- [x] Make Unverify user silently reset both KYC tiers to UNSUBMITTED, clear submission/review references, reopen fresh Basic submission and preserve internal audit reasons. Four handler regression tests pass; enum and trigger compatibility checked, signed-in compliance desk renders without errors. No live customer's verification was revoked for testing.

- [x] Audit catalog logo/CAD coverage and independent discovery branding; official futures marks and dollar-only CAD tests pass, live Alpha and USDC card verified without page errors.
- [ ] Activate USDC receiving networks - blocked on operator-provided Ethereum ERC-20, Solana and Base receiving addresses; admin network selection and validation are ready, no addresses fabricated.
- [x] Add persistent listings/Alpha/news moderation, institutional news publishing and real desk-performance snapshots with audited admin controls; signed-in draft save/reload/update and mobile checked, test drafts withdrawn. Preserve the existing deposit ledger and five-minute client rotation; snapshots update on real trade changes rather than idle polling. Nineteen focused tests pass.

- [x] Match News to the supplied publisher feed with article images above bordered headline/excerpt panels, compact live asset tags and action rows; one-minute refresh rejects future, undated and older-than-48-hour articles. Three freshness tests pass; signed-in desktop/mobile cards and filters verified without errors or overflow.
- [x] Replace New and Alpha provider-branded subheaders with the requested independent platform labels.

- [x] Populate Alpha from official live token feed with Trending/Early-stage/Liquidity/Momentum filters, real metrics, 376 published official logos and token-ID charts; 30-second refresh, catalog identity safeguards, signed-in desktop/mobile charts and filters verified without overflow or page errors.
- [x] Add CAD with Canadian flag to Display Currency and separate live display FX adapter; signed-in Home/Portfolio balances and P&L conversion, selection persistence after reload and mobile picker verified. Twenty-four tests pass; build OK. Saved preference follows existing functional-consent rules.

- [x] Audit project-wide asset icons; publish 87 missing crypto marks and 83 company/fund marks, add logos to leaderboard/admin/alerts, remove asset/network letter fallbacks, and share listing fallback. Twelve tests pass; signed-in Home, Markets, Portfolio, AAPL terminal, Wallet, Add Funds and 12 leaderboard cards verified, mobile has no overflow; 104 simulated image failures render non-text glyphs without page errors.

- [x] Refresh Leaderboard rankings, summaries, charts and engagement every five minutes; rotate stable-key cards retaining source ranks and focused controls, preserve filters/follows and stale data on refresh failure. Five tests pass; signed-in accelerated-clock check confirms ETH rotation and filter retention without page errors. Sample metrics remain illustrative, not market-driven returns.

- [x] Keep all New asset actions internal; signed-in New Trade opens an internal preview without external links or new tabs, catalog-only execution preserved. Live chart provider currently rate-limited, with an explicit unavailable state.
- [x] Populate Leaderboard summary metrics from live rankings or clearly labeled sample data matching displayed cards; verified All and ETH totals on desktop/mobile, nine tests pass, no page errors or horizontal overflow.

- [x] Add News beside Leaderboard with cached real financial articles, publisher-domain badges, article images/live market context, asset links, category filters and personal likes/sharing; signed-in desktop/mobile cards and filters verified without errors or overflow. Publisher social totals are unavailable and shown as unreported, not invented.

- [x] Replace all New listing letter badges with official token logos; all four CDN-hosted icons load in signed-in desktop/mobile checks, future listings use verified exchange logo metadata; no page errors or overflow.

- [x] Populate New from official recent spot-token announcements and the official spot product feed; live price/change/USDT volume, verified market caps where reported, announcement details and external chart/trade actions; 15 tests pass and signed-in desktop/mobile rows verified without page errors or overflow.

- [x] Restore full live Losers coverage without invalid catalog symbols blocking valid quotes; 13 tests pass, signed-in desktop/mobile show current negative assets worst-first and refresh automatically without page errors.

- [ ] Finish Account Info security audit with live 2FA status, actual sign-in time in UTC and protected IP metadata; verify signed-in modal.

- [ ] Update support greeting and add thirteen-language header selector with localized prompts and controls; verify signed-in switching and persistence.

- [x] Expand Assets inventory with BTC, ETH, SOL, XRP and BNB, opt-in illustrative balances separate from spendable funds, shared asset selection across deposit/withdraw/swap and dynamic zero-balance filtering; three tests and signed-in desktop/mobile selection/filtering passed, with no overflow or page errors. Unconfigured deposits show unavailable rather than another asset's address.

- [x] Add Notifications category filter chips (All, Trades, Financial, Security, System) with per-category unread counts, gear and Mark all read aligned above the chip bar, and coloured status tags; signed-in desktop/mobile, light/dark verified (All 5 = Trades 1 + Financial 4; Security/System empty states); seven filter tests pass.

- [x] Audit and finish homepage interactions: mobile favorites now save and remove, balance currency selector opens and persists after refresh, market tabs hide scrollbars; signed-in desktop/mobile search, deposits and Following verified without page errors or overflow; ten tests pass.

- [x] Build Copy Trading leader browsing, verified historical performance, consent-based applications, leverage selection and non-binding allocation requests; signed-in modal verified, currently no approved leaders.
- [ ] Enable real-money copy execution and fund allocation - blocked on an approved execution model/service; protection additionally requires funded offer terms.
- [x] Expand the homepage carousel to four slides: Copy Trading, VIP fees, Global Trading Tournament, Institutional Liquidity Program; swipe, scroll-snap, dynamic pagination and per-slide dialogs verified; tournament and liquidity marked as proposed until terms are approved.

- [x] Resolve stale dynamic route imports with bounded refresh recovery and prevent service-worker HTML/module caching; exact reported error recovery, repeat-reload guard and signed-in Home/Markets navigation verified; nine tests pass.

- [x] Refine homepage orange search flame, balance typography and compact quick-card/market spacing; signed-in mobile/desktop order, search, deposit action and light/dark rendering verified; seven market tests pass.

- [x] Replace the homepage Apple Pay row with external crypto transfer details; verified signed-in desktop/mobile USDT and ETH address/QR flow, configured network selector and BTC unavailable state (no configured BTC receiving address).
- [x] Switch the homepage quick chart card from BNB to BTC with live price, 24h change and sparkline; verified signed-in on phone and desktop.
- [x] Remove the Exchange/Wallet toggle pill from the homepage so the balance and PNL block sits directly under the header; verified signed-in on phone and desktop.
- [x] Match homepage font sizes and compact section proportions to the two supplied screenshots; verify signed-in mobile and desktop.

- [x] Finalize homepage promo carousel, USD quick card, volume-based flames and Stocks discovery tab; signed-in mobile Claim availability, pagination, Stocks rows and deposit dialog verified; seven market tests pass.
- [ ] Activate copy-trading claims - blocked on an actual copy-trading service and funded offer terms; Apple Pay is no longer part of the homepage deposit card.

- [x] Complete the exchange-reference homepage: avatar-left mobile header, search above USD balance, compact market panel, discovery tabs and the shared Home/Portfolio/Trade/Markets/Assets bottom navigation; signed-in desktop and mobile checked with no page errors or horizontal overflow.

- [x] Keep the router and React in one pre-bundled module pass so an open tab can't load two React copies and blank the screen; all trader screens verified error-free in a fresh signed-in browser.
- [x] Rotate Analytics commentary every two minutes and prioritize sourced BTC, ETH, XRP, SOL and BNB forecasts; verified real signed-in articles change order, with admin intelligence pinned.

- [x] Redesign the header communications drawer with Notifications, Chat and live Analytics; verified real account alerts, specific-thread launch, live quotes and dark/light/mobile layouts.

- [x] Keep the Operations Console at /admin on the primary domain with staff-only access; a separate admin hostname is no longer required by the current architecture.

- [x] Standardize shared action hierarchy and Users/KYC/financial queue toolbars with selected-row controls; transaction ledger remains export-only.
- [x] Add audited confirmations for balance overrides, freezes, liquidations, financial reviews, treasury transfers and trade corrections; improve KYC/VIP/settings submit feedback.

- [x] Create the 60-second public Platform Tour with five chapters, quality switching, autoplay and registration CTA; verify playback.
- [x] Fix Operations Console browser titles across admin pages and confirm the official shield favicon.

- [x] Refactor user profile terminology around data-backed account health, trading tier, margin, and KYC status.
- [x] Redesign the Assets deposit panel with local QR, network guidance, clearing submission, and live status history.
- [x] Streamline the Trade Closed Summary and add dedicated order-detail exports.

## Completed

- [x] Recheck remaining homepage work: signed-in copy directory and saved request readback, all campaign dialogs, configured crypto deposit instructions and desktop/mobile layout verified without page errors or overflow; twelve market, campaign-validation and chunk-recovery tests pass. Outstanding financial execution and program approvals remain blocked, not represented as active benefits.

- [x] Make live-agent escalation private, idempotent, realtime, and explicitly accepted by support staff.

- [x] Measure order execution latency and fill rate, fold them into Account Health, and populate monthly volume and tier progress from real trade records.

- [x] Repair role-check permissions across community and monitoring policies, and restore signed loss values on the home screen.
- [x] Replace platform branding, headers, footer, auth mark, favicon, and app icons with the official institutional shield logo.

- [x] Add the public Community Hub and secure Community Desk with live channels, bulletins, and VIP access review.
- [x] Redesign Notification Settings with an institutional channel matrix, mandatory security alerts, global controls, browser testing, and quiet hours.
- [x] Redesign Personal Information with institutional identity summary, account limits, structured details, and unified settings navigation.
- [x] Redesign Security Settings with live protection scoring, modal controls, anti-phishing, withdrawal whitelisting, and paginated device sessions.
- [x] Redesign the Help Center with institutional search, category filters, topic cards, direct support actions, VIP access, and policy links.
- [x] Redesign Contact Support as an institutional support desk with search, status, categorized help, tickets, live chat, and VIP concierge.
- [x] Refine dashboard funding and trade actions, ticker and stablecoin formatting, safe news links, and active navigation styling.
- [x] Make Dark the pre-rendered default theme while preserving saved Light, Dark, and System preferences without a hydration flash.
- [x] Remove user-facing “Admin” terminology, restrict Control Center links to true administrators, and institutionalize system messaging.
- [x] Consolidate Portfolio and Assets balance privacy into one persisted top-level eye control per page and mask all balance, valuation, and P&L displays.
- [x] Stabilize all trading chart view modes and centralize Light, Dark, and System selection in Profile Preferences with Dark as the default.
- [x] Implement institutional-grade TradingView Lightweight Charts on the Trade page with candlestick/OHLC/area/line/heikin-ashi styles, timeframe pills, real-time datafeed, indicators (SMA/EMA/RSI/MACD/Bollinger/VWAP/Stochastic/ATR/Volume), drawing tools, ticker header, and theme integration.
- [x] Replace Preferences language grid with a compact dropdown select that shows the active language and opens a flyout list for instant platform-wide sync.
- [x] Make the Assets "Account balances" header an accordion toggle with a rotating chevron, expanded by default, folding the asset table smoothly.
- [x] Remove the yellow circular play-button overlay from the landing page video preview while keeping click-to-play.
