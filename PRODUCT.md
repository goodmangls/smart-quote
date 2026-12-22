# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: external shippers in Korea (self-service).** Trade and logistics staff at small and mid-size exporters, Korean cross-border e-commerce sellers, and trading companies who send parcels and documents abroad by UPS, DHL, or FedEx Express. They sign up themselves (company, nationality, network), enter origin, destination, and cargo, and need a trustworthy all-in price fast, without waiting half a day for a forwarder to reply. Role: **Member**.

**Operators: BridgeLogis operations team.** Run FSC, exchange rates, margin rules, surcharges, users, and notices from the same app. Role: **Admin**.

**Secondary: partner integrations.** Partners call the Partner Quote API (`X-API-Key`), not the UI.

## Product Purpose

BridgeLogis turns a six-variable express price (zone × weight × FSC × add-ons × exchange rate × margin) into one input and an instant, saveable quote. The shipper can compare carriers, keep a history, download a PDF or share a link, and prepare the trade documents for the same shipment. Success means a shipper goes from sign-up to a first saved quote, then on to a detailed quote or a contract inquiry.

## Positioning

A self-service express quote built on how a Korean express sales agent actually prices: the official carrier zone tables, weekly FSC, auto-detected EAS/RAS and surge fees, the DAP-only rule, and a priority-ordered margin rule engine. One input gives a three-carrier comparison. The frontend and backend run the same calculation, so the price on screen is the price that gets saved. Carrier sites quote one carrier without margin, FX, or local surcharges; spreadsheets break every Monday when FSC changes.

## Operating Context

- Express only: UPS, DHL, FedEx. Air cargo, sea freight, and general air freight tariffs are out of scope (deferred, not planned).
- FSC changes every week (Monday). FSC lives in the database and is edited in the Admin widget; exchange rates come from a live feed with a code fallback.
- Typical flow: landing → sign up / magic link → dashboard → quote calculator → carrier comparison → save (`SQ-YYYY-NNNN`) → PDF or share link (`/q/:token`) → history.
- Trade documents (`/documents`): quotation, offer sheet / sales contract, PO, proforma, commercial invoice, packing list, shipping instruction, arrival notice, POD, freight invoice / debit note, customs power of attorney. Filled as forms with an A4 preview and printed via the browser. CI, PL, and S/I share one record because customs cross-checks them.
- Dashboard widgets: exchange rates, jet fuel, notices, account manager; Admin-only operational widgets.
- An AI chat assistant and an Intercom launcher are present in the app.

## Capabilities and Constraints

- **Margin and cost are never shown to Members.** They are excluded from API responses as well as from the UI. Low-margin badges, financial settings, special packing, currency and language toggles are Admin-only.
- **Public screens are English-only** (`/`, `/login`, `/signup`, `/auth/verify`) without changing the saved language. Exception: newsletter and logistics articles are in Korean at `/resources` and in English at `/resources/en`. Inside the app, four languages: en, ko, ja, cn. Locale keys must stay in parity.
- **No fallback zone.** A destination missing from a carrier's zone table shows "zone unavailable" rather than a guessed price.
- Incoterm for express is DAP only.
- Light and dark themes are both supported and must stay supported. Printed document sheets stay white with black text in either theme.
- Stack: React 19 + TypeScript + Vite + Tailwind (frontend), Rails 8 API on Render (backend), Vercel for the frontend.
- Undecided: pricing model (free quotes plus paid detailed quotes or contracts, or per-company subscription); whether sign-up stays fully open or gains company verification; cn/ja marketing priority.

## Brand Commitments

- Name: **BridgeLogis**, used on its own, with no endorsement line ("by KS Ways" / "by Goodman GLS" are not part of the brand going forward). The site title, social tags and app manifest no longer carry "by KS Ways" (removed 2026-12-21).
- Tagline: "Bridging Your Cargo to the World."
- Brand colors are fixed: Navy #0A1628, Deep Blue #152347, Blue #1D6FD1, Cyan #00B4D8, Gold #E8A838. Implementation tokens live in `DESIGN.md`.
- Voice: professional, precise, fast. Korean in a polite business register; English in restrained imperatives ("Get Started", "Reset"). Lead with numbers. Use carrier and trade terms correctly (FSC, zone, EAS/RAS, DAP). Do not call the operator a "forwarder". Do not call the freight invoice a tax invoice.

## Evidence on Hand

- Real coverage facts: carrier zone tables (UPS Z1–Z10, DHL Z1–Z8, FedEx letter zones), EAS/RAS postal-code ranges for 86 countries, carrier add-on catalogs. Counts change; read them from `src/config/` and `shared/test-fixtures/` rather than repeating them.
- Copy source: `copy.md`, `.agents/product-marketing-context.md` (May 2026 draft; partly outdated, it still says FedEx is unsupported).
- Logos in `public/` are Goodman GLS files; there is no standalone BridgeLogis logo file in the repo.
- **No customer testimonials, case studies, named customers, press, or usage metrics exist.** Do not invent them.

## Product Principles

1. **The saved price equals the shown price.** Any surface that displays an amount must not diverge from what the backend stores.
2. **Role boundaries are product truth.** What a Member cannot see (margin, cost, operational settings) stays invisible on every surface.
3. **Accuracy before speed claims.** An unavailable zone or missing rate is shown honestly; nothing is priced off a guess.
4. **Self-service first.** A shipper should finish a quote without contacting anyone; human contact is the next step after a saved quote, not a prerequisite.
5. **Operations through data, not deploys.** Weekly and policy changes (FSC, margin rules, surcharges, notices) belong in the Admin console.

## Accessibility & Inclusion

- Form inputs keep programmatic labels (htmlFor/id); pages keep a real h1.
- Decorative motion (interactive dot grid) is `aria-hidden`, falls back to a static grid on touch and reduced motion, and never sits under input or data surfaces.
- Both themes must meet contrast; DESIGN.md records verified WCAG pairs.
