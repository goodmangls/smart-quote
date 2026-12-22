# AGENTS.md

This file provides guidance to Codex and other coding agents when working with code in this repository.

> 이 파일은 `CLAUDE.md` 의 쌍둥이다. **한쪽만 고치면 두 에이전트가 다른 사실을 보게 된다** — 내용 변경은 항상 두 파일에 함께 적용할 것.

## Project Overview

Smart Quote System for **KS Ways** - an internal logistics quoting tool that calculates international shipping costs across carriers (UPS, DHL, FedEx). React frontend with a Rails API backend, sharing mirrored calculation logic. Includes customer dashboard with live exchange rates, weather, jet fuel prices, notices, and account manager widgets. Role-based access (Admin/Member) with Slack notifications and Sentry error tracking.

## Development Commands

### Frontend (React 19 + TypeScript 5.8 + Vite 6)

```bash
npm run dev          # Dev server on http://localhost:5173
npm run build        # tsc + vite build + prerender (/, /guide, /resources/*)
npm run lint         # ESLint (--max-warnings 0)
npm run test         # Vitest in watch mode
npx vitest run       # Run frontend tests once
npm run test:coverage  # Run frontend tests with coverage
npm run test:e2e       # Run Playwright end-to-end tests
npx tsc --noEmit     # Type check only
```

### Backend (Rails 8 API-only - from smart-quote-api/)

```bash
bundle install           # Install gems
bin/rails db:prepare     # Create + migrate DB
bin/rails server         # API on http://localhost:3000
bundle exec rspec        # RSpec tests
bin/rubocop              # Ruby linting
```

### Running a single test

```bash
# Frontend
npx vitest run src/features/quote/services/calculationService.test.ts
# Backend
bundle exec rspec spec/requests/api/v1/quotes_spec.rb
```

## Architecture

### Monorepo Structure

```
/                              # Frontend
  src/
    api/                       # API clients
      apiClient.ts             # Centralized fetch client (auth token, 401 handling)
      quoteApi.ts              # Rails backend (fetch-based, VITE_API_URL)
      marginRuleApi.ts         # Margin rule CRUD + resolve API
      exchangeRateApi.ts       # open.er-api.com (KRW base, localStorage cache for previous rates)
      weatherApi.ts            # Open-Meteo API (47 global ports/airports)
      noticeApi.ts             # Company announcements
    types.ts                   # Core TypeScript types & enums (QuoteInput, QuoteResult, Incoterm, etc.)
    types/dashboard.ts         # Dashboard types (ExchangeRate, PortWeather, LogisticsNews)
    i18n/translations.ts       # 2-language dictionary (en/ko, 390+ keys; ja/cn dropped 2026-12-17)
    config/                    # Rate tables, business rules, UI constants
      ups_tariff.ts            # UPS Z1-Z10 rate tables (synced with backend)
      dhl_tariff.ts            # DHL Z1-Z8 rate tables (synced with backend)
      fedex_tariff.ts          # FedEx IP/Envelope/Pak rate tables, letter zones A-Y (synced with backend)
      rates.ts                 # KRW cost constants + 환율·FSC 폴백 상수 (수치는 파일 참조 — 매주 바뀜)
      business-rules.ts        # Surge thresholds, packing weight buffer/addition
      options.ts               # Country options, carrier options, incoterm options; *_ZONE_COUNTRIES (zone-filter UI lists) derived from the zone maps
      addon-utils.ts           # Shared AddonRateLike/NormalizedRate types, calcAddonFee(), findRate()
      ups_zones.ts / dhl_zones.ts / fedex_zones.ts  # Config-driven zone mappings (Record<string, ZoneInfo>; FedEx letter zones; no fallback — unmapped country → null → ZoneNotFoundError)
      ups_addons.ts            # UPS add-on rates (6) + Surge Fee config (Israel/ME)
      dhl_addons.ts            # DHL add-on rates (19) with auto-detect (OSP, OWT)
      fedex_addons.ts          # FedEx add-on rates (18) — highest-only + 18kg min chargeable (synced with backend)
      ups_eas_lookup.ts        # EAS/RAS postal code lookup (binary search, lazy-load from public/data/)
    contexts/                  # React Context providers
      AuthContext.tsx           # JWT auth (user, session, login/logout)
      LanguageContext.tsx       # i18n (useLanguage hook, localStorage persistence)
      ThemeContext.tsx          # Dark/light mode (useTheme hook)
    features/
      quote/
        components/            # InputSection, ResultSection, SaveQuoteButton, CarrierComparisonCard
        components/widgets/    # ExchangeRateWidget, WeatherWidget, NoticeWidget, JetFuelWidget, ExchangeRateCalculatorWidget
        services/              # calculationService.ts (orchestrator), rateTableResolver.ts (carrier/document table select), fedexCalculation.ts, fedexAddonCalculator.ts, dhlAddonCalculator.ts, upsAddonCalculator.ts
        hooks/                 # useSyncToInput (generic data sync hook)
        components/PackingTypeInfo.tsx  # Packing type info panel with live cost preview
      documents/               # 무역·물류 서류 작성 — 서버 호출 없음, 초안은 브라우저 localStorage
        types.ts               # DOCUMENT_TYPES + zod 스키마 = 타입 + JSON 가져오기·저장값 검증(로고는 image data URL 만, 길이 상한)
        calc.ts                # 합계(VAT 별도/포함/없음, 단가×수량, 과세 라인만 VAT, 무게, CBM) — 금액 2자리·무게 3자리 반올림
        storage.ts             # 범용 DraftSpec: localStorage 저장/로드 + JSON 내보내기·가져오기(kind 로 서류 종류 구분)
        specs.ts               # 서류별 DraftSpec(저장 키·export kind·스키마·기본값). quotation·trade 는 v1 이름 고정
        registry.ts            # 선택 화면 메타데이터(제목·설명·그룹·아이콘)
        useDocumentDraft.ts    # 자동 저장(400ms) + 언마운트 시 미저장분 flush
        components/            # editors.ts(type→편집기 Record) · documentEditors · DraftEditor · DocumentEditorLayout(미리보기+폼, 인쇄) · sheetParts/formParts(공용 조각) · 서류별 Sheet/Form
      resources/               # 콘텐츠 허브 /resources — 글 = content/resources/*.md 파일 하나 (작성법 content/README.md)
        parseResource.ts       # frontmatter 파싱 + zod 검증(잘못되면 빌드 실패), 최신순 정렬
        head.ts                # 글별 title·OG·Article JSON-LD → scripts/prerenderHead.ts 가 정적 HTML 에 주입
        components/            # 전용 헤더(ResourceLayout) — AuthProvider 밖이라 API 가 죽어도 글이 열린다. 사이트 다른 화면과는 <a> 로 이동
      history/
        components/            # QuoteHistoryPage, QuoteHistoryTable, QuoteSearchBar, QuotePagination, QuoteDetailModal
        constants.ts           # Shared constants (STATUS_COLORS)
      admin/
        components/            # TargetMarginRulesWidget, FscRateWidget, UserManagementWidget, CustomerManagement, AuditLogViewer, RateTableViewer
        components/surcharge/  # SurchargeManagementWidget, SurchargeForm, SurchargeTable, SurchargeCarrierLinks, SurchargeNotice
      dashboard/
        components/            # WelcomeBanner, QuoteHistoryCompact, AccountSettingsModal, WidgetError, WidgetSkeleton
        hooks/                 # useExchangeRates, usePortWeather, useLogisticsNews, useMarginRules, useResolvedMargin, useFscRates, useSurcharges, useAddonRates
    pages/                     # Route-level pages
      LandingPage.tsx          # Public landing (/)
      LoginPage.tsx            # Auth login (/login)
      SignUpPage.tsx           # Auth signup (/signup)
      CustomerDashboard.tsx    # Dashboard with widgets (/dashboard)
      QuoteCalculator.tsx      # Calculator + history (/quote, /admin)
      DocumentsPage.tsx        # 서류 선택 (/documents)
      DocumentEditorPage.tsx   # 서류 편집기 (/documents/:type)
      components/              # CalculatorActionBar, AdminWidgets, MobileStickyBottomBar
    components/
      layout/                  # Header, MobileLayout, NavigationTabs, Footer
      auth/AuthLayout.tsx      # Shared sign-in layout (form + navy brand panel)
      ui/CollapsibleSection.tsx # Reusable collapsible wrapper for admin widgets
      ui/InteractiveDotGrid.tsx # Shared cursor-responsive decorative background
      ProtectedRoute.tsx       # Auth guard (requireAdmin prop for /admin)
      ErrorBoundary.tsx        # React error boundary with Sentry
      ChannelTalk.tsx          # ChannelTalk chat widget
    lib/
      format.ts                # Currency/number formatters (formatKRW, formatUSD, formatNum, formatUSDInt)
      pdfService.ts            # jsPDF-based PDF (packing details, carrier add-ons, surcharge info)
      packing-utils.ts         # applyPackingDimensions() shared utility (eliminates 6x duplication)
      fetchWithRetry.ts        # Generic fetch retry wrapper
      slackNotification.ts     # Slack notification for member quote saves
      schemas/quoteInput.schema.ts  # Zod validation; addonCarrierSchema includes FEDEX (saveQuote must accept DB FEDEX rates)
smart-quote-api/               # Backend (Rails 8 API-only, Ruby 3.4, PostgreSQL)
  app/models/
    margin_rule.rb             # Margin rule model (validations, scopes, soft delete)
    audit_log.rb               # Audit trail model
  app/services/
    quote_calculator.rb        # Main orchestrator
    public_quote_response.rb   # calculate 비관리자 응답 allowlist (원가·마진·breakdown 제외, 마진 관련 경고문 필터)
    quote_searcher.rb          # Search/filter chain for quotes
    quote_exporter.rb          # CSV export with 10K limit
    quote_serializer.rb        # Quote summary/detail serialization
    margin_rule_resolver.rb    # Priority-based margin resolution (5min cache, first-match-wins)
    partner_pickup.rb          # 파트너 픽업 청구 여부·금액 + 응답의 영어 안내(pickup 블록)
    seoul_pickup_zone.rb       # 파트너 픽업 주소 → 서울 픽업 구역 요금 (구 이름 판정, 못 찾으면 최저가)
    surcharge_resolver.rb      # System surcharge(War Risk/PSS/EBS) 해석 — calculators/ 가 아니라 services/ 바로 아래에 있다
    calculators/
      item_cost.rb             # Packing dimensions, volumetric weight, material/labor
      ups_cost.rb / ups_zone.rb / ups_addon.rb        # UPS 비용·존·애드온. SGF(급증수수료)는 ups_addon.rb 의 SURGE_REGIONS 에 있다
      dhl_cost.rb / dhl_zone.rb / dhl_addon.rb
      fedex_cost.rb / fedex_zone.rb / fedex_addon.rb  # FedEx cost + letter zone mapping (mirror of FE)
      carrier_rate_engine.rb   # 3사 공통 국제 요율 조회 (carrierRateEngine.ts 미러). *_cost.rb 가 이걸 부른다
      quote_pricing.rb         # 마진·FSC·반올림·총액 (quotePricing.ts 미러). 순수 함수 — 기본 FSC(DB 행 → 상수)는 QuoteCalculator 가 넘긴다
      carrier_addon_support.rb # 3 애드온 미러 + item_cost 의 캐리어 공통부 (packed_dimensions · calc_addon_fee · find_rate · db_rates_for · normalize_db_rate)
      rate_table_resolver.rb   # Carrier/document rate table selection (Envelope/Pak/IP)
      zone_not_found_error.rb  # 존 미매핑 → 422 ZONE_NOT_FOUND
      rate_not_found_error.rb  # 존은 있는데 요율 행이 없음 → 422 RATE_NOT_FOUND
  app/controllers/api/v1/
    quotes_controller.rb       # Quote CRUD (uses QuoteSearcher, QuoteExporter, QuoteSerializer)
    margin_rules_controller.rb # CRUD + resolve endpoint (admin guard, audit log)
    surcharges_controller.rb   # Surcharge CRUD
    addon_rates_controller.rb  # Add-on rate management
    customers_controller.rb    # Customer CRUD
    users_controller.rb        # User management
    auth_controller.rb         # JWT login/register/password
    fsc_controller.rb          # FSC rate view/update
    audit_logs_controller.rb   # Audit log viewer
    chat_controller.rb         # AI chatbot (Claude API, role-aware, language auto-detect, markdown, preset questions)
    notifications_controller.rb # Slack webhook proxy
  db/seeds/addon_rates.rb      # DHL 19 + UPS 6 + FedEx 18 add-on rate seed data (FedEx must be all 18 or none)
  lib/constants/               # Tariff tables (ups_tariff.rb, dhl_tariff.rb, fedex_tariff.rb), seoul_pickup.rb (서울 픽업 구역표)
```

### Routing (src/App.tsx)

```
/              → LandingPage (public, EnglishOnly)
/login         → LoginPage (public, EnglishOnly)
/signup        → SignUpPage (public, EnglishOnly)
/auth/verify   → MagicLinkVerifyPage (public, EnglishOnly)
/q/:token      → SharedQuotePage (public)
/dashboard     → CustomerDashboard (ProtectedRoute)
/quote         → QuoteCalculator isPublic=true (ProtectedRoute)
/admin         → QuoteCalculator isPublic=false (ProtectedRoute requireAdmin)
/guide         → UserGuidePage (public)
/resources     → ResourcesPage (public, Korean, outside AuthProvider; ?type= filter)
/resources/:slug → ResourceArticlePage (public; unknown slug → 404)
/resources/en, /resources/en/:slug → same pages in English (content/resources/en/*.md, same slug)
/documents     → DocumentsPage (ProtectedRoute) — 서류 선택(단계별 그룹)
/documents/:type → DocumentEditorPage (ProtectedRoute; type = `DOCUMENT_TYPES` 중 하나, 그 외는 /documents 로)
*              → redirect to /
```

Context providers wrap the app: `ThemeProvider > LanguageProvider > BrowserRouter > AuthProvider`

### 서류 작성 (/documents, 2026-10-27)

무역·물류 서류를 폼으로 채우고 A4 미리보기를 인쇄(PDF 저장)한다 — 견적서 · Offer Sheet/Sales Contract · Purchase Order · Proforma Invoice · Commercial Invoice · Packing List · Shipping Instruction · Arrival Notice · Delivery Receipt(POD) · Freight Invoice/Debit Note · 수출입 통관 위임장. 목록의 단일 출처는 `types.ts` 의 `DOCUMENT_TYPES` 다. eliwork.app 견적서 도구의 **화면 패턴**(왼쪽 미리보기·오른쪽 폼·자동 저장·JSON 내보내기/가져오기)을 참고해 새로 만들었다 — 그쪽 코드·템플릿·문구는 가져오지 않았다.

- **서류 추가 순서**: `types.ts`(타입·스키마) → `defaults.ts` → `specs.ts`(DraftSpec) → `registry.ts`(선택 화면) → `components/documentEditors.tsx` + `editors.ts`. `EDITORS` 가 `Record<DocumentType, …>` 라 편집기를 빠뜨리면 컴파일이 깨지고, `DocumentEditorPage.test.tsx` 의 `describe.each(DOCUMENT_TYPES)` 가 모든 서류의 미리보기 렌더를 단언한다.
- 🔴 **CI · PL · Shipping Instruction 은 한 레코드(`smartQuote.documents.trade`)를 공유한다.** 세관이 서류를 대조하므로 송장번호·당사자·품목이 갈라지면 안 된다. 서류별로 저장소를 나누지 말 것. S/I 전용 필드는 같은 레코드의 `instructions` 에 있다. 탭을 빨리 오가도 마지막 입력이 남도록 `useDocumentDraft` 가 언마운트 시 flush 한다(`DocumentEditorPage.test.tsx` 가 단언). Proforma 는 별도 레코드이고 "Copy from commercial invoice" 로만 가져온다(번호·날짜는 안 가져옴).
- 🔴 **이미 저장된 초안이 계속 열려야 한다.** 저장값이 스키마를 통과 못 하면 **오류 없이 빈 서류로 떨어져** 사용자 작업이 사라진다. 기존 스키마에 필드를 추가하면 반드시 `.default(...)` 를 줄 것(`instructions` 가 그 예). `quotation`·`trade` 저장 키와 export kind(`quotation`·`trade-shipment`)는 v1 이름이라 바꾸면 안 된다. `__tests__/compat.test.ts` 가 **동결된 v1 픽스처**로 이를 단언한다 — 픽스처를 현재 기본값으로 재생성하지 말 것.
- **Freight Invoice 는 한 통화만 쓰고, VAT 는 `taxable` 로 표시한 라인에만 붙는다**(국제 운임은 영세율). 세금계산서가 아니다 — 화면·가이드에 그렇게 적어 뒀으니 "세금계산서" 로 부르지 말 것.
- 계약 조항(준거법·중재 등)과 위임장 문구는 **기본값을 비우거나 최소로** 둔다. 누군가 적은 문구만 인쇄되게 하기 위해서다.
- ⚠️ **PL 치수에 `applyPackingDimensions` 를 쓰지 말 것.** 그 +10/+10/+15cm 는 포장비 산정용이다. 패킹리스트는 실측 포장 치수를 그대로 적는다 — CBM = L×W×H/1,000,000 × 포장 수.
- 인쇄는 jsPDF 가 아니라 `window.print()` 다. `index.css` 의 `@media print` 가 `body:has(.document-sheet)` 일 때 시트 외 전부(헤더·폼·Intercom 런처)를 숨긴다. 시트는 다크 모드에서도 흰 바탕·검은 글씨로 고정.
- 저장된 초안·가져온 JSON 은 신뢰하지 않는다 — `types.ts` 스키마를 통과해야 쓰고, 실패하면 기본값(저장값) 또는 오류 토스트(가져오기)로 떨어진다.
- **상한 초과는 버리지 않고 잘라낸다** (2026-11-18). `fitToSchema.ts` 가 스키마의 `.max()` 를 읽어 글자 수·숫자·목록 길이를 상한으로 맞춘다. 편집할 때마다(`useDocumentDraft` 의 `fit`), 불러올 때(`loadDraft`), 가져올 때(`importDraft`) 세 곳에 적용한다. 그 전에는 입력칸에 상한이 없어서 2,000자가 넘는 조건이나 VAT 150% 가 그대로 자동 저장됐고, 다음에 열면 서류 **전체**가 빈 서류로 떨어졌다. 하한(음수)과 타입 불일치는 고치지 않는다 — 스키마가 여전히 거부한다. 상한은 `.max()` 로 표현해야 자동 적용된다 — `.refine()` 안에만 적은 상한은 적용되지 않는다. `.max()` 와 `.refine()` 을 함께 가진 문자열(로고)은 **잘라내지 않고 비운다**(잘린 data URL 은 접두사 검사는 통과하지만 깨진 이미지다). 숫자칸은 `NumberField` 의 `max`(기본 = 금액 상한, 비율 칸은 `max={100}`)로 화면 값과 저장 값을 일치시킨다.
- 견적 계산기에서 저장한 견적을 불러와 채우는 기능은 아직 없다(후속 후보).

### Role-Based Access

| Feature | Admin | Member |
|---------|:-----:|:------:|
| Dashboard & widgets | O | O (limited) |
| Quote calculator | O | O |
| Carrier Comparison | O | O |
| Financial settings (Ex.Rate, FSC, Margin) | O | X |
| Special Packing options | O | X |
| Weather Widget | O | X |
| Exchange Rate / Calculator Widget | O | X |
| Jet Fuel Widget | O | O |
| Language toggle (i18n) | O | X |
| Currency toggle (KRW/USD) | O | X |
| Flight Schedule (/schedule) | O | X |
| Quote history | O | O |
| Margin / cost fields in quote API responses (`/quotes/calculate` 포함) | O | **X — 응답에 실리지 않음** |
| Low Margin badge (<10%) in history | O | X |
| Admin widgets panel (collapsible) | O | X |
| Slack notification on save | X | O (auto) |

### Data Flow

1. User edits input -> frontend `calculateQuote()` runs instantly via `useMemo` (no debounce, pure function)
2. "Save Quote" -> `POST /api/v1/quotes` -> backend `QuoteCalculator.call(params)` recalculates + persists to PostgreSQL (ref: `SQ-YYYY-NNNN`)
3. Member save -> Slack notification via `POST /api/v1/notifications/slack` (best-effort, condition: `user.role === 'member' && !isDuplicate`)
4. History tab -> `GET /api/v1/quotes` with pagination/search/filter params

### Mirrored Calculation Logic

Frontend (`src/features/quote/services/calculationService.ts`) and backend (`smart-quote-api/app/services/`) implement **identical** calculation logic. The frontend runs calculations instantly for UI responsiveness; the Rails API is the source of truth for saved quotes.

#### 미러가 실제로 보장하는 범위 (2026-09-19 점검)

**두 구현을 잇는 계약은 `shared/test-fixtures/calculation-parity.json` 의 `expected` 블록 하나뿐이고, 그 블록에 적힌 항목만 단언한다**(`totalQuoteAmount` · `totalCostAmount` · `billableWeight` · `intlBase` · `carrierAddOnTotal` · `carrierAddOnCodes`, 2026-12-16 부터 `intlSystemSurcharge` · `intlSurge` · `appliedSurcharges`, 2026-12-17 부터 `profitAmount` · `profitMargin` · `totalQuoteAmountUSD`). 금액 parity 자체는 원 단위로 견고하다. 문제는 **결과의 나머지가 계약 밖**이라는 것이다. 아래는 전부 실측으로 확인했다 — ✅ 는 해결, 🔴·⚠️ 는 **아직 고치지 않은 것**이다.

- ✅ **DB 시스템 부가요금(War Risk·PSS·EBS) 금액 대조 (2026-12-16).** `resolvedSurcharges` 픽스처가 세 캐리어 모두에 있다. 같은 픽스처의 `surchargeRules` 는 그 뒤의 DB 행이다 — Ruby 스펙이 이를 넣고 `SurchargeResolver` 가 같은 목록을 찾아내는지까지 단언한다(다른 캐리어·다른 국가·다른 존·비활성·만료 행은 빠져야 한다). 부가요금 픽스처를 추가할 때 둘을 함께 적고, 행은 `code` 순으로 둘 것(서버 정렬 순서).
- ✅ **존을 지정한 부가요금 정합 (2026-12-17).** 존은 `SurchargeResolver` 가 캐리어·국가로 직접 구한다 — 화면(`/surcharges/resolve`, 존을 보내지 않음)과 저장 견적이 같은 규칙을 쓴다. 존을 지정하려면 캐리어가 필수이고, 각 항목은 그 캐리어 존 표(`ZONE_LABELS`)의 키여야 한다(`Z5,Z99` 는 422). 저장 시 rate key 로 정규화한다(`z1/Asia, Z2` → `Z1,Z2`, 컬럼이 varchar(10) 이라 최대 10자). `Surcharge#matches_zone?` 는 캐리어가 있는 규칙을 rate key 로 맞춘다 — `Z1` 이 DHL `Z1/Asia (S.China=CN)` 에도, 명시 `zone=Z2` 도 라벨로 저장된 옛 규칙에 맞는다. 캐리어 없는 옛 행은 적힌 값과 정확히 같은 존에만 붙는다(검증 도입 전 동작 그대로 — `Z2/Japan` 은 DHL 만, `Z2` 는 어느 캐리어 라벨에도 붙지 않는다). `/Asia` 처럼 존 키가 없는 항목은 버리지 않고 422 로 거부한다. 비활성 코드를 다시 추가하면 새 부가요금 기본값에서 시작하고(요청에 없는 옛 값은 남지 않음), 존·캐리어가 그대로이거나 비활성으로 다시 추가해도 새 규칙과 같은 검사를 거친다. 길이(10자)는 정규화 후 서버가 판정한다 — 화면은 원문 길이로 막지 않는다. 422 사유는 관리자 토스트에 그대로 보인다. 존 표에 없는 국가에는 존 지정 부가요금이 붙지 않는다. 전엔 화면은 모든 국가에 더하고 서버는 어디에도 더하지 않았다.
- ✅ **저장 견적의 부가요금 줄 이름 정합 (2026-12-17).** 서버 `appliedSurcharges[]` 도 `amount`=선언값(원 또는 %), `appliedAmount`=청구 원화다. 그 전에 저장된 견적은 `appliedAmount` 가 없고 `amount` 가 청구 원화이므로, 표시할 때 반드시 `describeSurchargeLine`(`quoteSurcharges.ts`)을 거칠 것. `QuoteSerializer.surcharge_stale?` 도 두 형식을 모두 읽어 코드와 청구 합계를 비교한다(전엔 금액 변경을 감지하지 못했다).
- ✅ **관리자 부가요금 폼의 저장 형식 (2026-12-17).** API 는 camelCase 로 응답하지만 snake_case 만 받고 나머지 키는 오류 없이 버린다. 변환은 `surchargeApi.ts` 의 `toRequestBody` 가 하고, 계약은 `shared/test-fixtures/surcharge-payload.json` 이다(FE `surchargeApi.test.ts`, BE `surcharges_spec.rb`). 필드를 추가하면 셋을 함께 고칠 것. 비활성·삭제 행은 목록에 나오지 않고, 같은 코드로 다시 등록하면 그 행이 되살아난다. ✅ FedEx 전용 부가요금도 등록할 수 있다(2026-12-21, 로드맵 M0-4) — `Surcharge::CARRIERS` 와 폼이 UPS·DHL·FEDEX 를 받고, 존은 FedEx 문자 존(`P`, `P/Japan` → `P`)으로 검사·정규화한다. 그 전엔 FedEx 에 붙이려면 All Carriers 밖에 없었다. 계약 픽스처에 `fedex` 사례가 있다(FE·BE 가 같은 사례를 단언).
- ✅ **요율 조회 실패 시 양쪽 모두 거부한다 (2026-12-16).** `carrierRateEngine.ts` 는 throw, `carrier_rate_engine.rb` 는 `Calculators::RateNotFoundError` → API `422 RATE_NOT_FOUND`(계산·저장·파트너 API 모두, 저장 안 함, 오류 로그 남김). 전엔 Ruby 가 `0` 을 반환해 국제구간 0원으로 저장될 수 있었다. `carrier_cost_spec.rb` 가 모든 존 × 경계 중량에 요율이 있음을 단언하므로, 존 맵에 국가를 추가하고 요율 행을 빠뜨리면 테스트가 실패한다.
- ✅ **`transitTime` 정합 (2026-11-30 해결).** 전엔 FE 히어로(UPS 2-4)·비교 열(UPS 2-5)·BE 저장값(DHL 3-7)이 서로 달랐다. 이제 3사 모두 **2-4 영업일**(사업 결정)이고, 계약은 `shared/test-fixtures/transit-days.json` 하나다 — FE `carrier_metadata.ts`·`rates.ts TRANSIT_TIMES` 는 `src/config/__tests__/transitDays.test.ts`, BE `Constants::Rates::TRANSIT_DAYS` 와 3개 계산기는 `spec/lib/transit_days_parity_spec.rb` 가 단언한다. 소요일을 바꾸면 픽스처·TS·RB 를 함께 고칠 것. Fastest 배지는 소요 범위가 **단독 최선일 때만** 붙는다(동률이면 없음, `carrierRanker.ts`).
- ✅ **`profitAmount`·`profitMargin`·`totalQuoteAmountUSD` 대조 (2026-12-17).** 모든 픽스처의 `expected` 에 세 값이 있고 FE·Ruby 가 같은 숫자를 단언한다(빠진 픽스처가 있으면 FE 가드 테스트와 Ruby `fetch` 가 실패). 기존 픽스처가 거치지 않던 분기도 픽스처로 잡았다 — 마진 상한 80% 적용(`ups_us_margin_above_cap_clamped`, 입력 95), 마진 미입력 → 15%(`dhl_sg_margin_omitted_defaults_15`). FSC·환율 미입력 분기는 **일부러 픽스처로 만들지 않았다** — 기본 FSC 는 매주, 기준환율은 `/fx-update` 때마다 상수만 바뀌어 기대값이 그때마다 깨진다. 기준환율 상수의 TS↔RB 일치는 `tariffParity.test.ts` 가 따로 본다.
- ✅ **소수 셋째 자리 마진의 `profitMargin` 반올림 통일 (2026-12-18).** 전엔 FE 가 `Math.round(m * 100) / 100`, Ruby 가 `m.round(2)` 라 `1.005` 가 FE `1` / Ruby `1.01`(저장값도 1.01)로 갈렸다. 0~80 을 0.001 간격으로 훑으면 80,001개 중 527개가 달랐다. 이제 Ruby 도 FE 방식(`Calculators::QuotePricing.round_margin_percent`)이라 0건이다. 금액(`profitAmount`·총액)은 원래 반올림 전 마진으로 계산해 같았다. 픽스처 `ups_us_margin_three_decimals_rounds_like_frontend`(1.005 → 1)·`dhl_sg_margin_three_decimals_rounds_like_frontend`(1.015 → 1.01)가 양쪽을 고정한다. 부수 효과: 마진이 0 으로 깎이거나 80 으로 잘린 경우 Ruby 응답의 `profitMargin` 이 `0`·`80` 대신 `0.0`·`80.0` 으로 나간다(JS 에선 같은 숫자).

#### Ruby 공용 모듈 ↔ TS 공용 모듈 (2026-12-17 정리)

전엔 Ruby 가 TS 의 공용 모듈을 캐리어별로 복사해 둬서 한 군데만 고치면 조용히 갈라졌다. 이제 아래처럼 **한 군데씩**이다. 고칠 때는 같은 줄의 TS·Ruby 를 함께 고칠 것.

| 로직 | TS | Ruby |
|---|---|---|
| 요율 조회 엔진 | `carrierRateEngine.ts` | `calculators/carrier_rate_engine.rb` (`*_cost.rb` 는 캐리어·존·표시명만 넘기는 껍데기) |
| 코드로 요율 찾기 | `addon-utils.ts` 의 `findRate` | `CarrierAddonSupport.find_rate` + `db_rates_for` (UPS 만 IHF·SEF 를 내장 요율로 한 번 더 찾는다 — TS 와 같음) |
| 애드온 요금 공식 | `calcAddonFee` | `CarrierAddonSupport.calc_addon_fee` (3사 공통. FedEx 전용 `greater_of`·`normalize_db_rate` 사본은 삭제) |
| 포장 버퍼 (+10/+10/+15cm, 무게) | `applyPackingDimensions` | `CarrierAddonSupport.packed_dimensions` — 청구중량(`item_cost.rb`)과 애드온 3사가 같이 쓴다 |
| 마진·FSC·반올림 | `quotePricing.ts` 의 `computeQuotePricing` | `calculators/quote_pricing.rb` (`QuoteCalculator` 는 기본 FSC 결정·경고 문구만 남는다) |

정리는 동작을 바꾸지 않았다 — `smart-quote-api/script/calculator_golden.rb` 로 정리 전후 `QuoteCalculator` 출력을 떠서 `cmp` 로 비교했고 바이트 단위로 같았다(입력 범위는 스크립트 머리 주석에 있다: 3사 × 서류/비서류 × 존 맵의 전 국가 × 중량 목록 × 포장 3종 + 마진·FSC·환율·인코텀즈·부가 입력·DB FSC 행 조합 + 대조 픽스처 전부). **계산 코드를 동작 변경 없이 손볼 때는 이 스크립트로 전후를 비교할 것** — 사용법도 머리 주석에 있다. **예외 하나는 의도한 수정이다:** FedEx 의 옛 `greater_of` 는 DB 행의 `ratePercent` 를 버려서, `chargeType: calculated` 에 퍼센트만 있는 행이면 `amount` 를 청구했다. 화면(`calcAddonFee(rate, w, 0)`)은 `minAmount ?? amount` 를 청구하므로 저장 견적이 화면보다 낮았다(픽스처 `fedex_db_percent_row_bills_minimum`: 화면 120,000 / 옛 Ruby 99,999). 이제 같다. 같은 이유로 FedEx 옵션 패널(`normalizeFedexRates`)도 DB 행의 `ratePercent` 를 `null` 로 지워 99,999 를 보여 줬는데, 이제 유지해서 패널·화면 총액·저장 견적이 모두 같다(`src/config/__tests__/addon-utils.test.ts`). 실데이터 영향은 없다 — 시드에서 `ratePercent` 를 쓰는 행은 DHL `INS` 하나뿐이고, FedEx 행에 관리자가 퍼센트를 넣을 때만 도달한다.

✅ **Document 무게 상한 경고문도 상수를 보간한다 (2026-12-21, 로드맵 M0-5).** 전엔 `quote_calculator.rb` 가 비교는 상수로 하면서 메시지에는 `"2.0kg"`·`"2.5kg"`·`"5.0kg"` 를 박아 둬서, 상한을 바꾸면 Ruby 경고문만 옛 상한을 말했다. 이제 `add_document_cap_warning` 이 `*_DOC_MAX_KG` 를 보간하고, 문구가 FE(`${docCapKg}kg`)와 글자 단위로 같다 — 정수 상한은 `2kg`·`5kg` 로 찍힌다(그 전에 저장된 견적의 경고문은 `2.0kg` 그대로). 게이트: `spec/services/document_weight_cap_warning_spec.rb`(상수를 `stub_const` 로 바꿔 문구가 따라가는지까지 단언).

#### 화면 표시와 실제 견적이 갈리는 곳 (미러와 별개, 전부 FE 내부)

- ✅ **마진 입력칸 상한을 엔진과 통일 (2026-12-21).** 전엔 `FinancialSection.tsx` 가 `Math.min(v, 99.9)` 로 받고 엔진은 FE·BE 모두 `MAX_MARGIN_PERCENT = 80` 으로 clamp 해서, 95 를 입력하면 칸에는 95 가 보이는데 견적은 80 으로 계산됐다. 정책값은 80 으로 확정(사용자 결정). 입력칸이 같은 상수를 읽어 `max` 속성과 입력 clamp 를 건다 — 상한을 바꾸려면 `business-rules.ts`·`rates.rb` 의 상수를 움직일 것. 게이트: `FinancialSectionMargin.test.tsx` 의 「cap matches the pricing engine」.
- ✅ **애드온 패널 합계 = 견적 계산기 합계 (2026-12-21, 로드맵 M0-2).** 3개 패널(`UpsAddOnPanel`·`DhlAddOnPanel`·`FedExAddOnPanel`)이 합계를 직접 계산하지 않고 `calculate*AddOnCosts` 를 부른다. 자동 감지 개수(UPS AHS·DHL OSP/OWT)도 계산기가 내보내는 `countUpsAdditionalHandling`·`countDhlOversizeAndOverweight` 를 쓴다. 전엔 패널이 계산기를 다시 구현해서 세 군데가 갈렸다 — DB 행에 `detectRules` 는 있고 `autoDetect` 가 꺼져 있으면 패널은 하드코딩 규칙으로, 견적은 DB 규칙으로 감지했고(관리자 입력만으로 도달), FedEx 패널은 선택 애드온만 FSC 없이 더하고 자동 감지 요금(비표준화물·US 수입 수수료 USI)을 합계에서 뺐다. 실측: UPS 패널 3,642 / 견적 28,642, DHL 0 / 40,000, FedEx(US·75kg·DGA·FSC 41.75%) 177,000 / 790,896. 이제 같다. ⚠️ DB 행의 `autoDetect` 플래그는 계산에 쓰이지 않는다 — `detectRules` 가 있으면 그 규칙으로 감지한다(견적은 원래 그랬다). FedEx 패널은 `fscPercent` prop 을 받는다. 게이트: `components/__tests__/addOnPanelParity.test.tsx` 가 위 세 경우를 포함해 패널 합계 = 계산기 합계를 단언한다. 패널 행마다 보이는 개별 단가(`getDisplayAmount`)와 FedEx 비표준화물 안내 목록은 아직 패널 자체 계산이다(합계에는 영향 없음).
- ✅ **`manualDomesticCost`·`domesticTruckType` 배선 제거, 파트너 픽업비는 서울발만 청구 (2026-12-21, 로드맵 M0-6).** 두 값은 어느 계산기도 읽지 않았는데, 파트너 API 가 `terms.pickup_cost` 를 바로 이 `manualDomesticCost` 로 넘겨서 **파트너 견적에 픽업비가 한 번도 청구되지 않았다.** 이제 파트너 픽업비는 계산기 화면과 같은 `pickupInSeoulCost` 로 가고, `pickup_required` 가 참이고 `origin.city` 가 서울(`Seoul`·`서울`·`서울특별시`, 대소문자·앞뒤 공백·` City` 무시)일 때만 붙는다 — 픽업은 서울발 서비스이고 다른 지역은 기본 픽업비가 없다(사용자 결정). **금액은 파트너가 보낸 `pickup_cost` 가 아니라 서울 구역표에서 정한다**: `SeoulPickupZone` 이 `origin.address`·`location_note`·`city` 에서 구 이름을 찾아(`마포구`·`Mapo-gu`·`Mapo gu`·`Mapogu`, 반드시 "구"가 붙은 것만 — `강남대로`·`Gangnam-daero` 는 서초구를 지난다) 그 구역 요금을 쓰고, 여러 구가 나오면 그중 가장 싼 구역, 하나도 못 읽으면 **가장 싼 구역**으로 자동 선택한다(사용자 결정). 파트너 응답에는 영어 `pickup` 블록(`PartnerPickup#notice`: `included`·`amount_usd`·`basis`(`district`/`lowest_seoul_rate`)·`district`·`message`·`help_contact`)이 붙는다 — 해외 파트너가 대부분이라 문구는 영어이고, 구를 못 읽었거나 서울발인데 픽업 요청이 없거나 서울 외 지역이 픽업을 요청하면 주소(구 포함)를 보내거나 도움을 요청하도록 안내한다. 도움 연락처는 `Constants::SeoulPickup::HELP_EMAIL`(기본 `info@ksways.co` — 회사 대표 연락처로 일원화, 챗봇 안내와 같은 주소. `PARTNER_SUPPORT_EMAIL` 로 변경). `amount_usd` 는 저장된 견적의 `pickup_in_seoul_cost ÷ exchange_rate` 라 총액과 어긋나지 않는다. 판정·문구는 `app/services/partner_pickup.rb` 한 곳이다. 구역표는 화면 `SEOUL_PICKUP_ZONES`(`options.ts`)와 `Constants::SeoulPickup::ZONES`(`lib/constants/seoul_pickup.rb`) 두 벌이고, `shared/test-fixtures/seoul-pickup-zones.json` 이 둘을 잇는다(`seoulPickupZones.test.ts`·`seoul_pickup_parity_spec.rb`) — 요금을 바꾸면 셋을 함께 고칠 것. 두 필드는 요청 파라미터·범위 검사·입력 저장·시리얼라이저·`types.ts` 에서 뺐다. DB 컬럼(`manual_domestic_cost`·`domestic_truck_type`)은 옛 견적 보존용으로 남아 있지만 더 쓰이지 않는다. 게이트: `partner_quote_input_spec.rb`(서울/서울 외/도시 미기재/`"false"` 문자열/파트너 `pickup_cost` 무시, 실제 계산기로 저장 총액이 구역 요금만큼 늘어나는지), `seoul_pickup_zone_spec.rb`(구 판정 — `Jungnang-gu` ≠ `Jung-gu`, 도로명 오인 방지, 미판정 시 최저가), `partner_pickup_spec.rb`(경우별 영어 안내·도움 연락처, 문구가 ASCII 영어인지).

### Calculation Pipeline

1. **Item Costs** - Packing dimensions (+10/+10/+15cm), volumetric weight (L*W*H / 5000), packing material/labor, manual surge charges (all carriers)
2. **Carrier Costs** - Zone lookup (country -> zone code), `rateTableResolver` selects tables per carrier + Document type (FedEx Document: Envelope ≤0.5kg / Pak ≤2.5kg / IP fallback with warning), shared `lookupCarrierRate()` engine (exact table 0.5-20kg -> range table >20kg -> fallback), FSC% surcharge
3. **Margin** - Dynamic margin via `MarginRuleResolver` (priority-based: P100 per-user flat > P90 per-user weight > P50 nationality > P0 default), **Markup 방식**: `revenue = cost × (1 + margin%)`, rounded up to nearest KRW 100. Admin can manually override at any time. ⚠ 매출 대비 실효 마진율은 명목값보다 낮음 (예: 24% Markup → 실효 마진율 19.35% = margin / revenue). ⚠️ **Admin 은 이 룰 해석을 건너뛰고 0% 에서 시작한다** (2026-09-06) — 아래 「Admin 마진 정책」 참조.
4. **Warnings** - Low margin (<10%), high volumetric weight, surge charges, collect terms (EXW/FOB)

### 입력값 `0` 의 의미 (2026-08-21)

**명시적으로 보낸 0 은 진짜 0 이다. 기본값은 값이 아예 없을 때만 적용된다.** FE·BE 가 같은 규칙을 따라야 화면 견적과 저장 견적이 일치한다.

| 필드 | 0 을 보냈을 때 | 값이 없을 때 |
|---|---|---|
| `fscPercent` | 연료할증료 0원 | 캐리어 기본 FSC (`defaultFscFor`, BE 는 DB FSC 테이블 우선) |
| `marginPercent` | 마진 0% | 15% |
| `exchangeRate` | **422 INVALID_INPUT** (0 은 어떤 해석으로도 무의미) | `DEFAULT_EXCHANGE_RATE` |

- FE 는 `??`, BE 는 `.nil?` 로 읽는다. **Ruby 의 `||` 는 0 이 truthy 라 JS 의 `||` 와 반대로 동작한다** — 이 자리에서 `||` 를 쓰면 안 된다.
- FSC 입력칸(`FinancialSection`)은 **빈칸과 0 을 구분**한다. 빈칸은 캐리어 기본값으로 해석되므로 실수로 칸을 비워도 할증료가 통째로 빠지지 않는다. 표시용 draft 상태를 따로 두는 이유가 이것이다.
- 게이트: 공유 픽스처 `ups_us_fsc_zero_explicit`(양쪽 원 단위 단언) + `spec/services/fsc_zero_semantics_spec.rb` + `FinancialSection.test.tsx`.
- **범위 검증의 단일 출처는 `QuotesController::NUMERIC_INPUT_BOUNDS`** (2026-08-21 신설). 여기 값을 바꾸면 calculate·create·파트너 3경로에 동시 적용된다. ⚠️`"abc".to_f`·`"".to_f` 가 모두 `0.0` 이라 **범위 검사만으로는 문자열이 "유효한 0" 으로 통과한다** — 반드시 `NUMERIC_INPUT_PATTERN` 으로 숫자 여부부터 거를 것. `marginPercent`(계산기가 이미 clamp)와 품목 수(파트너 화물은 100개 초과가 정상)는 **의도적으로 제외**.
- 이력: 2026-08-21 이전 FE 가 `||` 를 써서 `fscPercent: 0` 견적이 **화면 1,355,800 / 저장 1,020,600** 으로 갈렸다. 이미 저장된 견적의 금액은 재계산하지 않는다.

### Admin 마진 정책 · 마진 노출 범위 (2026-09-06)

**Admin 견적의 시작 마진은 무조건 0% 다.** 단일 출처는 `src/pages/quoteDefaults.ts` 의 `ADMIN_DEFAULT_MARGIN_PERCENT = 0` 이고, 초기 로드와 **Reset 이 둘 다** `initialInputFor(isAdmin)` 을 거친다. 마진은 관리자가 지정·조정하는 값이고, 그에 따라 Total Estimate Quote 가 즉시 다시 계산된다.

- ⚠️ **Reset 이 이 규칙을 가장 쉽게 깬다.** 0% 는 `isAdmin` 을 키로 한 effect 가 적용하는데 리셋 시 역할은 바뀌지 않으므로 effect 가 재발화하지 않는다 — `setInput(INITIAL_INPUT)` 로 되돌리면 admin 이 member 기본값 15% 에 앉는다. 반드시 `initialInputFor(isAdmin)` 을 쓰고 `hasManuallyChangedMargin` ref 도 함께 비울 것(안 비우면 member 쪽 룰 자동 해석까지 막힌다).
- Member 는 영향 없다. `INITIAL_INPUT.marginPercent`(15%)와 `MarginRuleResolver` 자동 해석을 그대로 쓴다.
- 저마진 임계값의 단일 출처는 `src/config/business-rules.ts` 의 `LOW_MARGIN_THRESHOLD_PERCENT = 10` · `isLowMargin()` 이다. 계산 경고와 이력 배지가 같은 값을 본다. Ruby 경고는 `Constants::BusinessRules::LOW_MARGIN_THRESHOLD_PERCENT` 사본을 본다 — 바꿀 땐 둘 다.
- 이력 화면의 **Low Margin 배지**는 색만으로 알리지 않는다 — 색은 색각 이상·흑백 출력에서 사라지므로 텍스트 배지를 함께 렌더한다(`QuoteHistoryTableParts.tsx`).

**마진·원가는 Admin 에게만 나간다 — 화면에서 감추는 게 아니라 직렬화에서 뺀다.**

- `QuoteSerializer.summary` / `.detail` 은 `include_margin:` **기본값이 `false`** 다(deny-by-default). 호출부가 `current_user.admin?` 일 때만 켠다 — 새 엔드포인트를 추가하면서 아무것도 안 하면 안전한 쪽으로 떨어진다.
- 빠지는 필드: `marginPercent` · `totalCostAmount` · `profitAmount` · `profitMargin` · `breakdown`.
- 공개 공유 링크(`GET /shared/:token`)는 별도 화이트리스트 `QuoteSerializer.shared` 를 쓴다. 미인증 경로라 **뺄 것을 고르는 방식이 아니라 담을 것을 고르는 방식**이어야 한다 — 필드가 새로 생겨도 자동으로 새지 않는다.
- **export(CSV·xlsx)도 같은 규칙이다.** `QuoteExporter` 의 `include_margin:` 기본값은 `false` — 원가(`Total Cost`)·`Margin %` 열은 admin 에게만 나간다. 2026-10-06 까지 이 경로만 멤버에게 두 열을 내보내고 있었다.
- **견적에 붙이는 고객도 소유권을 검사한다.** create·update 의 `customerId` 는 `customer_assignable?`(멤버=본인 고객, admin=전체)를 통과해야 하고, 없는 id 와 남의 id 는 똑같이 `422 INVALID_CUSTOMER` 로 답한다. 응답의 `customerName` 이 열거 오라클이 되기 때문이다.
- 🔴 **JWT 서명 비밀은 credentials 에서 읽지 않는다.** `config/master.key` 가 공개 저장소에 커밋돼 있었으므로 `credentials.yml.enc` 는 공개된 것으로 본다(2026-10-06 추적 해제·삭제). 서명은 `JwtAuthenticatable.signing_secret` — 프로덕션은 `SECRET_KEY_BASE` 환경변수만 쓰고, 없으면 credentials 로 폴백하지 않고 실패한다.
- **JWT 폐기 목록(jti denylist)은 DB `revoked_tokens` 에 둔다 — `Rails.cache` 금지.** 프로덕션 캐시는 `memory_store`(프로세스 메모리)라 재배포·spin-down 마다 비워져, 2026-10-06 까지 로그아웃·회전된 refresh 토큰이 최대 7일 다시 유효했다. 만료 행은 `RevokedToken.revoke!` 가 지울 때마다 함께 정리한다 — 프로덕션엔 잡 스케줄러가 없어(`SOLID_QUEUE_IN_PUMA` 미설정·워커 없음) `recurring.yml` 이 돌지 않는다. 재시작 내성은 `token_revocation_persistence_spec.rb` 가 `Rails.cache.clear` 로 단언한다.
- ⚠️ 프론트에서 마진 열·배지를 숨기는 것만으로는 부족하다. **응답에 값이 없어야** 개발자도구·공유 링크로도 안 보인다.

### UPS Zone Mapping (Z1-Z10) — per UPS 2026 Service Guide

Z1: SG/TW/MO/CN, Z2: JP/VN, Z3: TH/PH, Z4: AU/IN, Z5: CA/US, Z6: ES/IT/GB/FR, Z7: DK/NO/SE/FI/DE/NL/BE/IE/CH/AT/PT/CZ/PL/HU/RO/BG, Z8: AR/BR/CL/CO/AE/TR/ZA/EG/BH/SA/PK/KW/QA, Z9: IL/JO/LB, Z10: HK/CN-S

Zone mappings are config-driven (`src/config/ups_zones.ts`, `src/config/dhl_zones.ts`, `src/config/fedex_zones.ts`).

⚠️ **폴백 존 없음 (2026-08-19)**: 세 캐리어 모두 존 테이블에 없는 국가는 `determine*Zone`이 `null`을 반환하고 계산기는 `ZoneNotFoundError`를 던진다(백엔드 미러 `Calculators::ZoneNotFoundError` → API `422 ZONE_NOT_FOUND`). UI는 결과 영역 안내 카드 + 비교 카드 "존 미지정" 컬럼 + 국가 드롭다운 접미사로 표시한다. 과거의 Rest-of-World(UPS Z10/DHL Z8)·FedEx J 폴백은 제거됨 — 임의 존으로 견적을 내지 않는다. `*_ZONE_COUNTRIES`(options.ts, 존 필터 UI)는 존 맵에서 파생되므로 존 맵만 수정하면 된다.

⚠️ **비교 카드는 다른 캐리어를 직접 재계산한다** (`CarrierComparisonCard`). 그래서 그 캐리어의 입력을 따로 구해야 한다 — FSC 는 `useFscRates` 의 DB 주간값(상수는 폴백), 할증은 `useSurcharges(캐리어)` 결과. `input.resolvedSurcharges`·`input.fscPercent` 는 **선택된 캐리어 것**이라 그대로 넘기면 안 된다(2026-10-06 까지 상수 FSC + 현재 캐리어 할증으로 계산해 "어느 쪽이 싼가"가 틀렸다). 같은 이유로 `resolvedAddonRates` 도 현재 캐리어 것뿐이라, 2026-12-21(로드맵 M0-3)까지 다른 캐리어 열은 애드온이 하드코딩 폴백으로 계산됐다. 이제 카드가 `useAddonRates` 를 캐리어마다 불러 그 캐리어의 DB 행을 `toQuoteAddonRates`(`quoteAddonRates.ts`, 계산기 폼과 공용)로 넘긴다. DB 행이 없는 캐리어는 빈 목록 → 하드코딩 표로, 그 캐리어 단독 견적과 같다. 게이트: `CarrierComparisonCard.test.tsx` 의 「the other carriers are priced on their own inputs」.

**DHL × CN-S**: DHL 존 시트는 중국을 분할하지 않는다 — CN-S는 CN과 동일한 **Z1** 요율이며 라벨 `Z1/Asia (S.China=CN)`로 표기(2026-08-19 사용자 확인). UPS Z10·FedEx K는 남중국을 별도 존으로 유지.

### FedEx Zone Mapping (letter zones, 2026-07)

FedEx uses letter zone keys `A D E F G H I J K M N O P Q R S T U V W X Y` (e.g. P=Japan, Y=Singapore, F=US/CA/NZ/MX, V=HK, W=CN). Unmapped countries: **no fallback** — ZoneNotFoundError/422 + UI notice (위 참조). Document shipments resolve Envelope (rated ≤0.5kg) → Pak (≤2.5kg) → IP fallback (+warning); Parcel always uses IP.

### FedEx Add-on Services (2026, IPE/IP/IE)

Source: FedEx "추가 서비스 요금 및 기타 정보 — 대한민국" (KR_20251119_102313). Config `src/config/fedex_addons.ts` ↔ backend `app/services/calculators/fedex_addon.rb` — **동일 값 유지 필수**.

Two rules are FedEx-specific and easy to get wrong:

- **Highest-only** — 한 패키지가 비표준화물 기준(용적/중량/패키징 35,600 · 특대형 86,000 · 미허가 378,200) 2종 이상에 해당하면 **가장 높은 금액 하나만** 부과된다. 합산하면 최대 4배 과대견적.
- **최소 청구 중량 18kg** — 추가 취급 요금–용적 기준에 해당하는 패키지는 18kg 미만으로 청구되지 않는다. 부가요금이 정액이므로 이 규칙은 **base 요율 조회**에 작용한다(`getFedexMinChargeableWeight` → `billableWeight`).

**범위 밖**: Freight(IPF/IEF) 요금, 계약 기반 프리미엄(M&I·Priority Alert·ODC), 지역 그룹 기반 OPA/ODA(그룹 A/B/C 국가 목록이 원문에 없음), 제3자 청구 2.5%(과금 기준이 declared value 가 아니라 총 운임이라 `calcAddonFee` 경로와 맞지 않음).

⚠️ **DB 요율(`resolvedAddonRates`)은 all-or-nothing 이다.** FEDEX 행이 하나라도 있으면 **DB 만** 쓰고 하드코딩 표로 폴백하지 않는다 — 프론트·백엔드 모두 동일. 따라서 **시드는 18행 전부 적용해야 한다.** 일부만 넣으면 빠진 코드가 조용히 미청구된다. (UPS/DHL 에서 물려받은 의미이며 양쪽이 같게 동작하도록 맞춰 둠)

✅ **UPS·DHL·FedEx 애드온 모두 백엔드에 미러됨** (2026-08-17, `calculators/ups_addon.rb`·`dhl_addon.rb`·`fedex_addon.rb`) — 저장 견적이 화면과 원 단위로 일치한다. parity fixture 는 `expected` 블록으로 양쪽을 원 단위 단언한다 — **개수는 여기 적지 않는다**(`shared/test-fixtures/calculation-parity.json` 의 `fixtures` 를 볼 것. 이 줄에 박혀 있던 "23건"은 실제 24건과 어긋나 있었다). UPS SGF(급증수수료)는 FE 와 같은 **애드온 버킷**에 있다(구 `UpsSurgeFee` 서비스의 surge 버킷 방식·2권역 구요율은 제거됨). 이 전환 이전에 저장된 UPS/DHL 견적의 금액은 재계산되지 않는다.

### UPS Surge Fee (2026-03-15~)

- Israel (IL): KRW 4,722/kg + FSC
- Middle East (AF/BH/BD/EG/IQ/JO/KW/LB/NP/OM/PK/QA/SA/LK/AE): KRW 2,004/kg + FSC
- Auto-detected in `ups_addons.ts` → applied as UPS Add-on (code: SGF)
- Backend: `calculators/ups_addon.rb` 의 `SURGE_REGIONS` — 전용 `ups_surge_fee.rb` 는 **없다**(애드온 버킷으로 흡수됨)

### EAS/RAS Auto-Detection

- 86 countries, 39,876 zip ranges in `public/data/ups_eas_data.json` (lazy-loaded)
- Binary search O(log n) in `src/config/ups_eas_lookup.ts`
- Detects EAS (Extended), RAS (Remote), DAS (Delivery) surcharges by postal code
- Shows auto-detect banner in UpsAddOnPanel with one-click apply

### Incoterm Policy

Express shipments (UPS/DHL/FedEx) → **DAP only** (no exceptions). AI chatbot enforces this in responses.

## Dashboard Widgets

### ExchangeRateWidget

- **API**: `open.er-api.com/v6/latest/KRW` (free tier, 1500 req/month, daily updates)
- **Currencies**: USD, EUR, JPY, CNY, GBP, SGD
- **Rate inversion**: API returns KRW→foreign (e.g., USD: 0.000701), code inverts to "1 USD = X KRW"
- **localStorage caching**: Previous rates stored under `exchange_rates_prev` key for real change calculation
- **Polling**: `useExchangeRates` hook - 5min interval, 6min stale threshold, 30s stale check tick
- **Auto-refresh**: `visibilitychange` + `online` event listeners trigger `refreshIfStale()`
- **Live indicator**: Green pulse (fresh) / gray dot (stale) in widget header

### ExchangeRateCalculatorWidget

- Quick currency conversion calculator on the dashboard sidebar

### WeatherWidget

- **API**: Open-Meteo (no API key required)
- **Coverage**: 47 global ports & airports
- **Hook**: `usePortWeather` with paginated carousel (8 ports per page)

### JetFuelWidget

- **API**: US Energy Information Administration (EIA) via `VITE_EIA_API_KEY`
- **Dashboard**: Real-time USGC Jet Fuel spot prices and trend chart

### NoticeWidget

- NoticeWidget dynamically fetches real-time logistics news via a Vite proxy / edge function pulling from RSS feeds.

### Admin Widgets (visible at /admin only)

- **FscRateWidget**: DB(`fsc_rates`) 요율을 표시하고 관리자가 UPS/DHL/FedEx 를 직접 편집·저장한다(연필 → 입력 → 체크). 저장은 캐리어당 `POST /api/v1/fsc/update` 로 나가고, 캐리어 공식 확인 링크를 함께 둔다.
  - ⚠️ **부분 저장 실패를 뭉뚱그리지 말 것** (`fsc/useFscRateEdit.ts`). 저장된 캐리어 / 응답을 못 받아 **반영 여부가 불확실한** 캐리어 / **아예 시도되지 않은** 캐리어는 서로 다른 상태이고, 각각 다르게 알려야 관리자가 무엇을 다시 해야 할지 안다. 요청이 던져진 캐리어를 "이전 값 그대로"라고 단언하면 거짓말이 된다.
  - ⚠️ 실패 후 판단 근거는 입력칸 아래 **`현재 DB`** 값이다. 재조회 중이거나 재조회가 실패했으면 **직전 값을 현재 DB 인 것처럼 보여주지 말 것** — `확인 중…` / `읽지 못했습니다` 로 구분한다.
- **TargetMarginRulesWidget**: DB-driven margin rule CRUD, priority-based grouping (P100/P90/P50/P0), inline add/edit, soft delete
- **SurchargeManagementWidget**: Carrier-specific surcharge CRUD (split into SurchargeForm, SurchargeTable, SurchargeCarrierLinks, SurchargeNotice sub-components)
- **CustomerManagement**: Customer CRUD with quote count badges
- **UserManagementWidget**: User role/company/nationality/network management
- **RateTableViewer**: Read-only carrier rate table viewer
- **AuditLogViewer**: All admin actions audit trail with search/filter

## External APIs

| API             | Endpoint                                | Purpose                                          |
| --------------- | --------------------------------------- | ------------------------------------------------ |
| Rails Backend   | `VITE_API_URL` (default localhost:3000) | Quote CRUD, persistence, **JWT 인증** (`/api/v1/auth/login`, `/me`, httpOnly `bl_session` cookie) |
| open.er-api.com | `/v6/latest/KRW`                        | Exchange rates (KRW base)                        |
| Open-Meteo      | `api.open-meteo.com/v1/forecast`        | Port/airport weather                             |
| US EIA API      | `api.eia.gov/v2/petroleum/pri/spt/data` | USGC Jet Fuel prices                             |
| Slack Webhook   | `/api/v1/notifications/slack`           | Member quote save alerts                         |

> 인증은 **Rails JWT** 가 단일 진실. dead `VITE_SUPABASE_*` 는 `supabase-config-cleanup` 사이클에서 제거됨 (`.env.example` / `vite-env.d.ts` / README).

## i18n System

- **Languages**: `en | ko` (defined in `src/i18n/translations.ts`). `ja`·`cn` 은 2026-12 에 제거했다(#170) — 저장소에 남은 옛 `smartQuoteLanguage` 값(`ja`·`cn`)은 `isLanguage` 를 통과하지 못해 영어로 시작한다.
- **Hook**: `useLanguage()` from `LanguageContext` returns `{ language, setLanguage, t }`
- **Persistence**: localStorage key `smartQuoteLanguage`
- **Usage**: `t('key.name')` in all components
- **Host default**: `bridgelogis.com` 및 하위 도메인은 방문 시 영어로 초기화한다. 그 밖의 호스트는 저장 언어를 읽고, 저장값이 없으면 영어로 시작한다.

✅ **로케일 키 정합은 테스트가 강제한다** (2026-10-04, #133). `src/i18n/__tests__/localeParity.test.ts` 가 `ko` 의 키 집합이 `en` 과 **정확히 같은지**, `{placeholder}` 가 보존되는지, 값이 비어 있지 않은지를 단언한다(빈 값 예외는 `MAY_BE_EMPTY` 에만). 이 테스트 전에는 `t()` 가 없는 키를 **영어로 조용히 폴백**해서 ko·ja·cn 이 실제로 갈라져 있었고 아무것도 실패하지 않았다 — 키를 추가하면 `en`·`ko` JSON 을 함께 고칠 것. 화면 단위 키 목록은 `historyKeys.test.ts`(#132) 처럼 따로 고정할 수 있다.

**파트너가 처음 보는 공개 화면은 영어로 고정한다** (#134·#135). `EnglishOnly` 래퍼(`LanguageContext.tsx`)가 `/`·`/login`·`/signup`·`/auth/verify` 를 감싸 컨텍스트만 `en` 으로 바꾼다 — **저장된 언어 설정은 건드리지 않으므로** 로그인 후에는 원래 언어로 돌아간다. 라우트 배선은 `LanguageContext.test.tsx` 가 실제 `App` 을 렌더해 검증한다. 새 공개 라우트를 추가하면 감쌀지 판단할 것.

## API Endpoints

```
POST   /api/v1/quotes/calculate  # Stateless calculation. 관리자=전체 응답·marginPercent 적용 / 그 외(비로그인·무효 토큰·멤버)=allowlist 응답(PublicQuoteResponse), marginPercent 무시하고 서버 마진 사용(비로그인·무효 토큰=신원 없는 룰, 로그인 멤버=본인 룰·청구중량 — 저장과 같은 가격), appliedFscPercent 포함. 무효 토큰도 401 이 아니라 공개 형태
POST   /api/v1/quotes            # Calculate + save. 관리자만 요청의 marginPercent 를 쓴다. 그 외는 서버가 margin_rules 로 정한다(본인 email·nationality·청구중량 — 계산기 화면의 resolve 와 같은 룰). 2026-11-19 이전엔 API 로 0% 저장(원가 견적)이 가능했다
GET    /api/v1/quotes            # List (page, per_page, q, destination_country, date_from, date_to, status)
GET    /api/v1/quotes/:id        # Detail
PATCH  /api/v1/quotes/:id        # Update status/notes/customer
DELETE /api/v1/quotes/:id        # Delete
GET    /api/v1/quotes/export     # CSV download

# Partner Quote API (X-API-Key auth, NOT user JWT)
POST   /api/v1/quote_api/quotes  # Partner-facing calculate + save.
                                 # Margin resolved server-side from margin_rules against
                                 # PartnerApiKey#margin_identity — caller-supplied
                                 # margin_percent is not permitted. Response is USD total
                                 # only (no breakdown/margin). Throttled 30/min + 500/day
                                 # per key. Keys: bin/rails partner_api_keys:issue[...]
                                 # Pickup is charged only with pickup_required and a Seoul
                                 # origin.city, at the Seoul zone fee for the district in
                                 # origin.address/location_note (cheapest zone if none is
                                 # found). A partner's terms.pickup_cost is ignored. The
                                 # response's "pickup" block explains this in English and
                                 # gives a help contact when the address is missing.

# Authentication
POST   /api/v1/auth/login        # JWT Login
POST   /api/v1/auth/register     # Account creation
PUT    /api/v1/auth/password     # Change Password

# Admin Configuration
GET    /api/v1/fsc/rates         # View Fuel Surcharges (UPS/DHL/FEDEX)
POST   /api/v1/fsc/update        # Update global FSC% rates
GET    /api/v1/margin_rules          # List all rules
POST   /api/v1/margin_rules          # Create rule
PUT    /api/v1/margin_rules/:id      # Update rule
DELETE /api/v1/margin_rules/:id      # Soft delete rule
GET    /api/v1/margin_rules/resolve  # Resolve margin
CRUD   /api/v1/surcharges            # Surcharge management
CRUD   /api/v1/addon_rates           # Add-on rate management
CRUD   /api/v1/customers             # Customer management
GET    /api/v1/users                 # User list/management
GET    /api/v1/audit_logs            # Audit log viewer

# Notifications
POST   /api/v1/notifications/slack   # Slack webhook proxy
```

## Configuration

- **Path alias**: `@/` -> `src/` (both vite.config.ts and tsconfig.json)
- **Tailwind**: BridgeLogis brand palette (`brand-blue-*`, `cyan-*`, `navy`, `deep-blue`, `gold`) + Semantic (`success/warning/destructive/info`), class-based dark mode. Phase 2 완료 후 레거시 `jways-*`/`accent-*` 제거.
- **Environment**: `VITE_API_URL`, `VITE_EIA_API_KEY`, `VITE_SENTRY_DSN`, `VITE_INTERCOM_APP_ID`, `VITE_GOOGLE_MAPS_API_KEY`
- **Tariff sync**: `src/config/*_tariff.ts` 와 백엔드 `lib/constants/*_tariff.rb` 는 항상 같아야 하며, `shared/tariff-snapshots/tariffs.json` 이 둘을 잇는 게이트다 — `tariffParity.test.ts` 와 `spec/lib/tariff_snapshot_parity_spec.rb` 가 **모든 셀**을 단언하므로 한쪽 셀 하나만 고쳐도 CI 가 죽는다.
  - **갱신은 순서가 있다**: `.rb` 수정 → `bin/rails tariff:snapshot` → `.ts` 미러링. 스냅샷을 건너뛰면 게이트가 옛 값을 들고 있어 양쪽 다 빨개진다
  - ⚠️ **100셀짜리 표를 손으로 옮기지 말 것.** PDF 에서 파싱해 `.rb`·`.ts` 를 **같은 결과로 생성**하고, 존·중량 구조가 기존 표와 다르면 멈추게 한다. 타이핑은 고객에게 틀린 금액이 나가는 경로를 셀 수만큼 만든다
  - ⚠️ **요율 테스트의 기대값 리터럴을 상수 참조로 "정리"하지 말 것**(`rateTableResolver.test.ts` · `rate_table_resolver_spec.rb`). 리터럴이라야 요율이 바뀔 때 RED 가 되어 사람이 캐리어 시트와 재확인한다 — 2026-09-08 UPS Document 교체를 실제로 이 리터럴이 잡았다. 같은 파일의 DHL 단언은 `DHL_DOC_EXACT_RATES.Z1[1]` 을 **참조**해서 표가 틀리게 바뀌어도 통과한다
  - **UPS Document 요율표는 smart-quote-emax 와 의도적으로 다르다**(2026-09-08 확인, #113). emax 가 2026-08-03 에 이 표를 복사해 갔고 이후 main 만 새 시트로 교체됐다 — 다르다고 맞추지 말 것
- **Market defaults**: `DEFAULT_EXCHANGE_RATE` (적용 기준환율 — 산출 방식은 아래 **Exchange rate policy**) 과 캐리어별 `DEFAULT_FSC_PERCENT*` 는 `src/config/rates.ts` 에 있다. **현재 수치는 여기 옮겨 적지 않는다** — 매주 바뀌어서 문서가 곧 stale 해진다(실제로 2026-08-25 까지 UPS 45.50·DHL 48.00·FedEx 39.75 라는 넉 달 묵은 값이 이 줄에 남아 있었다). 값이 필요하면 파일을 볼 것.
- **FSC 업데이트 주기**: UPS/DHL/FedEx 모두 매주 월요일.
  - **평시 갱신은 Admin FSC 위젯(DB)만으로 끝난다** — 배포 불필요. 2026-08-24부터 계산기가 `useCarrierFscDefault` 로 DB 요율을 기본값으로 읽는다(백엔드는 이전부터 DB 우선). 그 전까지는 위젯 값이 견적에 반영되지 않아 관리자가 올려도 지난주 요율로 견적이 나갔다.
  - 코드 상수(`src/config/rates.ts` + `smart-quote-api/lib/constants/rates.rb` + `src/config/fsc-history.ts`)는 **DB 조회 실패·요청 대기 중 폴백**이자 이력 차트 시드다. 세 파일은 항상 같은 값으로 함께 수정하며, `fsc-history.test.ts` 가 시드↔상수 정합을 강제한다(부분 갱신 시 RED).
  - ⚠️ 사용자가 FSC 칸에 직접 입력한 값은 DB 응답이 늦게 와도 덮이지 않는다. 캐리어를 바꾸면 새 캐리어 기본값으로 초기화된다.
- **Exchange rate policy** (2026-09-02 정책 변경): Live API 자동세팅 비활성화. **부르는 숫자를 반올림 없이 그대로 적용한다** — `/fx-update 1300` 이면 적용 환율이 1300 이다. 50원 단위 제약이 없어 1325·1337 도 그대로 들어간다.
  - ⚠️ **입력값이 곧 마진이다.** 견적 USD = `KRW ÷ 환율` 이라 환율을 낮게 잡으면 USD 견적이 높아져 안전 버퍼가 된다 — 버퍼를 얼마나 둘지는 **숫자를 부르는 쪽의 판단**이고 스크립트는 아무것도 더하거나 빼지 않는다. 송금환율을 그대로 넣으면 버퍼는 0 이다.
  - 구 정책 `floor(송금환율/50)×50`(2026-08-25~09-02)은 **버퍼가 시장 위치에 따라 1원~49원으로 들쭉날쭉**해서 폐기했다(1401 → 1400 이면 버퍼 1원). `--market` 플래그로만 남아 있고 명시할 때만 동작한다.
  - 갱신은 **`/fx-update` 스킬**이 한다(`~/.claude/skills/fx-update/`). main+emax 를 같은 값으로 동시 처리하고, 저장소당 `src/config/rates.ts` + `smart-quote-api/lib/constants/rates.rb` 2파일을 쓴 뒤 재읽기로 검증한다.
  - ⚠️ **FSC 와 달리 DB·Admin 위젯이 없다. 상수뿐이라 반드시 배포해야 반영된다.** TS↔RB 를 교차 검증하는 게 없어 한쪽만 고치면 조용히 어긋난다 — `fx-apply.py --check` 가 유일한 감지 장치다.
  - ✅ **대시보드가 이탈을 경고한다**(2026-08-25). `ExchangeRateWidget` 이 `evaluateFxDrift`(`src/features/dashboard/lib/fxDrift.ts`)로 시장 USD/KRW 를 적용값과 비교해, 버킷을 벗어나면 🔴 재검토·경계 15원 이내면 ⚠️ 근접 배너를 띄운다. **이게 없던 동안 smart-quote-emax 가 1450 으로 5개월 방치됐다** — 위젯은 시장을 계속 보는데 상수는 사람이 갱신해야만 움직여서, 둘을 잇는 게 없으면 stale 이 화면에 안 보인다.
  - ⚠️ 임계값이 15원인 이유: **위젯은 시장(중간)환율이고 정책 입력은 송금환율이라 둘이 다른 숫자다.** TT 스프레드가 ~1%(약 14원)까지 가므로 그 폭에 맞췄다. 송금환율이 더 높아 시장만 보면 상승 이탈을 늦게 잡는데, 밴드가 그 지연을 메운다. 조정은 `FX_NEAR_BAND` 상수 하나.
  - ⚠️ **위젯 테스트에서 `DEFAULT_EXCHANGE_RATE` 실값을 읽지 말 것.** `vi.hoisted` + `@/config/rates` 부분 mock 으로 고정한다 — 안 그러면 `/fx-update` 가 값을 바꾸는 주에 무관한 테스트가 깨진다. 그 mock 은 실제 상수와 값이 같으면 무력해도 통과하므로, 다른 값 주입으로 RED 를 확인해야 유효성이 증명된다.
- **Error tracking**: Sentry (`@sentry/browser`) integrated across all catch blocks

## Testing

- **Frontend**: Vitest + @testing-library/react, jsdom environment, setup in `src/test/setup.ts`
  - Tests use `vitest/globals` (no imports needed for `describe`, `it`, `expect`)
  - 전체 실행은 `npx vitest run`, 커버리지는 `npm run test:coverage`, E2E는 `npm run test:e2e`
  - ⚠️ 테스트 **개수를 문서에 적지 않는다** — 커밋마다 바뀌어 반드시 stale 해진다. 실제로 이 줄에 박혀 있던 수치가 2026-08 기준 260 여 건 어긋나 있었다. 개수가 필요하면 위 명령을 돌릴 것
  - ⚠️ **큰 목록에 `getAllByRole` 을 쓰지 말 것.** 역할 질의는 문서의 모든 요소에 ARIA role 계산과 접근성 가시성 검사를 돌아, 206개 `<option>` 기준 **400ms~2.6초로 6배 요동**한다(같은 결과를 주는 `querySelectorAll` 은 0.5ms). 이게 `RouteSection.test.tsx` 를 5초 기본 타임아웃으로 산발 실패시켰고, **단독 실행과 CI 에서는 재현되지 않아** 오래 방치됐다(#112). 대상을 좁힌 DOM 질의를 쓰고, 위치로 잡을 땐 개수 가드를 붙여 마크업이 바뀌면 조용히 엉뚱한 요소를 검사하지 않게 할 것
  - ⚠️ **비결정 실패는 한 번의 green/red 로 판정하지 말 것.** 같은 트리에서 실패→실패→통과가 나온다. 원인 귀속은 **HEAD 를 반복 실행**해 거기서도 실패하는지로 가른다(#112 에서 이 방법으로 "내 변경 탓"이라는 오판을 정정했다)
- **Backend**: RSpec + FactoryBot + Shoulda Matchers, factories in `spec/factories/`
  - `UpsCost`·`DhlCost`·`FedexCost` 는 `spec/services/calculators/carrier_cost_spec.rb` 하나가 함께 검사한다(요율 조회 엔진이 세 파일에 복붙돼 있어 같은 단언을 세 캐리어에 돌린다)

## Deployment

- **Frontend**: Vercel **goodman-ksways** 팀 — 구 goodman-jways 에서 개명됨 (production: `bridgelogis.com` / `smart-quote-main.vercel.app`) — `origin/main` push 시 **자동배포** (2026-06-13 Git Disconnect→Reconnect 로 webhook 복구; org 이전 jlinsights→goodmangls 때 끊겼었음)
  - 수동 배포(필요 시): `vercel --prod --scope goodman-ksways --yes` (repo 루트). `.vercel` 링크 stale 시 `vercel link --yes --scope goodman-ksways --project smart-quote-main`
  - ⚠️ Vercel **MCP(jlinsights 토큰)는 이 프로젝트 접근 불가** — `vercel` CLI(jlinsights 계정, goodman-ksways 스코프)로만. GitHub Deployments API도 이 팀 배포를 못 봄 → 배포 상태는 `vercel ls smart-quote-main --scope goodman-ksways --prod` 로 확인
- **Backend**: Render.com (Singapore region, PostgreSQL) — `render.yaml` `rootDir: smart-quote-api` monorepo 모드 (migrated 2026-05-04)
  - ⚠️ **자동배포 이력**: org 이전(jlinsights→goodmangls) 후 Render 가 구 repo 에 연결된 채 방치돼 **자동·수동배포가 모두 헛돌았음** (그 사이 백엔드 변경은 프로덕션 미반영). 2026-08-17 goodmangls/smart-quote 로 재연결했지만 push 자동배포는 계속 미발화였고, **2026-09-06 배포 로그에서 원인을 확인했다 — `we don't have access to your repo`. goodmangls org 에 Render GitHub App 이 설치돼 있지 않았다**(`gh api /orgs/goodmangls/installations` 응답에 `render` 없음). App 설치 후 `render (all)` 로 확인됨. ✅ **2026-09-07 첫 백엔드 변경에서 자동배포 발화를 실측했다** — 머지 5초 뒤 배포 시작, 1분 36초 뒤 success. **Manual Deploy 상시 필요는 해소됐다.**
  - **발화 확인법**: Render GitHub App 이 **GitHub Deployment 를 만든다.** `gh api "repos/goodmangls/smart-quote/deployments?sha=$(git rev-parse HEAD)"` 에서 `environment` 가 `main - smart-quote-api` 인 항목이 Render 이고, `deployments/<id>/statuses` 의 `target_url` 이 `dashboard.render.com` 이면 확정이다
  - ⚠️ **`smart-quote-api/` 아래 파일이 바뀌어야 트리거된다**(`render.yaml` 의 `rootDir`). 프론트만 바뀐 머지가 Render 를 안 건드리는 건 정상이지 고장이 아니다 — 2026-09-06 문서 커밋이 그래서 이 검증에 쓸 수 없었다
  - ⚠️ Manual Deploy 를 눌러도 **같은 커밋을 다시 배포**하는 경우가 있으니 배포 대상 커밋을 확인할 것
- **Config**: `render.yaml` (repo root) for backend infrastructure; `healthCheckPath: /up` for zero-downtime deploys
- **Seed**: After backend deploy, run `rails runner db/seeds/addon_rates.rb` in Render Shell for new add-on rates
- **Slack 알림**: 웹훅 URL 은 **Render 의 `SLACK_WEBHOOK_URL` 에만** 둔다. 없으면 `POST /api/v1/notifications/slack` 이 503 `SLACK_NOT_CONFIGURED` 를 돌려주고 프론트가 Sentry 로 올린다.
  - ⚠️ **2026-10-02 까지 이 엔드포인트는 존재하지 않았다.** 프론트는 출시 이래 매 멤버 저장마다 호출했지만 404 를 "best-effort" 로 삼켜 알림이 한 번도 안 갔다. 그동안 웹훅은 Vercel 의 `VITE_SLACK_WEBHOOK_URL` 에 있었는데, `VITE_` 변수는 코드가 참조하는 순간 공개 번들에 박힌다 — 같은 날 삭제했다.
  - 서버가 메시지를 만든다. 클라이언트는 `referenceNo` 만 보내고, 백엔드가 **본인 소유 견적**을 찾아 DB 값으로 문구를 짓는다. 클라이언트 문자열을 그대로 넘기면 로그인 사용자 누구나 회사 채널에 `<!channel>` 을 포함한 임의 문구를 쏠 수 있다. 메시지에 들어가는 **문자열 필드는 전부**(이름·회사·캐리어·목적지·참조번호) `SlackNotifier.escape` 로 `&`·`<`·`>` 를 이스케이프한다.
  - ⚠️ **"DB 값이니 안전하다"는 틀렸다.** DB 값도 원래 사용자 입력이다. 2026-10-03 리뷰에서 실증: 계산기가 모르는 캐리어를 UPS 요율로 계산하고 값은 그대로 저장해서, `overseasCarrier: "<!channel>"`(정확히 10자 = 컬럼 한도)로 저장한 견적이 알림에 `Carrier: <!channel>` 을 실었다. 지금은 두 겹으로 막는다 — `Quote::VALID_CARRIERS`(UPS·DHL·FEDEX) 모델 검증이 저장을 422 로 거부하고, 검증 이전에 저장된 행에 대비해 알림 쪽도 이스케이프한다. 한 겹만 남기지 말 것.
  - 견적당 1회(`Rails.cache`, 1일). 캐시가 `memory_store` 라 **프로세스별** 이므로 엄밀한 보장은 아니다 — 재전송은 rack-attack 10/분/IP 가 상한.

## Design System (DESIGN.md)

**UI 작업 시 루트 `PRODUCT.md`(제품 사실) → `DESIGN.md`(시각 규칙) 순서로 먼저 참조한다.** (2026-11-30, v2.0.0 에서 `docs/02-design/` → 루트로 이동)

- BridgeLogis 브랜드 토큰·Semantic 토큰의 단일 진실 공급원(SSOT). 공식 DESIGN.md 형식 — 프런트매터 토큰 + 8개 표준 절(Overview·Colors·Typography·Layout·Elevation & Depth·Shapes·Components·Do's and Don'ts)
- YAML 프론트매터 = 기계 참조용 토큰 (`{colors.brand-blue}`, `{typography.label}`, `{rounded.xl}` 등). Impeccable 사이드카 `.impeccable/design.json` 은 이 문서에서 생성한다
- 코드 주석의 `DESIGN.md §8.x`·`§9`·`§10`·`§11` 은 v1.x 절 번호이고, v2 의 절 제목에 그대로 남아 있다 — 번호를 지우거나 재배정하지 말 것
- 레거시 `jways-*`/`accent-*` 와 Tailwind 기본 `blue-*`/`sky-*`/`purple-*`/`indigo-*`/`violet-*`/`pink-*` **사용 금지**. 아직 남은 이탈은 DESIGN.md "알려진 이탈" 목록 참조
- 토큰이 없으면 임의 값을 만들지 말고 DESIGN.md 를 먼저 수정한다
- 차트·SVG 등 HEX 직접 사용 영역은 `src/lib/chartColors.ts` 의 `CHART_COLORS` 상수만 사용
- Feature 단위 design 문서(`docs/02-design/features/*.design.md`)는 DESIGN.md 토큰을 참조
- 화면 목업 아트보드는 `design/` 에 있다(`*.dc.html` + `canvas.json`). ⚠️ 시드된 `design/*.html` 은 `seed-canvas.mjs` 가 원본에서 다시 찍어내는 **2.4MB 생성물**이라 `.gitignore` 로 제외돼 있다 — 수정은 항상 원본을 고쳐 재시드한다

### 공통 반응형 점 배경

- `src/components/ui/InteractiveDotGrid.tsx` 를 재사용한다. 랜딩 상단, `AuthLayout`, `WelcomeBanner`, `CalculatorActionBar`, 가이드 제목, 공유 견적 바깥면에 적용한다. 상세 시각 규칙은 DESIGN.md §8.10 참조.
- 기본 `tone='adaptive'` 는 라이트/다크 토큰에 맞춘다. 항상 navy인 브랜드 패널·환영 배너는 `tone='navy'`, 폼·툴바·문서 주변은 `subtle` 을 사용한다. 긴 공유 견적은 `maxHeight` 로 캔버스 영역을 제한한다.
- 부모는 `relative`/`sticky` 등 위치 기준을 제공하고 내용은 `relative` 로 배경 위에 둔다. 입력 필드·데이터 카드·견적 본문의 불투명 면을 유지한다. 장식의 `aria-hidden`, `pointer-events-none`, `print:hidden` 을 유지한다.
- 터치·동작 줄이기·SSR·Canvas 미지원은 정적 CSS 격자를 사용한다. 점이 안정되면 RAF를 종료하고, 화면 밖·숨긴 탭에서는 중지한다. 좌표·크기·가시성은 부모 전체가 아닌 실제 배경 영역으로 계산한다.
- 변경 시 `src/components/ui/__tests__/InteractiveDotGrid.test.tsx` 와 영향받는 페이지 테스트를 실행하고 `npm run lint` · `npm run build` 로 검사한다. 브라우저에서는 양 테마, 모바일, 동작 줄이기와 입력·클릭 동작을 확인한다. API fixture를 사용한 화면 검증은 실제 백엔드 인증 E2E 통과로 기록하지 않는다.

## User Guides

When adding, modifying, or removing user-facing features, **always update the corresponding User Guide**:

- **Admin Guide**: `docs/USER_GUIDE_ADMIN.md` — Admin-only features (margin rules, FSC, surcharges, user/customer management, audit log)
- **Member Guide**: `docs/USER_GUIDE_MEMBER.md` — Member features (dashboard, quote calculator, history, PDF)

Update the "Last Updated" date and version in the guide header when making changes.

## 계획 문서 — 체크박스는 진행 상태가 아니다

🔴 **`docs/superpowers/plans/` 의 미완 체크박스를 "남은 일"로 읽지 말 것.** 작업이 끝나도 아무도 돌아가서 체크하지 않는다.

두 파일이 실제로 이 함정이었다(2026-09-14 해소). 체크박스 **129개가 전부 미완**인 채, 상단에 이런 실행 지시까지 달고 있었다:

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development … to implement this plan task-by-task.

- `2026-05-04-fsc-sync-tool` — **대체됨.** 만들려던 CLI `tools/fsc-sync` 는 끝내 안 만들어졌고, 같은 일을 개인 스킬 `/fsc-update`(`fsc-apply.py`)가 두 저장소에 동시 적용한다
- `2026-05-10-quote-history-fr04-fr07` — **이미 구현됨.** 완료 보고서가 `docs/04-report/features/` 에 있고 `by_amount_range` scope·xlsx 경로가 코드에 실재한다

둘 다 **정지 헤더**를 달아 뒀다. 새 계획을 실행하기 전에 그 헤더부터 볼 것.

⚠️ **계획 파일을 `docs/archive/` 로 옮기지 말 것.** 완료 보고서가 계획 경로를 직접 링크하고 있어 이동하면 깨진다 — 제자리에 헤더를 다는 이유다.

## 문서에 개수를 적지 않는다

숫자는 반드시 썩고, 대개 두 군데 이상에 중복돼 조용히 갈라진다. 이 파일에서 실제로 썩은 것들:

| 적혀 있던 값 | 실제 | 발견 |
|---|---|---|
| UPS 45.50 · DHL 48.00 · FedEx 39.75 (FSC) | 매주 바뀜 | 넉 달 묵음 |
| parity fixture "23건" | 24건 | 2026-09-14 |
| 테스트 개수 | — | 2026-08 기준 260여 건 어긋남 |

개수가 필요하면 **출처를 가리킨다**: 요율은 `src/config/rates.ts`, fixture 는 `shared/test-fixtures/calculation-parity.json`, 테스트 수는 `npx vitest run`. 여기 남아도 되는 숫자는 **설정 파일이 강제하는 정책값**(존 이름, 18행 all-or-nothing 같은 불변 규칙)뿐이다.

⚠️ **썩는 건 숫자만이 아니다 — 파일 이름도 썩는다.** 2026-09-19 에 위 Monorepo Structure 가 존재하지 않는 백엔드 파일을 가리키고 있었다: `surge_cost.rb`(실제는 `app/services/surcharge_resolver.rb`, 디렉토리부터 다름) · `ups_surge_fee.rb`(`ups_addon.rb` 로 흡수됨) · `domestic_cost.rb`(애초에 없음). 동시에 실재하는 `ups_addon.rb`·`dhl_addon.rb`·`carrier_addon_support.rb`·`zone_not_found_error.rb` 는 목록에 빠져 있었다. **구조 블록을 고칠 때는 `ls` 와 대조할 것** — 에이전트는 이 목록을 읽고 없는 파일을 찾으러 간다.

## CLAUDE.md ↔ AGENTS.md 동기화

두 파일은 1·3·5행(제목·대상 독자·상호참조)만 다르고 **나머지는 한 글자도 달라선 안 된다.**

⚠️ 2026-09-14 에 실제로 갈라져 있었다 — 400행과 409~412행이 **같은 사실을 각자 다른 문장으로** 쓰고 있었다(내용 손실은 아니었지만, 한쪽에만 있는 근거가 생겼다). 검사법:

```bash
diff <(tail -n +6 CLAUDE.md) <(tail -n +6 AGENTS.md)   # 출력이 비어야 정상
```

## Commit Messages

Always record a one-line Korean description with emoji in `.commit_message.txt` after code changes.

⚠️ **이 파일은 최근 50 커밋 전부에 등장한다**(모든 커밋이 통째로 덮어쓴다). 브랜치가 둘 이상이면 충돌이 구조적으로 필연이고, 2026-09-14 하루에만 세 번 났다. `.gitattributes` 의 `merge=ours` 는 **부분 해결뿐**이다 — 커스텀 merge driver 는 로컬 `.git/config` 에 정의되고 `.gitattributes` 는 이름만 가리키므로 **GitHub 이 계산하는 PR 충돌 상태는 그대로**다. 충돌이 나면 `git merge origin/main` 후 `--ours` 로 푼다.
