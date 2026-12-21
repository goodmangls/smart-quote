# Smart Quote System - Member User Guide

> **KS Ways** International Logistics Quoting System
>
> Version 3.11.3 | Last Updated: 2026-12-21

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Dashboard](#2-dashboard)
3. [Quote Calculator](#3-quote-calculator)
4. [Quote Results](#4-quote-results)
5. [Saving & PDF Export](#5-saving--pdf-export)
6. [Documents](#6-documents)
7. [Quote History](#7-quote-history)
8. [Account Settings](#8-account-settings)
9. [FAQ](#9-faq)

---

## 1. Getting Started

The landing page, sign-in screens, dashboard welcome banner, calculator/history toolbar,
guide heading and the area outside shared quotations have a subtle dot background that responds to your mouse.
Dot colors adapt to light and dark mode; navy panels keep their white dots and cyan highlights.
On touch devices, or with your system's **Reduce Motion** setting enabled, the dots stay still.
The decoration is hidden when printing and does not affect form fields or quote information.

### Login

1. Navigate to `/login`
2. Enter your email and password
3. Click **Sign In**

If your session expired while you were on a page, signing in takes you back to that page instead of the dashboard.

Forgot your password? On the login screen you can:
- Click **Forgot password? Get a sign-in link** under the password field, or
- Choose **Email me a password-free sign-in link**

We'll email a one-time secure link (expires in 15 minutes). After you open it, you're signed in without a password.

### Log Out

Click your **name** in the top-right corner of the header to open the account menu, then choose **Logout** (the last item). On a phone, open the ☰ menu — **Logout** is at the bottom.

You land on the login screen with a **"You've been signed out"** notice, so you know the session on that device has ended.

> First time? Click **Sign Up** at `/signup` to create an account with your company info and **required** nationality.

### Supported Languages

The system supports **4 languages**: English, Korean, Chinese, Japanese. Toggle via the language selector in the header.

The sign-in screens (login, sign-up and the magic-link page) are always shown in English.

### Dark Mode

Click the theme toggle icon in the header to switch between light and dark mode. Your preference is saved automatically.

---

## 2. Dashboard

After login, you land on the **Customer Dashboard** (`/dashboard`).

### Widgets

| Widget | Description |
|--------|-------------|
| **Welcome Banner** | Personalized greeting with your name and company |
| **Recent Quotes** | Last 5 saved quotes with quick access to details |
| **Weather & Alerts** | Real-time weather at 47 global ports & airports with delay warnings |
| **Logistics News** | Industry news and company announcements |
| **Exchange Rates** | Live KRW-based rates for USD, EUR, JPY, CNY, GBP, SGD with trend indicators |
| **Currency Calculator** | Quick currency conversion tool |
| **AI Chatbot Banner** | Opens the Intercom AI chatbot for simple inquiries, available 24/7 |

### Navigation

- **New Quote** button navigates to `/quote`
- **View All** link opens full quote history
- Header provides access to Dashboard and the Guide; **Account Settings** and **Logout** are in the account menu under your name

---

## 3. Quote Calculator

Access via `/quote` from the dashboard or header navigation.

### Step 1: Route & Service

| Field | Description |
|-------|-------------|
| Origin Country | Fixed to South Korea (KR) |
| Destination Country | Select from supported countries. China (Southern) is a separate option: UPS rates it as Z10, FedEx as zone K, and DHL the same as China — shown as `Z1/Asia (S.China=CN)`. Countries without a zone for the selected carrier are labeled "— no {carrier} zone" |
| Destination ZIP | Optional ZIP/postal code |
| Shipping Mode | Door-to-Door |
| Incoterm | EXW, FOB, CNF, CIF, DAP, DDP |
| Carrier | UPS, DHL, or FedEx |

### Step 2: Cargo Details

Select **Shipping Item**:
- **Parcel** (default) — merchandise / parcel rates (Qty, Weight, L/W/H)
- **Document** — envelope / document rates (UPS up to 5.0kg, DHL up to 2.0kg, FedEx Envelope ≤0.5kg / Pak ≤2.5kg). Heavier shipments automatically use Parcel rates (quote continues; result shows **Rated as Parcel**). Cargo shows an inline warning with a **Switch to Parcel** button so Shipping Item matches the tariff. Document mode shows **Qty + Weight only** (envelope dimensions are standardized) and forces Packing Type to NONE.

For each item, enter:
- **Width / Length / Height** (cm) — Parcel only
- **Weight** (kg)
- **Quantity**

Click **+ Add Item** for multi-piece shipments. The system automatically:
- Adds packing dimensions (+10/+10/+15 cm)
- Calculates volumetric weight (L x W x H / 5000)
- Applies the greater of actual vs volumetric weight

### Step 3: Packing & Options

| Field | Description |
|-------|-------------|
| Packing Type | None, Wooden Box, Skid, or Vacuum (disabled for Document) |
| Manual Packing Cost | Override auto-calculated packing cost |
| Manual Surge Cost | Additional surcharge (applied to all carriers) |
| Exchange Rate | Auto-fetched live USD/KRW rate (editable) |
| FSC % | Fuel surcharge percentage (auto-fetched per carrier) |

### Special Packing Info Panel

When selecting **WOODEN_BOX**, **SKID**, or **VACUUM**, a detailed info panel shows:

- **Material cost**: Surface area × ₩15,000/m²
- **Labor cost**: ₩50,000/box (standard), ₩75,000 for vacuum (×1.5)
- **Fumigation fee**: ₩30,000 fixed
- **Dimension/weight impact**: +10/+10/+15 cm, weight ×1.1 + 10 kg
- **Estimated total** based on current cargo inputs
- AHS auto-detect warning if applicable

### Carrier Add-On Panels

- **UPS Add-Ons**: Additional Handling Surcharge (AHS), Large Package, Over Maximum, Surge Fee (auto-detected for Middle East/Israel), etc.
- **DHL Add-Ons**: Non-Stackable, Overweight, Remote Area, Emergency Situation (EMG), Trade Sanctions (TSD), Manual Waybill (MWB), Lithium Battery (LBI/LBM), etc.
- **FedEx Add-Ons**: Saturday Pickup/Delivery, Residential Delivery, signature options (Indirect/Direct/Adult), Dangerous Goods (accessible/inaccessible), Dry Ice, Address Correction, Broker Select, Declared Value. Non-standard handling (Additional Handling – Dimension/Weight/Packaging, Oversize, Unauthorized Package) is **auto-detected** from box dimensions and weight.
- **Panel total**: the "+N KRW" figure in each panel's header is the same add-on total the quote uses — auto-detected fees, selected add-ons and fuel surcharge (FSC) included. For FedEx this changed on 2026-12-21: the figure used to leave out auto-detected fees and FSC.

### FedEx Non-Standard Handling — two rules worth knowing

- **Only the highest fee applies.** If one package meets several criteria (say both Oversize and Additional Handling – Dimension), FedEx charges the single highest amount, not the sum. The panel shows the winning charge only.
- **18kg minimum chargeable weight.** A package meeting the Additional Handling – Dimension criteria is rated at no less than 18kg. Because the surcharge itself is a flat fee, this changes the **base rate lookup** — a 5kg long box is quoted at the 18kg rate. The result shows a *FedEx Minimum Chargeable Weight* warning when this applies.

> FedEx Freight (IPF/IEF) rates, contract-based premiums (Monitoring & Intervention, Priority Alert, On-Demand Care) and the out-of-area OPA/ODA surcharges are **not** included in the quote.

### UPS Surge Fee Auto-Detection

For Middle East and Israel destinations, UPS Surge Fee is automatically calculated (Israel: KRW 4,722/kg + FSC; Middle East 15 countries: KRW 2,004/kg + FSC). Shown as carrier add-on code **SGF**.

### EAS/RAS Postal Code Auto-Detection

When entering a destination ZIP code, the system automatically checks against 86 countries and 39,876 postal code ranges to detect Extended Area (EAS), Remote Area (RAS), or Delivery Area (DAS) surcharges. An orange banner appears with a one-click **Apply** button.

### Incoterm Policy

> **Note**: UPS/DHL/FedEx express shipments use **DAP only** — no exceptions.

### Carrier Comparison

A comparison card shows estimated costs for UPS, DHL, and FedEx side-by-side. Each carrier is priced on its own inputs — its own FSC%, its own surcharges and, since 2026-12-21, its own add-on rates — so each column equals the quote you would get after switching to that carrier. Click **Switch** to change the active carrier.

If the destination country has no zone in a carrier's official zone table, that carrier's column shows **"No zone — quote unavailable"** instead of a price — the system never prices an unmapped destination off a guessed zone. If the *selected* carrier has no zone for the destination, the result panel shows a notice instead of a quote; choose another carrier or contact the operations team.

> **Note**: As a Member, the margin breakdown is hidden. You see the final quoted price only.

---

## 4. Quote Results

Results update **instantly** as you change inputs (no submit button needed).

### Key Metrics

| Metric | Description |
|--------|-------------|
| Total Quote Amount | Final price in KRW and USD |
| Billable Weight | Applied weight (actual or volumetric, whichever is greater) |
| Applied Zone | Carrier zone for the destination |
| Carrier | Selected carrier |

### Cost Breakdown

Visual breakdown showing international shipping, packing, surcharges, and domestic pickup costs. Click any amount to toggle between KRW and USD display.

### Warnings

The system alerts you to:
- Surcharge triggers (AHS, large package, over max)
- Collect terms notice (EXW/FOB)
- Stale surcharge rates requiring re-quote

---

## 5. Saving & PDF Export

### Save Quote

1. Click the **Save** button in the action bar
2. Optionally add notes
3. The system generates a reference number (e.g., `SQ-2026-0042`)

> When you save a quote, a notification is automatically sent to the admin team via Slack.

> The saved price uses the margin set for your account. If you save right after changing the shipment, before the price on screen has caught up, the saved amount can differ from the one shown. A notice then tells you the amount that was saved — check the quote in **History**.

### Duplicate Detection

If you attempt to save the same quote inputs twice, a confirmation dialog appears asking if you want to save again.

### PDF Export

1. After calculation, click the **PDF** icon
2. A professionally formatted quotation PDF downloads automatically
3. The PDF includes all quote details, cost breakdown, and company branding
4. **Packing details**: Packing type name (Korean/English) and cost sub-breakdown (material, labor, fumigation)
5. **Carrier add-on details**: All applied add-ons (SGF, EXT, RMT, etc.) with amounts

---

## 6. Documents

Open **Documents** in the header (or go to `/documents`) to fill in and print trade and logistics documents. The picker groups them by stage:

| Group | Document | Use it for |
|---|---|---|
| Sales & orders | **Quotation** | An itemised price quote with VAT, terms and a signature line |
| | **Offer Sheet / Sales Contract** | The seller's offer, or a contract signed by both sides — switch with **Document type** |
| | **Purchase Order** | An order to a supplier, with an optional tax rate |
| | **Proforma Invoice** | An invoice issued before shipment, for advance payment or an import licence |
| Shipment | **Commercial Invoice** | The customs invoice: shipper, consignee, Incoterm, HS codes, unit prices and the declared total |
| | **Packing List** | Packages, net and gross weight, dimensions and CBM for the same shipment |
| | **Shipping Instruction** | The booking request to the forwarder: pickup, who pays freight and duties, insurance |
| | **Arrival Notice** | Tells the consignee the cargo has arrived (air: MAWB/HAWB, ocean: B/L), with release charges |
| | **Delivery Receipt (POD)** | Proof of delivery: what arrived, its condition, and both signatures |
| Forwarder billing | **Freight Invoice / Debit Note** | Bill freight and local charges in one currency |
| Customs | **수출입 통관 위임장** | Customs power of attorney (Korean) appointing a licensed customs broker |

### How it works

1. Pick a document. The A4 preview is on the left and the form on the right — the preview changes as you type
2. Add or remove lines with **Add item** and the bin icon. Totals (amount, VAT, weights, CBM) are calculated for you
3. Click **Print / Save PDF** and choose **Save as PDF**. Only the document itself is printed. Turn on **Background graphics** to keep the shaded table headings

### Commercial invoice, packing list and shipping instruction share one shipment

Customs compares these documents, so they are filled in from **one record**. The invoice number, parties, shipment details and item lines you enter on one appear on the others. Use the **Invoice · Packing List · Instruction** tabs at the top of the form to switch between them. The shipping instruction adds its own booking fields (forwarder, pickup, payer, insurance) on top.

The **Proforma Invoice** has its own record — it is a separate document issued before shipment. **Copy from commercial invoice** fills its parties, terms and item lines from the shipment record; its own number, date, validity and bank details are kept.

- **CBM** is length × width × height of one package (in cm) ÷ 1,000,000 × the number of packages. Enter the real package size — no packing allowance is added
- Net and gross weight are the **line totals**, not per package

### Freight invoice and VAT

- Use **one currency** per invoice. If you convert, note the rate in **Exchange rate note**
- Tick **Subject to VAT** only on lines that carry VAT (local pickup, handling). International freight is usually zero-rated, so it is left unticked — VAT is calculated on the ticked lines only
- This is a billing statement, **not a Korean tax invoice (세금계산서)**. Issue that through your e-invoicing system as usual

### Customs power of attorney

The 위임장 is a neutral starting form. If your customs broker asks for their own wording, use theirs.

### Saving your work

- Drafts are saved automatically **in this browser only**. Another computer or browser will not see them
- **Export JSON** downloads the draft as a file; **Import JSON** loads it back (on any computer). A file from a different document type is refused
- **Reset** clears the document back to the blank template — export first if you want to keep it

---

## 7. Quote History

Access via the **History** tab in the quote calculator.

### Features

| Feature | Description |
|---------|-------------|
| **Search** | Search by reference number, destination, or notes |
| **Filter** | Filter by destination country, date range, or status |
| **Sort** | Click column headers to sort |
| **Pagination** | Navigate through pages of results |
| **Detail Modal** | Click any row to view full quote details |
| **CSV Export** | Download filtered results as CSV |
| **Email** | Send quote details via email from the detail modal |
| **Status** | Track quote status (Draft, Sent, Accepted, Expired) |
| **Validity Visual** | Color-coded expiry: green (>3 days), yellow (1–3 days), red (expired) |

---

## 8. Account Settings

Click your name in the header to open the account menu, then choose **Account Settings** (on a phone, it is in the ☰ menu).

### Change Password

1. Enter current password
2. Enter new password (minimum 6 characters)
3. Confirm new password
4. Click **Change Password**

Press **Escape** to close the settings modal.

---

## 9. FAQ

**Q: Why is my quote amount different from yesterday?**
A: Exchange rates and FSC percentages are fetched live. These values change daily.

**Q: Can I edit a saved quote?**
A: No. Create a new quote with updated parameters instead.

**Q: What does the weather widget "DELAY" status mean?**
A: Severe weather conditions at that port/airport may cause shipping delays.

**Q: Why can't I see the margin percentage?**
A: Margin details are visible to admin users only. Members see the final quoted price.

**Q: How do I change my language?**
A: Click the language selector (globe icon) in the header.

---

*KS Ways - Smart Quote System v3.2*
