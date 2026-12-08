---
name: BridgeLogis
description: Express freight quoting workspace — precise rates on a calm navy desk.
colors:
  navy: "#0A1628"
  deep-blue: "#152347"
  brand-blue: "#1D6FD1"
  brand-blue-50: "#eef5fd"
  brand-blue-100: "#d5e7fa"
  brand-blue-300: "#7fb7ee"
  brand-blue-600: "#1759a7"
  brand-blue-700: "#11437d"
  cyan: "#00B4D8"
  cyan-50: "#e6f9fd"
  cyan-300: "#66daf3"
  cyan-700: "#006c82"
  gold: "#E8A838"
  gold-100: "#fbecd0"
  gold-400: "#efb344"
  gold-700: "#8b6522"
  success: "#10b981"
  success-100: "#d1fae5"
  success-800: "#065f46"
  warning: "#f59e0b"
  warning-50: "#fffbeb"
  warning-800: "#92400e"
  destructive: "#ef4444"
  destructive-600: "#dc2626"
  info: "#1D6FD1"
  white: "#ffffff"
  gray-50: "#fafafa"
  gray-100: "#f5f5f5"
  gray-200: "#e5e5e5"
  gray-300: "#d4d4d4"
  gray-400: "#a3a3a3"
  gray-500: "#737373"
  gray-600: "#525252"
  gray-700: "#404040"
  gray-800: "#262626"
  gray-900: "#171717"
  gray-950: "#0a0a0a"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  widget-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.43
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.05em"
  amount:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: "tnum"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand-blue}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.brand-blue-600}"
    textColor: "{colors.white}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.gray-700}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.gray-50}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.gray-900}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  card-widget:
    backgroundColor: "{colors.white}"
    textColor: "{colors.gray-800}"
    rounded: "{rounded.xl}"
    padding: "16px"
  card-widget-header:
    backgroundColor: "{colors.gray-50}"
    textColor: "{colors.gray-700}"
    typography: "{typography.widget-title}"
    padding: "16px 20px"
  nav-tab:
    textColor: "{colors.gray-600}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  nav-tab-active:
    backgroundColor: "{colors.white}"
    textColor: "{colors.brand-blue-600}"
  badge-status-success:
    backgroundColor: "{colors.success-100}"
    textColor: "{colors.success-800}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  badge-premium:
    backgroundColor: "{colors.gold-100}"
    textColor: "{colors.gold-700}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  notice-zone-unavailable:
    backgroundColor: "{colors.warning-50}"
    textColor: "{colors.warning-800}"
    rounded: "{rounded.xl}"
    padding: "16px"
  quote-document:
    backgroundColor: "{colors.white}"
    textColor: "{colors.gray-900}"
    rounded: "{rounded.xl}"
  hero-surface-dark:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
  example-quote-card:
    backgroundColor: "{colors.deep-blue}"
    textColor: "{colors.white}"
    rounded: "{rounded.xl}"
---

# Design System: BridgeLogis

> 토큰의 단일 출처(SSOT)는 위 프런트매터다. 구현은 `tailwind.config.cjs`(Tailwind 클래스) · `src/index.css`(폰트·포커스·인쇄) ·
> `src/lib/chartColors.ts`(SVG HEX)가 같은 값을 들고 있다. **토큰을 바꾸면 세 곳과 이 문서를 함께 고친다.**
> 제품 사실(사용자·역할·브랜드 약속)은 `PRODUCT.md` 에 있다. 이 문서는 시각 규칙만 다룬다.
>
> 본문의 `§8.x` · `§9` · `§10` · `§11` 표기는 v1.x 의 절 번호다. 코드 주석이 이 번호로 이 문서를 가리키므로 **번호를 지우거나 재배정하지 않는다.**

## Overview

**Creative North Star: "The Rate Desk"**

BridgeLogis 는 정확한 요율표를 다루는 업무 책상이다. 화면의 주인공은 숫자 — 운임, FSC, 존, 합계 — 이고, 나머지는 그 숫자를
믿게 만드는 장치다. 밤 비행장 같은 navy 가 안정감의 바탕을 깔고, Dispatch Blue 는 "지금 누를 것"에만, Signal Cyan 은
브랜드 신호에만, Priority Gold 는 드문 강조에만 쓴다. 색이 많아질수록 숫자가 덜 믿긴다.

밀도는 업무 도구답게 촘촘하다. 본문은 14px, 라벨은 12px 대문자 자간이 기본이고, 큰 글씨는 랜딩 헤드라인과 견적 합계에만
허락한다. 면은 흰색(다크: 중립 회색) 위에 얇은 테두리로 나뉘고, 그림자는 거의 쓰지 않는다. 상태 변화는 색으로만 말하고
크기·튀어오름으로 말하지 않는다 — 정확하고 차분하게.

확인된 거부: 그라디언트 텍스트, 블러 광원, 글래스(`backdrop-blur`) 층, cyan 배경 버튼, 브랜드 팔레트 밖의 보라·남색 계열,
카드마다 온도가 다른 파란 다크 서피스. 모두 실제로 화면에 있었다가 제거된 것들이다(Changelog 참조).

**Key Characteristics:**
- 숫자가 주인공: 금액은 `tabular-nums`, 합계는 크기와 위계로 강조하고 색 배경으로 강조하지 않는다.
- Navy 바탕 + 한 가지 행동 색(brand-blue). Cyan·Gold 는 신호와 강조로만.
- 테두리 우선, 그림자 최소. 다크 모드는 그림자 대신 테두리.
- 라이트·다크 두 테마가 모두 1급. 모든 컴포넌트는 `dark:` 변형과 함께 작성한다.
- 반경 4단계(6 / 8 / 12px / full), 임의값 없음.
- Geist 단일 패밀리.

## Colors

Navy 를 넓게, 행동 색 하나를 좁게, 신호 색을 더 좁게 쓰는 절제된 항공·야간 팔레트.

### Primary
- **Dispatch Blue** (`brand-blue`): 주 버튼, 링크, 포커스 링, 활성 탭, 편집 컨트롤. 화면에서 "다음 행동"을 가리키는 유일한 색.
  흰 바탕 텍스트로는 `brand-blue-600`(링크)·`brand-blue-700`(작은 글씨), 다크 바탕에서는 `brand-blue-300` 을 쓴다.
  50–950 스케일 전체는 `tailwind.config.cjs` 에 있다.

### Secondary
- **Night Apron Navy** (`navy`): 랜딩 히어로 다크면, 인증 브랜드 패널, 대시보드 환영 배너, 메인 견적 카드. 테마와 무관하게
  항상 navy 인 면이다.
- **Hangar Deep Blue** (`deep-blue`): navy 위에 올라앉는 한 단계 밝은 면 — 랜딩의 예시 견적 카드.

### Tertiary
- **Signal Cyan** (`cyan`): 브랜드 마크, 점 격자 강조, 포커스 링(`cyan-500/50`), FedEx 캐리어 색. **흰 바탕 본문 텍스트 금지**
  (대비 2.4:1). navy 위 큰 제목에서는 `cyan-300` 허용, 배지 텍스트는 `cyan-700`.
- **Priority Gold** (`gold`): 프리미엄·하이라이트 배지와 차트의 2차 선. 텍스트는 `gold-700`(라이트)·`gold-400`(다크)만.

### Semantic
- **Success** (emerald): 저장 완료, 승인, 활성. 배지는 `success-100` 바탕 + `success-800` 글씨.
- **Warning** (amber): 저마진, 임박, 검토 필요, **존 미지정 상태**(§8.6).
- **Destructive** (red): 삭제, 실패, 오류, 로그아웃 메뉴 항목. 작은 글씨는 `destructive-600` 이상.
- **Info**: brand-blue 와 같은 값. 안내 배지·알림·아이콘. 버튼·링크는 info 가 아니라 brand-blue 로 쓴다(같은 색이라도 의미가 다르다).

### Neutral
- **Gray 50–950**: Tailwind 기본 gray 를 중립 스케일(`#fafafa`…`#0a0a0a`)로 덮어썼다. 라이트 body 는 `gray-50` 바탕 + `gray-800`
  글씨, 다크 body 는 `gray-950` 바탕 + `gray-200` 글씨 — 양 끝에 두어 두 테마의 대비를 선명하게 한다.
- 다크 서피스: 카드 `gray-800`(또는 `gray-900`), 테두리 `gray-700`, 내부 면 `gray-900`.
- **보조 텍스트:** 흰 바탕은 `gray-500`(4.7:1), `gray-100`·`brand-blue-50` 면 위는 `gray-600`. 다크는 `gray-400`(`gray-800` 위
  6.0:1), `gray-700` 면 위 라벨은 `gray-300`. 라이트 텍스트에 `gray-400` 이하를 쓰지 않는다(흰 바탕 2.5:1) — 아이콘·navy 면
  위 라벨(6.3:1)은 예외.

### WCAG 검증 쌍 (흰 바탕 `#ffffff`, WebAIM Contrast Checker)
- `navy` 18.5:1 ✅ · `brand-blue` 5.9:1 ✅(AA) · `brand-blue-600` 위 흰 글자 6.95:1 ✅
- `gray-500` 4.7:1 ✅ · `gray-400` 2.5:1 ⚠️ 텍스트 금지 · 다크 `gray-400` / `gray-800` 6.0:1 ✅
- `cyan` 2.4:1 ⚠️ 텍스트 금지 · `gold` 2.0:1 ⚠️ 텍스트 금지 · `success` 2.9:1 ⚠️ 본문 금지 · `destructive` 3.8:1 ⚠️ 18px+ 굵은 글씨만
- 작은 글씨에는 더 어두운 쉐이드(`brand-blue-700`, `gold-700`, `success-600`)를 쓴다.

### Named Rules
**The One Action Color Rule.** "누를 수 있다"는 신호는 brand-blue 하나뿐이다. cyan·gold·semantic 색으로 버튼을 칠하지 않는다.

**The Signal-Not-Text Rule.** cyan·gold·success·destructive 기본값은 흰 바탕 본문 텍스트에 쓰지 않는다. 텍스트가 필요하면 -700 쉐이드.

**The Carrier Hue Rule (§8.5).** UPS = amber, DHL = yellow, FedEx = cyan. 한 화면 어디서든 같은 캐리어는 같은 색이다.

**The Palette Fence Rule.** `blue-*`·`sky-*`·`purple-*`·`indigo-*`·`violet-*`·`pink-*` 는 쓰지 않는다. 범주가 더 필요하면 텍스트로 구분한다(§8.11).

## Typography

**Display Font:** Geist (with ui-sans-serif, system-ui)
**Body Font:** Geist (with ui-sans-serif, system-ui)

**Character:** 기하학적이되 차갑지 않은 단일 산세리프. 위계는 패밀리를 바꾸지 않고 크기·굵기·자간·대소문자로만 만든다.
폰트는 `src/index.css` 에서 jsDelivr woff2 로 400·500·700 세 굵기만 로드한다(`font-display: swap`). `font-semibold`(600)는
700 파일로 렌더된다.

### Hierarchy
- **Display** (600, 36→48→60px 반응형, line-height 1.25, tracking -0.025em): 랜딩 히어로 헤드라인 하나뿐.
- **Headline** (600, 24→30px, tracking -0.025em): 인증 화면 h1, 페이지 제목.
- **Title** (600, 20–24px): 대시보드 환영 문구, 섹션 제목, 공유 견적 제목.
- **Widget Title** (700, 14px): 대시보드·관리자 위젯 헤더. 아이콘(16px)과 함께 쓴다(§8.1).
- **Body** (400, 14px; 넓은 읽기 영역은 16px): 폼, 표, 설명. 모바일 입력칸은 16px(iOS 확대 방지).
- **Label** (600, 12px, tracking 0.05em, uppercase): `<dt>` 라벨, 표 헤더, 배지. 화면 전체에서 가장 많이 쓰는 크기다.
- **Amount** (700, 30px, `tabular-nums`): 견적 합계. 금액은 크기와 관계없이 항상 `tabular-nums`.

### Named Rules
**The Tabular Money Rule.** 금액·무게·비율이 세로로 늘어서는 곳은 전부 `tabular-nums`. 자릿수가 흔들리면 정확성이 흔들려 보인다.

**The Big-Type Budget Rule.** 30px 이상은 랜딩 헤드라인·통계 수치·견적 합계에만. 업무 화면에서 큰 글씨로 강조하지 않는다.

## Layout

- **컨테이너:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`. 헤더 높이 64px, 고정(sticky).
- **그리드:** 대시보드는 12열(`grid-cols-12 gap-4`)에 위젯을 `col-span-*` 로 배치. 견적 계산기는 입력 열 + 결과 열.
- **리듬:** Tailwind 4px 단위. 카드 내부 16px, 위젯 헤더 16×20px, 폼 필드 간 12–16px, 섹션 간 24–32px.
- **반응형:** 모바일 우선, `sm`(640) · `md`(768) · `lg`(1024) 중심. 인증 브랜드 패널은 `lg` 미만에서 숨긴다. 모바일 입력칸은
  `py-3.5 text-base` 로 키운다.
- **캐리어 비교:** 3열 고정. 존이 없는 캐리어도 열을 숨기지 않고 자리를 지킨다(§8.6). 배지 행은 `min-h-[20px]` 로 높이를 맞춘다.
- **인쇄:** `/documents/*` 는 A4(12mm 여백), `.document-sheet` 만 인쇄되고 시트는 다크 모드에서도 흰 바탕·검은 글씨.

## Elevation & Depth

테두리 우선, 그림자 최소. 면은 얇은 테두리(`gray-200` / 다크 `gray-700`)와 바탕 톤 차이로 나뉘고, 정지 상태의 카드는 많아야
`shadow-sm` 이다. 큰 그림자는 실제로 위에 떠 있는 층 — 대화상자, 토스트, 드롭다운 메뉴 — 에만 쓴다. 다크 모드에서는 그림자가
보이지 않으므로 테두리가 경계를 맡는다.

### Shadow Vocabulary
- **Rest** (`shadow-sm`): 위젯 카드, 문서형 카드, 활성 탭 알약, 주 버튼.
- **Raised** (`shadow-md` + `-translate-y-0.5`): 클릭 가능한 카드의 hover 에서만.
- **Floating** (`shadow-lg`): 드롭다운·계정 메뉴·토스트.
- **Overlay** (`shadow-xl`): 대화상자·모달.

### Named Rules
**The Border-First Rule.** 경계는 테두리가 먼저다. 그림자로 면을 나누지 않는다.

**The Float-Only Shadow Rule.** `shadow-lg` 이상은 실제로 콘텐츠 위에 뜬 층에만. 페이지에 붙은 카드에는 쓰지 않는다.

## Shapes

부드럽지만 둥글둥글하지 않은 4단계 반경.

- **6px** (`rounded-md`): 입력칸, 작은 배지, 탭 안의 버튼.
- **8px** (`rounded-lg`): 버튼, 기본 카드, 표 컨테이너. 가장 많이 쓴다.
- **12px** (`rounded-xl`): 위젯, 대화상자, 문서형 카드, 히어로 사진·예시 카드.
- **full** (`rounded-full`): 아바타, 칩, 상태 배지, 스위치, 아이콘 원.

테두리는 1px 실선이 기본이고, **점선(dashed)은 "비어 있는 자리"** — 존 미지정 캐리어 열 — 에만 쓴다. 랜딩 기능 목록은 카드
대신 굵은 상단 선(`border-t-2`)으로 나눈다.

### Named Rules
**The Four Radii Rule.** 반경은 6·8·12px·full 네 가지뿐. `rounded-2xl`·`rounded-3xl`·`rounded-[Npx]` 금지.

## Components

공통 성격: 정확하고 차분하게. 상태 변화는 `transition-colors`(200ms)로 색만 바뀌고, 크기가 커지거나 튀지 않는다.
포커스는 모든 요소에 `ring-2`(전역 기본 `cyan-500/50`, 폼·버튼은 `brand-blue/40–50`) + 테마별 ring-offset.

### Buttons (§8.2)
- **Shape:** 8px 반경.
- **Primary:** brand-blue 바탕, 흰 글씨, `font-medium`~`semibold` 14px, 8×16px(인증 화면은 12×16px 전폭).
- **Hover / Focus:** hover 는 **더 진하게**(`brand-blue-600`, 흰 글자 6.95:1) — 라이트·다크 같은 값. 1.3.0 까지 다크 hover 가
  `brand-blue-400`(2.80:1, AA 미달)이었다. 포커스는 `ring-2 ring-brand-blue/50 ring-offset-2`.
- **Secondary:** 흰 바탕(다크 `gray-900`) + `gray-300`(다크 `gray-700`) 테두리 + `gray-700` 글씨, hover `gray-50`(다크 `gray-800`).
- **Disabled:** `opacity-50 cursor-not-allowed`.
- 섹션당 primary 하나. 대체 경로(매직 링크 등)는 secondary. cyan 바탕 버튼 금지.

### Chips / Badges (§8.3 · §8.4 · §8.11)
- **Status:** `rounded-full` 2×8px 12px, semantic `-100` 바탕 + `-800` 글씨(다크 `-900/30` + `-400`). 상태값 색은
  `src/features/history/constants.ts` 의 `STATUS_COLORS` 단일 출처.
- **Premium:** gold-100 바탕 + gold-700 굵은 글씨(다크 `gold-900/40` + `gold-400`). 프리미엄 강조에 warning 을 쓰지 않는다.
- **범주 배지(§8.11):** 역할·우선순위·네트워크·감사 액션처럼 "종류"를 뜻하는 값은 이 순서로 색을 고른다 —
  brand-blue → cyan → emerald → amber → red → gray. 라이트 텍스트는 -700 이상. 6개를 넘으면 색을 늘리지 않고 텍스트로 구분한다.
- **차트 범례 점**은 선 색을 그대로 읽는다(`style={{ backgroundColor: line.color }}`) — 범례만 따로 칠하면 조용히 어긋난다.

### Cards / Containers — 위젯 카드 (§8.1)
- **Corner Style:** 12px.
- **Background:** 흰색 / 다크 `gray-800`. 헤더 띠는 `gray-50` / 다크 `gray-700/30`, 하단 테두리 `gray-100` / `gray-700`.
- **Shadow Strategy:** Rest(`shadow-sm`) + `gray-200` / `gray-700` 테두리.
- **Internal Padding:** 헤더 16×20px, 본문 16px.
- 헤더는 아이콘 + Widget Title. **다크 서피스는 중립 회색** — `dark:bg-brand-blue-800/900` 같은 파란 면 금지(카드마다 온도가 갈린다).
- 클릭할 수 없는 행에 화살표(›, →)를 두지 않는다.

### Inputs / Fields
- **Style:** 흰 바탕(다크 `gray-900`, 계산기 패널은 `gray-700`) + `gray-300`(다크 `gray-700`) 1px 테두리, 6px 반경(계산기 8px),
  14px 글씨, placeholder `gray-500`(다크 `gray-400`, `src/index.css` base 층). 인증 화면 입력칸은 `py-3`(44px 터치 높이).
- **Focus:** 테두리가 brand-blue 로 바뀌고 `ring-2 ring-brand-blue/40`.
- **Error / Disabled:** 오류는 `ErrorAlert`(`role="alert"`, destructive 토큰), 성공 안내는 success + `role="status"`.
- **Select:** `appearance-none` + lucide `ChevronDown`(`pointer-events-none`). 데이터 URI 화살표(HEX 하드코딩) 금지.
- 모든 입력칸은 `htmlFor`/`id` 로 라벨과 연결한다.

### Navigation
- **헤더:** 고정 64px, 흰색 / 다크 `gray-950` + 하단 테두리. 워드마크는 20px bold `tracking-tight`. 링크는 14px medium
  `gray-600`, hover `brand-blue-600`(다크 hover 흰색).
- **뷰 탭(계산기/이력):** `gray-100`(다크 `gray-700`) 알약 트랙 안에서 활성 탭만 흰 면 + `brand-blue-600` 글씨 + `shadow-sm`.
  `role="tablist"`/`aria-selected`. 모바일에서는 아이콘만.
- **계정 메뉴:** 로그아웃은 마지막 항목, destructive 색.

### Zone 미지정 상태 (§8.6)
존 테이블에 없는 목적지는 임의 존으로 견적하지 않고 **경고가 아닌 "상태"로 표시**한다. 사용자 잘못이 아니라 데이터 커버리지의
한계이므로 destructive 가 아니라 warning(amber).
- 결과 영역: amber-300 테두리 + amber-50 바탕(다크 `amber-900/20`) 12px 카드, 아이콘 + 굵은 제목 + 설명(`ZoneUnavailableNotice`).
  그 아래 **이 목적지를 견적할 수 있는 캐리어 버튼**(흰/`gray-900` 바탕 + amber-300 테두리, 8px)을 둔다 — 누르면 그 캐리어로 바뀌고
  결과·비교가 나타난다. 어느 캐리어도 없으면 버튼 대신 운영팀 문의 문구(`zone.unavailable.noneAvailable`).
- 비교 카드 열: **숨기지 않고** amber-300 점선 테두리로 자리를 지킨다. 캐리어명은 `gray-500`(다크 `gray-400`)으로 강등.
- 문구는 i18n 키(`zone.unavailable.*`, `comparison.noZone`, `calc.option.noZone`).

### 인증 화면 (§8.8)
Login·SignUp·Magic-link verify 는 `src/components/auth/AuthLayout.tsx` 셸을 공유한다 — 헤더 + 왼쪽 폼 열 + 오른쪽 navy 브랜드
패널(`lg` 미만 숨김). 클래스는 **`src/components/auth/authStyles.ts`** 상수만 쓴다(화면마다 문자열 복사 금지).
페이지 제목은 h1 하나. 링크 색은 `brand-blue-600` / 다크 `brand-blue-300`. 브랜드 패널 상단은 사진 슬라이드쇼 띠(높이 40%)이고
아래 navy 로 이어진다 — **문구는 사진 위에 올리지 않는다.** 점 격자는 문구 영역에만.

### 문서형 카드 — 공유 견적 `/q/:token` (§8.9)
외부로 링크되는 견적은 종이 문서처럼 보인다. 중립 바탕(`gray-100` / `gray-950`) 위 흰(다크 `gray-900`) 12px 카드 + `shadow-sm`.
머리(라벨 + 참조번호 h1 + 발행일/유효기간 `<dl>`) → 본문(구간 → 상세 `<dl>` 그리드) → 합계(라벨 왼쪽 · Amount 오른쪽) →
꼬리(면책 문구, `gray-50` / `gray-800/50`). 라벨/값은 `<dl>` 시맨틱. 강조색 그라디언트 금지 — 합계는 크기와 위계로 강조한다.
데이터는 `QuoteSerializer.shared` 화이트리스트 필드만. 디자인이 필드를 늘리지 않는다.

### 랜딩 히어로 `/` (§8.10)
- 라이트 `gray-50` / 다크 `navy` + 점 격자. 헤드라인은 왼쪽 정렬, 강조 줄은 `brand-blue-600` / 다크 `cyan-300` **단색**.
- CTA 는 primary 1 + secondary 1, 8px 반경.
- 제품 미리보기는 `<figure>` + `figcaption` 으로 **"견적 예시"임을 밝힌다**(`deep-blue` 12px 카드). 예시 금액도 **항목 합 = 합계**.
- 오른쪽 열: 사진 슬라이드쇼(`aspect-video`, 12px + ring) 아래 가장자리에 예시 견적 카드가 겹친다. 카드가 주인공, 사진은 맥락 —
  사진을 흐리게 깔지 않는다.
- **사진 슬라이드쇼** (`src/components/ui/PhotoCarousel.tsx` · `deliveryPhotos.ts`): 6초마다 1초 crossfade(opacity 만).
  출처 Getty Images via Unsplash+(구독 라이선스), 원본 Dropbox `KS WAYS/WCA LOGO/Unsp/`. **빨간 유니폼 사진 제외**(DHL 로 읽힘).
  WebP 880w·1440w + 880w JPEG 폴백, 원본보다 크게 늘리지 않는다. 장식이므로 `alt=""`. 처음엔 한 장만, 다음 장은 로드된 뒤에 전환.
  히어로 첫 장만 `priority`. 동작 줄이기·화면 밖·숨긴 탭·일시정지 버튼(WCAG 2.2.2)에서 멈춘다. 인증 패널은 다른 `startIndex`.
- 통계 띠는 `<dl>` + `md:divide-x`, 기능 소개는 굵은 상단 선의 3열 목록. 아이콘 칩은 `brand-blue-50` 바탕 + `brand-blue-600` 한 가지.
- ⚠️ 배지 문구 `landing.badge.networks` 는 prerender 게이트(`scripts/prerender.tsx` 의 `expect`)가 찾는 문자열이다. 두 곳을 함께 고친다.

### 반응형 점 격자 — `InteractiveDotGrid` (§8.10 공통)
- 24px 간격 점이 커서 주변 120px 안에서 최대 28px 밀려나며 강조되고, 커서가 떠나면 복귀한다. 라이트 점 `brand-blue-600`,
  다크 흰 점 + `cyan-300` 강조. Tailwind 토큰에서 색을 읽고 테마 전환 시 즉시 갱신.
- 톤: `adaptive`(기본) · `navy`(항상 navy 인 면 — 흰 점·cyan 강조) · `subtle`(폼·툴바·문서 주변, 불투명도 0.07).
- 부모가 위치 기준(`relative`/`sticky`)을 주고 내용은 `relative` 로 위에. 배경은 `aria-hidden` · `pointer-events-none` · `print:hidden`.
  입력·데이터·문서의 불투명 면 아래에만 깐다.
- 터치·동작 줄이기·SSR·Canvas 미지원은 정적 CSS 격자. 점이 멎으면 RAF 종료, 화면 밖·숨긴 탭에서 중지. 긴 공유 견적은 `maxHeight={720}`.

### 캐리어 구분 색 (§8.5)
`CarrierComparisonCard` 의 `carrierColors` 가 기준이고, Add-on 패널 테마(`addon/addOnPanelTheme.ts`)·비용 내역 Add-on 행
(`CostBreakdownCard`)이 같은 매핑을 쓴다.

| Carrier | Light | Dark |
|---|---|---|
| UPS | `bg-amber-50 border-amber-200` | `dark:bg-amber-900/20 dark:border-amber-800` |
| DHL | `bg-yellow-50 border-yellow-200` | `dark:bg-yellow-900/20 dark:border-yellow-800` |
| FedEx | `bg-cyan-50 border-cyan-200` | `dark:bg-cyan-900/20 dark:border-cyan-800` |

캐리어 분기는 삼항 대신 **3사를 모두 적은 맵**으로 — 새 캐리어가 조용히 남의 색을 물려받지 않게. Zone / Transit / CO₂ 는 세로 스택.

### Charts (§9)
SVG `stroke`/`fill` 처럼 Tailwind 클래스가 닿지 않는 곳만 HEX 를 쓰고, 반드시 `src/lib/chartColors.ts` 의 `CHART_COLORS` 를 참조한다.
새 차트 색은 그 파일을 먼저 확장한다. 인라인 HEX 금지.

### Motion (§10)
- 기본 전환: `transition-colors`(200ms). 카드 hover 상승은 `-translate-y-0.5` 까지, `scale` 은 1.02 이하.
- 대화상자 등장: fade + zoom-95.
- **스크롤 진입(§10.1)** — `src/hooks/useEnterOnScroll.ts` · `src/components/ui/CountUp.tsx`, 새 의존성 없음.
  첫 렌더는 항상 최종 상태(prerender). 로드 시 이미 화면 안이면 움직이지 않는다. 건너뛴 요소도 진입으로 친다(상단 `rootMargin` 100000%).
  실제 수량만 카운트업(`3`·`220+`), `~1s`·`24/7` 은 고정. 스크린리더는 `sr-only` 최종값만. 등장은 opacity + `translate-y-3`,
  500ms ease-out, 항목당 80ms 지연, `motion-reduce:transition-none`.
- **목차 스크롤 스파이(§10.2, `/guide`)** — `src/hooks/useScrollSpy.ts`. 기준선은 고정 헤더 아래 96px, 섹션은 `scroll-mt-20`.
  클릭 후 `scrollend`(최대 1초)까지 클릭 대상 고정, 페이지 바닥에서는 마지막 섹션 활성, 활성 항목에 `aria-current="location"`.
- 블러·글로우 전환 금지 — 투명도와 이동만.

### 접기·탭·캐러셀 — 키보드 · ARIA · 진입 모션 (§10.3)
세 패턴 모두 WAI-ARIA APG 를 따른다. 진입 모션은 `animate-enter-fade`(200ms, opacity + 4px 내려앉기, `tailwind.config.cjs`) 하나만 쓰고 **진입에만** 건다 — 닫힘·퇴장은 즉시. 사용처는 반드시 `motion-reduce:animate-none` 을 함께 단다. 포커스 링은 `focus-visible:ring-2 focus-visible:ring-brand-blue-500`(행 전체 버튼은 `ring-inset`).

- **접기 (`CollapsibleSection`)** — 버튼이 제목(`h4`) **안에** 있다(반대 금지). `aria-expanded` + `aria-controls`, 패널은 항상 존재하고 `hidden` 으로 숨긴다(참조가 끊기지 않게). 자식은 **열렸을 때만 마운트**한다 — 관리자 위젯이 마운트 시 조회하기 때문. 셰브런은 하나를 `rotate-90` 으로 돌린다.
  - ⚠️ **패널이 자기 Suspense 경계를 가진다.** 자식이 `React.lazy` 인데 공용 경계 하나(`AdminWidgets`)로 새면, 섹션을 여는 순간 **모든 섹션이 숨겨지고 포커스가 `<body>` 로 떨어진다**(2026-10-05 실측). 경계를 위로 올리지 말 것.
- **탭 (`NavigationTabs`)** — `role="tablist"` 는 `<nav>` 가 아니라 `<div>` 에 단다(랜드마크를 덮어쓰지 않게). 탭 정지점은 하나(roving `tabIndex`), `←/→`(순환)·`Home/End` 로 이동과 동시에 선택(자동 활성화 — 뷰가 둘뿐이고 전환이 가볍다). 두 탭은 같은 패널(`VIEW_PANEL_ID`, `QuoteCalculator`)을 가리키고 패널의 `aria-labelledby` 가 선택된 탭을 따른다.
- **캐러셀 (`WeatherWidget`)** — 자동 회전은 WCAG 2.2.2 때문에 **멈출 수 있어야** 한다: 헤더의 정지/재생 버튼(회전 컨트롤이 탭 순서상 첫 번째). 포인터가 올라와 있거나 키보드 포커스가 안에 있는 동안, 탭이 백그라운드일 때도 멈춘다. 동작 줄이기는 **정지 상태로 시작**한다. 페이지 묶음은 `role="group"` + `aria-roledescription="slide"` + `"1 of 8"`, 래퍼의 `aria-live` 는 회전 중 `off`·정지 시 `polite`. 점은 8px 로 보이되 버튼은 24px(WCAG 2.5.8), 현재 점은 `aria-current`. 한 페이지에 다 들어가면 캐러셀 의미를 아예 붙이지 않는다.

## Do's and Don'ts

(v1.x 의 §11. 코드 주석의 "§11" 은 이 절을 가리킨다.)

### Do:
- **Do** 새 컴포넌트를 Brand(navy · deep-blue · brand-blue · cyan · gold) 또는 Semantic(success · warning · destructive · info) 토큰으로만 만든다. 토큰이 없으면 임의 값을 만들지 말고 이 문서를 먼저 고친다.
- **Do** 모든 컴포넌트를 `dark:` 변형과 함께 작성하고, 새 색 조합마다 WCAG AA 4.5:1 을 측정한다.
- **Do** 주 버튼 hover 는 더 진하게(`brand-blue-600`).
- **Do** 금액은 `tabular-nums`, 합계는 크기와 위계로 강조한다.
- **Do** 차트 HEX 는 `CHART_COLORS` 로만 참조한다.
- **Do** 반경은 6 / 8 / 12px / full, 그림자는 Rest·Raised·Floating·Overlay 네 단계 안에서 고른다.

### Don't:
- **Don't** `jways-*`·`accent-*` 레거시나 Tailwind 기본 `blue-*`·`sky-*`·`purple-*`·`indigo-*`·`violet-*`·`pink-*` 를 쓰지 않는다.
- **Don't** cyan·gold·success·destructive 기본값을 흰 바탕 본문 텍스트 색으로 쓰지 않는다.
- **Don't** 색상을 인라인 HEX 로 하드코딩하지 않는다(`style={{color:'#1D6FD1'}}` 금지, 차트·범례 점 제외).
- **Don't** 프리미엄 강조에 warning 을 쓰지 않는다 — gold 를 쓴다.
- **Don't** 한 섹션에 primary CTA 를 두 개 두지 않는다. cyan 바탕 버튼을 만들지 않는다.
- **Don't** 그라디언트 텍스트, 블러 광원, 글래스(`backdrop-blur`) 층을 쓰지 않는다. 대화상자 뒤 scrim 은 예외.
- **Don't** `rounded-2xl`·`rounded-3xl`·`rounded-[Npx]`, `shadow-2xl`·임의 그림자를 쓰지 않는다.
- **Don't** 다크 카드에 파란 서피스(`dark:bg-brand-blue-800/900`)를 깔지 않는다.
- **Don't** 클릭할 수 없는 행에 화살표를 두지 않는다.
- **Don't** ASCA 의 오방색 등 다른 프로젝트 토큰을 참조하지 않는다.

### 알려진 이탈
없음(2026-12-05 측정). 11-30 목록의 `purple-*`·`violet-*`, `rounded-2xl`·`shadow-2xl`·임의 그림자는 모두 정리됐다.
새로 발견하면 여기 적는다.

## Maintenance

- **에이전트 조회 순서:** `PRODUCT.md` → 이 문서 → `tailwind.config.cjs` → `src/index.css` → 기존 컴포넌트.
- **토큰 참조 문법:** `{colors.brand-blue}`, `{typography.label}`, `{rounded.xl}`.
- **Feature 단위 design 문서**(`docs/02-design/features/*.design.md`)는 이 문서의 토큰을 참조하고 중복 정의하지 않는다.
- **화면 목업 아트보드**는 `design/`(`*.dc.html` + `canvas.json`). 시드된 `design/*.html` 은 생성물이라 원본을 고쳐 재시드한다.
- **Impeccable 사이드카:** `.impeccable/design.json` 은 이 문서에서 생성한다. 문서를 고치면 `/impeccable document` 로 다시 만든다.
- **변경 시 검증:** `npm run build` + `npx tsc --noEmit` + `npx vitest run`. 토큰 변경은 `.commit_message.txt` + 커밋.

### Changelog
- **2.2.0** (2026-12-08) — §10.3 접기·탭·캐러셀의 키보드·ARIA·진입 모션 규칙 신설, `animate-enter-fade` 추가.
- **2.1.0** (2026-12-05) — 대비 수정 반영: 보조 텍스트 규칙(라이트 `gray-500`/`gray-600`, 다크 `gray-400`), placeholder
  `gray-500`, 뷰 탭 `gray-600`, 강등 캐리어명 `gray-500`. WCAG 쌍에 gray 추가. 알려진 이탈 목록 비움.
- **2.0.0** (2026-11-30) — `docs/02-design/DESIGN.md` → 루트 `DESIGN.md` 로 이동하고 공식 DESIGN.md 형식(프런트매터 토큰 +
  8개 표준 절)으로 재구성. Creative North Star "The Rate Desk", 서술형 색 이름(Night Apron Navy · Hangar Deep Blue ·
  Dispatch Blue · Signal Cyan · Priority Gold), 타이포그래피 역할 7종, 그림자 4단계, Named Rules 추가. 브랜드 표기를 병기 없는
  "BridgeLogis" 로 변경(PRODUCT.md). 구 §8.x·§9·§10·§11 번호는 코드 주석 호환을 위해 절 제목에 보존. 알려진 이탈 목록 신설.
- **1.12.0** (2026-10-05) — 스크롤 진입 모션(§10.1) · 가이드 목차 스크롤 스파이(§10.2).
- **1.10.0** (2026-10-05) — 사진 5장 슬라이드쇼(`PhotoCarousel`), 반응형 `srcset`, 지연 로드·정지 규칙.
- **1.9.0** (2026-10-05) — 배송 사진 도입(랜딩 히어로·인증 브랜드 패널).
- **1.8.1** (2026-10-04) — 반응형 점 배경을 공통 컴포넌트로 이동, 톤 옵션·문서 캔버스 높이 제한.
- **1.8.0** (2026-10-04) — 범주 배지·범례 규칙(§8.11), 관리자 위젯·가이드의 blue·sky·purple 정리, FSC 범례를 선 색에 바인딩.
- **1.7.1** (2026-10-04) — 랜딩 히어로 커서 반응형 점 격자.
- **1.7.0** (2026-10-04) — 캐리어 색을 Add-on 패널·비용 내역까지 확장(FedEx 가 DHL 노랑으로 보이던 버그 수정), 계산기·이력 `blue-*` 정리.
- **1.6.0** (2026-10-04) — 위젯 카드 헤더 정렬, 다크 서피스 중립 회색 규칙, `STATUS_COLORS` 단일 출처, 가짜 화살표 금지.
- **1.5.0** (2026-10-04) — 랜딩 히어로 패턴, 그라디언트 텍스트·블러 광원·글래스·cyan CTA 제거, 예시 견적 합계 오류 수정.
- **1.4.0** (2026-10-04) — 주 버튼 다크 hover AA 미달 수정, 인증 화면(§8.8)·문서형 카드(§8.9) 패턴.
- **1.3.0** (2026-08-19) — 존 미지정 상태 패턴(§8.6).
- **1.2.0** (2026-07-22) — FedEx 통합, 캐리어 구분 색(§8.5).
- **1.1.0** (2026-04-24) — Phase 2: 레거시 `jways-*`·`accent-*` 전면 제거.
- **1.0.x-alpha** (2026-04-24) — 초판. 브랜드 5색 + Semantic 4종 도입, 차트 HEX 중앙화.
