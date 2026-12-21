# Smart Quote System - Admin User Guide

> **KS Ways** Internal Logistics Quoting System
>
> Version 3.8.11 | Last Updated: 2026-12-21

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Dashboard (Shared with Member)](#2-dashboard)
3. [Admin Quote Calculator](#3-admin-quote-calculator)
4. [Margin Management](#4-margin-management)
5. [FSC Rate Management](#5-fsc-rate-management)
6. [Surcharge Management](#6-surcharge-management)
7. [Customer Management](#7-customer-management)
8. [User Management](#8-user-management)
9. [Rate Table Viewer](#9-rate-table-viewer)
10. [Audit Log](#10-audit-log)
11. [Quote History & Operations](#11-quote-history--operations)
12. [Slack Notifications](#12-slack-notifications)
13. [Account & Settings](#13-account--settings)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Getting Started

Sign-in screens, the dashboard welcome banner, calculator/history toolbar and guide heading
share a subtle mouse-responsive dot background. The dots adapt to the surface and theme,
stay still on touch devices or with **Reduce Motion** enabled, and are hidden when printing.

### Admin Login

1. Navigate to `/login`
2. Sign in with your admin credentials
3. You will see the **Admin** link in the header navigation

If your session expired on an admin page (e.g. `/admin`), signing in returns you to that page.

To log out, click your **name** in the top-right of the header and choose **Logout** — the login screen then confirms you have been signed out.

### Admin vs Member Access

| Feature | Admin | Member |
|---------|:-----:|:------:|
| Dashboard widgets | O | O |
| Quote calculator | O | O |
| Margin breakdown visible | O | X |
| Margin slider control | O | X |
| Quote history | O | O |
| PDF export | O | O |
| **Admin widgets panel** | **O** | **X** |
| Margin rules CRUD | O | X |
| FSC rate management | O | X |
| Surcharge management | O | X |
| Customer management | O | X |
| User management | O | X |
| Rate table viewer | O | X |
| Audit log viewer | O | X |
| Slack notification on save | X | O (auto) |

---

> **Documents** (`/documents` — quotation, sales contract, PO, proforma, commercial invoice, packing list, shipping instruction, arrival notice, POD, freight invoice, customs POA) work the same for admins and members. See the Member Guide, section 6.

## 2. Dashboard

Same as Member dashboard. See [Member User Guide](USER_GUIDE_MEMBER.md#2-dashboard) for widget details.

---

## 3. Admin Quote Calculator

Access via `/admin` (header **Admin** link).

### Key Differences from Member View

1. **Margin Breakdown Visible**: Full cost breakdown including margin percentage, cost amount, and profit
2. **Margin Slider**: Manually adjust target margin percentage at any time (0–80%; a higher entry is set to 80%, the same cap the quote engine uses)
3. **Admin Widgets Panel**: Additional management widgets below the calculator (see sections 4-10)
4. **No Slack Notification**: Admin saves do not trigger Slack alerts

### Calculation Pipeline (Full Visibility)

```
Item Costs → Carrier Costs → FSC → Margin → Final Quote
```

| Stage | Details |
|-------|---------|
| Item Costs | Packing dimensions, volumetric weight, material/labor |
| Carrier Costs | Zone lookup → rate table → billable weight pricing. China Southern (CN-S) uses UPS Z10 |
| FSC | Fuel surcharge % applied to carrier cost |
| Carrier Add-Ons | Auto-detected surcharges (Surge Fee, EAS/RAS, AHS) + manual add-ons |
| Margin | **Markup 방식**: `revenue = cost × (1 + margin%)`, rounded up to nearest KRW 100. 매출 대비 실효 마진율은 명목값보다 낮음 (예: 24% Markup → 19.35%) |
| Warnings | Low margin (<10%), surcharges, collect terms |

### Special Packing Info Panel

When selecting **WOODEN_BOX**, **SKID**, or **VACUUM** packing type, a detailed info panel displays:

| Detail | Description |
|--------|-------------|
| Material Cost | Surface area × ₩15,000/m² |
| Labor Cost | ₩50,000/box standard, ₩75,000 for vacuum (×1.5) |
| Fumigation Fee | ₩30,000 fixed per shipment |
| Dimension Impact | +10 (W) / +10 (L) / +15 (H) cm |
| Weight Impact | Actual weight × 1.1 + 10 kg |
| Estimated Total | Live preview based on current cargo inputs |

> If the cargo triggers AHS (Additional Handling Surcharge), a warning is shown in the panel.

### UPS Surge Fee Auto-Detection

UPS Surge Fee is automatically applied by destination region (official UPS table, 2026-05-24):

| Region | Rate |
|--------|------|
| U.A.E. & Israel (AE, IL) | KRW 4,722/kg + FSC |
| Middle East (14 countries) | KRW 4,220/kg + FSC |
| Europe | KRW 720/kg + FSC |
| U.S. & Americas | KRW 720/kg + FSC |
| Asia Pacific | KRW 143/kg + FSC |
| Rest of World | KRW 720/kg + FSC |

Domestic (KR) shipments are exempt. The surge fee appears as a carrier add-on (code: **SGF**) on both the screen and the saved quote — since 2026-08-17 all UPS/DHL add-ons are mirrored on the backend, so saved totals match the displayed quote exactly.

### EAS/RAS Postal Code Auto-Detection

When a destination ZIP code is entered, the system checks against **86 countries and 39,876 postal code ranges**:

- Detects **Extended Area (EAS)**, **Remote Area (RAS)**, or **Delivery Area (DAS)** surcharges
- Shows an orange banner with a one-click **Apply** button
- Maps to **RMT** (Remote) or **EXT** (Extended) add-on codes

### DHL Add-On Services (Expanded)

Six new selectable DHL add-ons are available:

| Code | Name | Amount |
|------|------|--------|
| EMG | Emergency Situation Surcharge | Variable |
| TSD | Trade Sanctions Delivery | ₩50,000 |
| NSC | Non-Stackable Cargo | ₩440,000 |
| MWB | Manual Waybill Entry | ₩15,000 |
| LBI | Lithium Ion Battery | ₩10,000 |
| LBM | Lithium Metal Battery | ₩10,000 |

### Add-On Panel Totals and DB Detect Rules

The "+N KRW" figure in each add-on panel is the add-on total the quote uses (calculated by the same code since 2026-12-21).

- When a DB add-on rate row has **detect rules** (for example a UPS AHS weight threshold or a DHL OSP size limit), those rules decide auto-detection. The row's *auto-detect* flag does not switch them off.
- Before 2026-12-21 the panel ignored such rules when the flag was off, so it could show a lower figure than the quote. Saved quotes were already priced by the rules and are not recalculated.

### Incoterm Policy

> **Note**: UPS/DHL/FedEx express shipments use **DAP only** — no exceptions.

---

## 4. Margin Management

### Target Margin Rules Widget

Located in the admin widgets panel. Manages DB-driven margin rules that auto-resolve for each quote.

### Priority Tiers

| Priority | Type | Description |
|----------|------|-------------|
| **P100** | Per-User Flat | Fixed margin % for a specific user (by email) |
| **P90** | Per-User Weight-Based | Weight-range margin for a specific user |
| **P50** | Nationality | Margin by user nationality (e.g., KR, JP, US) |
| **P0** | Default | Fallback margin when no other rule matches |

Resolution uses **first-match-wins** algorithm with 5-minute cache.

### Partner API Rules

Quotes created through the partner quote API (`POST /api/v1/quote_api/quotes`) resolve
their margin the same way, matched against the **identity stored on the partner's API
key** rather than a user email. These rules look like any other rule in this widget:

| Rule | Priority | Match Email | Margin |
|------|----------|-------------|--------|
| Partner API — BridgeLogis | P90 | `bridgelogis@partner.quote-api` | 24% |

**To change a partner's rate**, edit that rule here — no deploy needed. To give one
partner weight-banded rates, add rules at **P100** matching the same identity; P100
wins over the P90 default. Deactivating all matching rules falls back to **24%**.

> Partners cannot set their own margin. The API ignores any `margin_percent` a caller
> sends — margin is always resolved from these rules, because it is what keeps our
> cost basis out of the partner-facing response.

**Pickup fee on partner quotes.** Pickup is a Seoul-origin service. A partner quote
includes a pickup fee only when `terms.pickup_required` is true **and** `origin.city` is
Seoul (`Seoul`, `서울` or `서울특별시`). Other origins, or a missing city, get no pickup fee.

The fee comes from the same Seoul zone table as the calculator's pickup selector, not
from the partner. The system looks for a district in `origin.address` or
`origin.location_note` — written with "gu", such as `마포구` or `Mapo-gu` — and charges
that district's zone. If no district can be found, it charges the **cheapest zone**.
A `terms.pickup_cost` sent by the partner is ignored.

Most partners are overseas, so every partner quote response carries a `pickup` section
in English. It states whether a pickup is included and its USD amount. When the
district could not be read, when a Seoul shipment asks for no pickup, or when another
city asks for one, it asks the partner to send the full address (with the district)
or to contact us for help. The contact shown is `info@ksways.co`, the same address the
chatbot gives; a developer can change it with the `PARTNER_SUPPORT_EMAIL` setting on the
backend.

Before 2026-12-21 partner quotes never included the pickup fee; quotes saved before then
are not recalculated. To change a zone fee, a developer updates the table in code (it is
not an admin setting).

### CRUD Operations

- **Add Rule**: Click **+ Add Rule**, fill in name, type, priority, match criteria, and margin %
- **Edit Rule**: Click the edit icon on any rule row
- **Delete Rule**: Click delete icon → soft delete with confirmation dialog
- **Refresh**: Manual refresh button to clear cache and reload rules

### Manual Override

Even with auto-resolved margins, you can always adjust the margin slider manually for any individual quote.

---

## 5. FSC Rate Management

### FSC Rate Widget

Displays current fuel surcharge percentages tracked for UPS, DHL, and FedEx.

| Field | Description |
|-------|-------------|
| UPS International FSC | Current UPS fuel surcharge % |
| DHL International FSC | Current DHL fuel surcharge % |
| FedEx International FSC | Current FedEx fuel surcharge % (default 39.75% from 2026-07-20) |
| External Links | Direct links to UPS/DHL/FedEx official surcharge pages for verification |

### Update FSC

1. Click the **Update** button
2. Enter the new FSC percentage
3. The rate is applied globally to all new calculations

> FSC rates are auto-fetched when the quote calculator loads. Manual updates override the auto-fetched values.

---

## 6. Surcharge Management

### Surcharge Management Widget

Full CRUD for carrier-specific surcharges.

### Fields

| Field | Description |
|-------|-------------|
| Code | Unique surcharge code (e.g., `UPS_AHS`) |
| Name / Name (KO) | English and Korean surcharge names |
| Carrier | UPS, DHL, FedEx, or All Carriers. FedEx-only rules can be saved since 2026-12-21; before that FedEx could only be reached through All Carriers |
| Type | Fixed (KRW per shipment) or Rate (% of the base freight) |
| Amount | Surcharge amount in KRW or % |
| Zone | Optional. One zone or a comma-separated list, e.g. `Z5` or `Z1,Z2` (10 characters at most). Empty = every zone. Needs a carrier, because zone numbers differ by carrier; each entry must be one of that carrier's zones. Saved as zone keys (`Z1/Asia` becomes `Z1`). FedEx uses letter zones, e.g. `P` (Japan) or `P,F` (`P/Japan` becomes `P`) |
| Country Codes | Optional. Comma-separated, e.g. `IL, UA`. Empty = every country |
| Active | Unticking it stops the surcharge and removes it from the list, as Delete does. Add the same code again to bring it back; it starts from blank fields, so fill in every value again |
| Effective From / To | The surcharge applies from the first date to the last, both included. Empty end date = no end |

### Sub-Components

- **Surcharge Table**: View all surcharges with edit/delete actions
- **Surcharge Form**: Add or edit surcharge details
- **Carrier Links**: Quick links to official UPS/DHL/FedEx surcharge reference pages
- **Notice**: Warning about manual surcharge update requirements

---

## 7. Customer Management

### Features

| Feature | Description |
|---------|-------------|
| Customer List | View all registered customers with company, contact, email |
| Add Customer | Create new customer record |
| Edit Customer | Update customer details inline |
| Delete Customer | Remove customer with confirmation |
| Quote Count | Badge showing number of quotes per customer |
| Link to Quotes | Click to filter quote history by customer |

### Customer Fields

Company Name, Contact Name, Email, Phone, Country, Address, Notes

---

## 8. User Management

### Features

| Feature | Description |
|---------|-------------|
| User List | All registered users with role, company, nationality |
| Edit User | Change role, company, nationality, networks |
| Role Assignment | `admin` or `member` |
| Network Assignment | Assign carrier network access |

### Role Badges

- **Admin**: Red badge
- **Member**: Blue badge

---

## 9. Rate Table Viewer

Read-only viewer for carrier rate tables.

| Table | Description |
|-------|-------------|
| UPS Tariff | Z1-Z10 zone rates, weight tiers 0.5-70kg |
| DHL Tariff | Z1-Z8 zone rates, weight tiers 0.5-70kg |
| FedEx Tariff | Letter zones A–Y; Envelope / Pak / IP exact + per-kg ranges |

Two table modes per carrier:

- **Exact** — fixed price per 0.5kg weight step, up to the Parcel table ceiling (UPS/FedEx 20kg, DHL 30kg). The last row links straight into the per-kg view.
- **Over Nkg (per-kg)** — unit rates (₩/kg) for shipments heavier than the Parcel ceiling. Freight = rate × chargeable weight rounded up to the next 1kg; the banner above the table shows a worked example, and the last bracket is open-ended (e.g. `299.1kg+`).

Use this to verify rate accuracy and compare carrier pricing.

> **No fallback zone (2026-08-19)**: a destination country absent from a carrier's official zone table is never priced off a guessed zone. The calculator shows a "no zone" notice (and the comparison card marks that carrier "No zone — quote unavailable"); the API rejects such saves with `422 ZONE_NOT_FOUND`. If a zone exists but its rate row is missing, the API answers `422 RATE_NOT_FOUND` instead of saving a zero freight charge. Currently unmapped selectable countries — UPS: PG, FJ, XK, YE, TJ, SD, SS, LY · DHL: XK, CW, SX · FedEx: MM, VA, SM, XK, TM, TJ, SL, CF, KM, GW, SD, SS. To add coverage, update the carrier zone map from the official zone sheet.
>
> **DHL × China (Southern)**: DHL's zone sheet does not split China, so CN-S is rated identically to CN (Z1). The applied zone displays as `Z1/Asia (S.China=CN)` so users can see the equivalence. (UPS and FedEx keep their separate southern-China zones: Z10 and K.)

---

## 10. Audit Log

### Audit Log Viewer

Tracks all administrative actions for compliance and debugging.

### Tracked Actions

- Quote saved/deleted/exported
- Margin rule created/updated/deleted
- FSC rate updated
- Surcharge created/updated/deleted
- Customer created/updated/deleted
- User role changed

### Filters

| Filter | Description |
|--------|-------------|
| Search | Free text search across all fields |
| Action Type | Filter by specific action |
| User | Filter by admin user |
| Date Range | Filter by time period |

---

## 11. Quote History & Operations

### Full History Access

Same as Member with additional capabilities:

| Feature | Admin Extra |
|---------|------------|
| View all users' quotes | O (Members see only their own) |
| Status change | Update quote status (Draft → Sent → Accepted) |
| Bulk CSV export | Export with all fields including margin data |
| Delete quotes | Remove quotes with audit trail |
| Email quotes | Send quote details to customers |

### Reference Numbers

Format: `SQ-YYYY-NNNN` (e.g., `SQ-2026-0042`)

### Quote Validity Visual

Color-coded expiry indicators on each quote:

| Color | Meaning |
|-------|---------|
| 🟢 Green | More than 3 days remaining |
| 🟡 Yellow/Amber | 1–3 days remaining |
| 🔴 Red | Expired |

### Status Flow

```
Draft → Sent → Accepted
              → Expired (auto after validity period)
```

---

## 12. Slack Notifications

### How It Works

When a **Member** saves a quote, a Slack notification is automatically sent to the admin channel.

### Notification Data

| Field | Content |
|-------|---------|
| Reference No | SQ-YYYY-NNNN |
| Member | Company / Name / Email |
| Carrier | UPS, DHL, or FedEx |
| Destination | Country name |
| Billable Weight | Applied weight |
| Total Quote | KRW and USD amounts |
| Margin | Profit margin % |

### Conditions

- Only **Member** role triggers notifications (not Admin)
- Only **first save** (not duplicate saves)
- Best-effort delivery (failures don't block the save)

---

## 13. Account & Settings

### Change Password

1. Click your name in the header → **Account Settings**
2. Enter current → new → confirm password
3. Minimum 6 characters

### Theme & Language

- Dark/light mode toggle in header
- 4 languages: EN, KO, CN, JA
- Sign-in screens (login, sign-up, magic-link) are always English — overseas partners see them first. Your saved language applies again after you sign in

---

## 14. Troubleshooting

**Q: Margin rules aren't applying to new quotes**
A: Click the refresh button on the Margin Rules widget. Rules are cached for 5 minutes.

**Q: FSC rates seem outdated**
A: Check the external links in the FSC widget to verify current rates, then update manually if needed.

**Q: A member can't access the dashboard**
A: Verify their account exists in User Management and their role is set to `member`.

**Q: Audit log shows unexpected actions**
A: All admin actions are tracked. Check the user filter to identify who performed the action.

**Q: Surcharge stale warning appears on saved quotes**
A: Surcharge rates have changed since the quote was saved. The customer should request a re-quote.

---

*KS Ways - Smart Quote System v3.2 (Admin)*
