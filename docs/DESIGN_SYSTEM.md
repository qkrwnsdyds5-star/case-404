# DESIGN_SYSTEM.md — 디자인 시스템 및 UI/UX 가이드

> **디자인 콘셉트**: Cinematic UI · Dark Editorial · Industrial Interface · Classified Documents  
> **핵심 원칙**: 장식보다 서사적 긴장감, 둥근 카드보다 직각의 기밀 문서 규격, 네온 글로우보다 고대비 타이포그래피와 물리적 질감.

---

## 1. 디자인 지향점 및 지양 원칙 (Do & Don't)

### 지향 (DO)
- **비대칭 에디토리얼 그리드**: 신문 사설, 군사 기밀 브리핑 바인더, 산업용 계측 패널처럼 컬럼 비율을 의도적으로 비대칭 분할한다(예: `5:7`, `320px : 1fr : 280px`).
- **직각 중심 지오메트리**: 모든 프레임, 입력창, 버튼, 증거 카드의 곡률을 `0px ~ 2px`로 제한하고, 필요한 경우 모서리 절단(`clip-path` 컷코너)이나 L자형 크롭 마크(`Corner Brackets`)를 사용한다.
- **절제된 텍스처 레이어**: 화면 최상단에 `pointer-events: none` 미세 노이즈 그레인(3~4%)과 얇은 스캔라인(2%)을 깔아 차가운 CRT/기밀 단말기 공기를 형성한다.
- **저채도 시네마틱 연출**: 사진·인물 그래픽은 기본적으로 고대비 저채도(`grayscale(85%)`)로 톤을 통일하고, 결정적 단서나 경고 지점에만 `#E5484D`와 `#C5A46D`를 점(Point) 단위로 점등한다.

### 지양 (DON'T)
- ❌ 일반적인 SaaS 대시보드 패턴(둥근 요약 카드 4열 나열, 무의미한 KPI 스파크라인)
- ❌ 과도한 배경 그라데이션 및 글래스모피즘 남발
- ❌ 네온 글로우(`0 0 20px neon` 계열 그림자) 및 사이버펑크식 원색 발광
- ❌ 동일한 카드 크기가 반복되는 정형화된 그리드 나열

---

## 2. 컬러 시스템 (Color Tokens)

| 토큰명 | HEX / 값 | 용도 및 적용 규칙 |
| :--- | :--- | :--- |
| `--bg-primary` | `#0C0D0F` | 전역 메인 배경, 추리 보드 심연 캔버스 |
| `--bg-surface` | `#181A1E` | 패널, 기밀 문서 폴리오, 모달, 내비게이션 레일 표면 |
| `--bg-surface-elevated` | `#1F2228` | 활성 선택 카드, 호버 상태, 드로어 배경 (Surface 기반 미세 명도 상승) |
| `--text-primary` | `#F1F0EB` | 핵심 제목, 한국어 본문, 주요 데이터 값 (오프화이트 문서 톤) |
| `--text-secondary` | `#777B82` | 인덱스 번호, 타임스탬프, 비활성 탭, 캡션, 구분 레이블 |
| `--text-body-muted` | `#A2A6AE` | 보조 설명문 (긴 문장에서 `#777B82`의 대비 보완용으로 제한 사용) |
| `--accent-alert` | `#E5484D` | 모순 포착, 기밀 경고, 47분 공백 구간, `CONTRADICTS` 연결선, 오판 배지 |
| `--accent-evidence` | `#C5A46D` | 핀 고정 단서, 핵심 증거 태그, `SUPPORTS` 연결선, 황동 문서 탭, 검증 완료 |
| `--border-hairline` | `rgba(241, 240, 235, 0.10)` | 기본 1px 구획선 및 테이블 그리드 |
| `--border-active` | `rgba(241, 240, 235, 0.28)` | 포커스 및 선택된 패널 외곽선 |

### 명도 대비 및 가독성 기준
- `#0C0D0F` 대비 `#F1F0EB` 명도 대비율: **약 16.5:1** (WCAG AAA 충족).
- `#181A1E` 대비 `#F1F0EB` 명도 대비율: **약 14.2:1** (장문 증거 열람 시 눈의 피로 최소화).
- `#777B82`는 `#0C0D0F` 대비 약 4.4:1이므로, 장문 본문에는 사용하지 않고 메타 라벨(`11px~12px` 영문 모노스페이스/대문자)에만 사용한다.

---

## 3. 타이포그래피 (Typography System)

| 역할 | 폰트 패밀리 | 크기 / 행간 / 자간 규칙 |
| :--- | :--- | :--- |
| **영문 디스플레이 헤드라인** | `Space Grotesk`, sans-serif | `28px ~ 64px` / `line-height: 1.05` / `letter-spacing: -0.03em` / Weight `600~700` |
| **영문 섹션 인덱스·서브타이틀** | `Space Grotesk`, sans-serif | `12px ~ 16px` / `letter-spacing: 0.12em` / `uppercase` |
| **한국어 본문·진술서** | `Pretendard`, sans-serif | `14px ~ 16px` / `line-height: 1.7` / `letter-spacing: -0.01em` / `word-break: keep-all` |
| **한국어 소제목** | `Pretendard`, sans-serif | `18px ~ 22px` / `line-height: 1.35` / Weight `600` |
| **시스템 로그·타임스탬프·코드** | `JetBrains Mono`, monospace | `11px ~ 13px` / `line-height: 1.55` / `font-variant-numeric: tabular-nums` |

### 폰트 로딩 전략
- `Space Grotesk` 및 `JetBrains Mono`: Google Fonts 또는 `@fontsource` 번들 탑재 (오프라인/GitHub Pages 안정성 확보를 위해 `@fontsource` 패키지 또는 검증된 CDN + `font-display: swap` 조합 사용).
- `Pretendard`: `Pretendard Variable` 웹폰트(jsDelivr CDN) + 시스템 산세리프(`Apple SD Gothic Neo`, `Malgun Gothic`) 폴백 지정.

---

## 4. 시각적 모티프 및 컴포넌트 규격

### 4.1 기밀 문서 컴포넌트 (`DossierFrame`)
- **특징**: 1px 실선(`--border-hairline`) + 네 모서리 `8px` 길이의 `1.5px` 브래킷 마크(`--border-active` 또는 `--accent-evidence`).
- **문서 헤더 슬롯**: 좌측 `[DOC-ID // EV-01]`, 우측 분류 스탬프(`[CLASSIFIED]`, `[RECOVERED]`, `[VERIFIED]`).

### 4.2 검열 및 스탬프 요소 (`Redaction` & `Stamp`)
- **검열 블록 (`RedactedText`)**: `#050506` 솔리드 바 위에 `#181A1E` 미세 빗금 패턴. 상호작용 가능한 검열 구간의 경우 클릭/호버 시 스캔 효과와 함께 해독된 문자열 또는 주석 노출.
- **기밀 스탬프 (`ClassifiedStamp`)**: `border: 1.5px solid #E5484D`, 대문자 `Space Grotesk`, `rotate(-2deg)` 기울기, `Final Report` 판정 시 짧은 인장 타격 애니메이션 적용.

### 4.3 표면 텍스처 (Surface Overlays)
- **필름 노이즈 레이어**: 전역 최상단에 인라인 SVG `feTurbulence` 기반 타일 노이즈(`opacity: 0.035`).
- **스캔라인 & 인더스트리얼 그리드**:
  - `Intro` 및 `Deduction Board` 배경에는 `24px × 24px` 도면 격자선(`rgba(241, 240, 235, 0.035)`)과 정교한 십자(+) 교차점 마커 배치.

### 4.4 버튼 및 인터랙티브 컨트롤
- **Primary CTA**: 배경 `#F1F0EB`, 텍스트 `#0C0D0F`, 호버 시 `#C5A46D` 전환, `border-radius: 0`, 모노스페이스 브래킷 장식(`[ ENTER SYSTEM ]` 스타일).
- **Danger / Alert Action**: 배경 투명, 테두리 `1px solid #E5484D`, 텍스트 `#E5484D`, 호버 시 `rgba(229, 72, 77, 0.14)`.
- **Filter Tab**: 하단 `2px` 인디케이터 바(`#C5A46D`)를 사용하는 탭 레일 (둥근 알약형 Pill 지양).

---

## 5. 모션 및 인터랙션 가이드 (`Motion`)

### 5.1 이징 및 타이밍
- **표준 이징**: `[0.22, 1, 0.36, 1]` (빠르게 출발해 기계적으로 딱 멈추는 정밀 감속 곡선).
- **페이지 전환**: `180ms` 크로스 페이드 + 미세 `6px` 수직 시프트 (사용자 탐색 흐름을 끊지 않는 빠른 전환).
- **타이핑 애니메이션**: `Intro` 부팅 로그 및 `Case Briefing`의 핵심 경고문(`"당신이 보고 있는 기록은 진실이 아니다."`)에만 적용하고, 언제든 클릭으로 즉시 스킵/완료 가능하게 구현.
- **글리치 효과**: 과도한 화면 흔들림 금지. 특정 경고 텍스트(`404`, `당신이 보고 있는 기록은 진실이 아니다.`)에 미세한 RGB 클립 스플릿(`steps(2)` 150ms)만 3~5초 주기로 절제 적용.

### 5.2 접근성 (`prefers-reduced-motion`) 준수
- 앱 루트에서 `<MotionConfig reducedMotion="user">`를 감싼다.
- CSS 전역 규칙으로 `@media (prefers-reduced-motion: reduce)` 하에서 스캔라인 이동, 글리치 키프레임, 타이핑 인터벌을 중단하고 모든 텍스트를 즉시 정적 렌더링한다.

---

## 6. 반응형 브레이크포인트 정책 (PC-First)

| 브레이크포인트 | 대상 환경 | 레이아웃 전략 |
| :--- | :--- | :--- |
| `>= 1280px` (기준) | 데스크톱 | 좌측 슬림 내비게이션 + 다단 스플릿 작업공간(리스트+인스펙터+메모) 풀가동 |
| `1024px ~ 1279px` | 소형 노트북 | 좌측 내비게이션 콤팩트 아이콘/축소 모드, 스플릿 패널 비율 조정 |
| `< 1024px` | 태블릿 · 모바일 | 상단 콤팩트 내비게이션 + 단일 컬럼 전환, `Evidence Room`은 목록↔상세 드릴다운, `Deduction Board`는 터치 팬/줌 및 데스크톱 권장 안내 배너 표시 |
