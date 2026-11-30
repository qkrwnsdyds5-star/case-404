# ARCHITECTURE.md — 기술 스택, 데이터 구조 및 컴포넌트 설계

> **문서 목적**: `CASE 404`의 검증된 라이브러리 조합, 무서버(Zero-Backend) 확장형 디렉터리 구조, 사건 데이터 스키마, Zustand + LocalStorage 상태 영속화 설계, 사운드 엔진 및 정적 리소스 경로 전략을 정의한다.

---

## 1. 기술 스택 및 라이브러리 호환성 검증

2026-11-30 기준 npm 레지스트리에서 직접 버전 및 `peerDependencies` 호환성을 검증한 결과는 다음과 같다.

| 영역 | 패키지 | 검증 버전 | 호환성 및 채택 사유 |
| :--- | :--- | :--- | :--- |
| **UI Core** | `react`, `react-dom` | `^19.3.1` | 최신 React 런타임, 모든 하위 라이브러리와 호환 |
| **Build Tool** | `vite` | `^6.4.6` | Node 20 LTS 안정 호환, Rollup 기반 빠른 HMR 및 정적 `base` 경로 번들링 |
| **Language** | `typescript` | `^7.0.2` | 사건 스키마, 추리 검증 로직, 스토어 엄격 타입 보장 |
| **Styling** | `tailwindcss`, `@tailwindcss/vite` | `^4.3.5` | `@tailwindcss/vite`가 `vite ^6` 공식 지원 |
| **Routing** | `react-router` | `^7.18.7` | Node 20+ 및 React 19 지원. `react-router` 단독으로 `HashRouter` 등 DOM 라우터 제공(별도 `react-router-dom` 불필요) |
| **Animation** | `motion` | `^14.14.0` | `motion/react` 엔트리 사용, `MotionConfig reducedMotion="user"` 지원 |
| **Icons** | `lucide-react` | `^1.84.0` | React 19 지원, 인더스트리얼 UI용 선형 아이콘 제공 |
| **Node Board** | `@xyflow/react` | `^13.0.3` | `react >= 18` 지원, 커스텀 노드/엣지·줌·미니맵·팬 지원 |
| **State** | `zustand` | `^5.1.0` | `react >= 18` 지원, `persist` 미들웨어로 LocalStorage 자동 동기화 |

> **불필요한 의존성 배제 원칙**: 백엔드 통신 라이브러리(Axios, React Query), 외부 UI 키트(MUI, Chakra), 무거운 오디오 라이브러리(Howler 등)는 추가하지 않고 브라우저 내장 `Web Audio API`와 경량 유틸리티로 직접 구현한다.

---

## 2. 디렉터리 구조 설계 (확장형 모듈 구조)

사건 데이터(`src/data/cases`)와 UI·추리 엔진(`src/features`, `src/pages`, `src/store`)을 완전히 분리한다.

```text
case-404/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Pages 자동 빌드·배포 워크플로
├── docs/                           # 프로젝트 기획 및 설계 문서 (8종)
├── public/
│   ├── favicon.svg                 # CASE 404 벡터 파비콘
│   └── .nojekyll                   # GitHub Pages Jekyll 처리 방지
├── src/
│   ├── main.tsx                    # 앱 엔트리 + HashRouter + MotionConfig
│   ├── App.tsx                     # 라우트 정의 및 글로벌 셸 연결
│   ├── index.css                   # Tailwind v4 설정, @theme 컬러/폰트 토큰, 텍스처 유틸리티
│   ├── types/
│   │   ├── case.ts                 # 사건 메타, 증거, 인물, 타임라인, 정답 스키마 타입
│   │   ├── board.ts                # 추리 보드 노드/엣지 커스텀 데이터 타입
│   │   └── investigation.ts        # 사용자 진행 상태, 보고서 제출, 엔딩 타입
│   ├── data/
│   │   └── cases/
│   │       ├── index.ts            # 등록된 사건 레지스트리 (CASE 001 + 예고 슬롯)
│   │       └── case-001/
│   │           ├── meta.ts         # 사건 메타 정보 및 브리핑 데이터
│   │           ├── evidences.ts    # EV-01 ~ EV-14 전체 증거 데이터
│   │           ├── persons.ts      # P-01 ~ P-07 인물 프로필·진술·모순 데이터
│   │           ├── timeline.ts     # TL-01 ~ TL-29 공식/복구 타임라인 이벤트
│   │           └── solution.ts     # 정답 키, 점수 가중치, 3대 엔딩 스크립트
│   ├── store/
│   │   └── useInvestigationStore.ts # Zustand + LocalStorage 영속 스토어
│   ├── lib/
│   │   ├── audioEngine.ts          # Web Audio API 앰비언스 & 효과음 & EV-06 시그널 합성기
│   │   ├── verdictEvaluator.ts     # 최종 보고서 채점 및 엔딩 분기 순수 함수
│   │   ├── progressCalculator.ts   # 수사 진행률(0~100%) 계산 순수 함수
│   │   └── assetUrl.ts             # import.meta.env.BASE_URL 안전 경로 헬퍼
│   ├── components/
│   │   ├── layout/
│   │   │   ├── CaseLayout.tsx      # 공통 셸 (TopCommandBar + CaseNavigation + MemoDrawer)
│   │   │   ├── TopCommandBar.tsx   # 진행률, 사운드 토글, 빠른 메모, 리셋 버튼
│   │   │   ├── CaseNavigation.tsx  # 6개 수사 뷰 탭 및 미열람 배지
│   │   │   └── QuickMemoDrawer.tsx # 슬라이드 오버 수사 메모장
│   │   ├── ui/
│   │   │   ├── DossierFrame.tsx    # 직각 브래킷 문서 프레임
│   │   │   ├── ClassifiedStamp.tsx # 스탬프 배지
│   │   │   ├── RedactedText.tsx    # 검열 텍스트 인터랙션 컴포넌트
│   │   │   ├── GlitchText.tsx      # 절제된 글리치 효과 (reduced-motion 대응)
│   │   │   └── ConfirmResetModal.tsx # 2단계 초기화 확인 모달
│   │   └── forensics/
│   │       ├── EvidenceViewer.tsx  # 증거 타입별 분기 컨테이너
│   │       ├── PhotoZoomViewer.tsx # EV-08 확대/패닝/감식 핫스팟 뷰어 + SVG 현장 이미지
│   │       └── AudioSignalPlayer.tsx # EV-06 웨이브폼 + Web Audio 신호 재생 + 동기화 대본
│   └── pages/
│       ├── IntroPage.tsx           # 01 Intro
│       ├── CaseArchivePage.tsx     # 02 Case Archive
│       ├── CaseBriefingPage.tsx    # 03 Case Briefing
│       ├── EvidenceRoomPage.tsx    # 04 Evidence Room
│       ├── PersonDatabasePage.tsx  # 05 Person Database
│       ├── TimelinePage.tsx        # 06 Timeline
│       ├── DeductionBoardPage.tsx  # 07 Deduction Board (@xyflow/react)
│       └── FinalReportPage.tsx     # 08 Final Report
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 3. 핵심 데이터 스키마 (`src/types/case.ts`)

새로운 사건(`CASE 002` 등)을 UI 코드 수정 없이 추가할 수 있도록 모든 사건은 `CasePackage` 인터페이스를 준수한다.

```typescript
export type EvidenceType = 'document' | 'log' | 'email' | 'audio' | 'photo' | 'message';
export type EdgeRelationType = 'SUPPORTS' | 'CONTRADICTS' | 'TIMELINE_LINK';
export type EndingId = 'TRUTH_RECOVERED' | 'PARTIAL_EXPOSURE' | 'MISDIRECTED_VERDICT';

export interface CaseMeta {
  id: string;                 // e.g. 'case-001'
  code: string;               // 'CASE 001'
  titleKo: string;            // '사라진 47분'
  titleEn: string;            // 'THE MISSING 47 MINUTES'
  incidentDate: string;       // '2026-10-14'
  location: string;
  officialStatus: string;     // 'CLOSED // SELF-ABSCONDING'
  summaryOfficial: string;
  informantAlias: string;     // 'NODE-47'
  informantMessage: string;
  terminalWarning: string;    // '당신이 보고 있는 기록은 진실이 아니다.'
  objectives: string[];
}

export interface EvidenceItem {
  id: string;                 // 'EV-01' ~ 'EV-14'
  caseId: string;
  type: EvidenceType;
  title: string;
  timestamp: string;          // '2026-10-14 22:04:12'
  source: string;
  classification: 'OFFICIAL' | 'RECOVERED' | 'INTERCEPTED';
  summary: string;
  linkedPersonIds: string[];
  linkedTimelineIds: string[];
  content: EvidencePayload;   // 유형별 구조화 본문(로그 라인, 메일 헤더, 녹취 트랙, 사진 핫스팟 등)
  interactiveTrigger?: {
    id: string;
    label: string;
    revealedDetail: string;
  };
}

export interface PersonProfile {
  id: string;                 // 'P-01' ~ 'P-07'
  name: string;
  nameEn: string;
  age: number;
  role: string;
  clearance: string;
  status: 'MISSING' | 'ACTIVE';
  avatarSeed: string;         // 자체 생성 저채도 SVG 실루엣/포트레이트 식별자
  bio: string;
  officialStatement: string;
  contradictions: Array<{
    evidenceId: string;       // 해당 증거 열람 시에만 UI에 교차 노출
    claimExcerpt: string;
    contradictionSummary: string;
  }>;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;          // '22:04:12'
  layer: 'OFFICIAL' | 'RECOVERED' | 'BOTH';
  isInBlackoutWindow: boolean;
  zone: 'B3_LAB' | 'B2_DOCK' | 'GATE_EXT';
  title: string;
  description: string;
  involvedPersonIds: string[];
  evidenceId?: string;
}
```

---

## 4. 상태 관리 및 영속화 (`Zustand + LocalStorage`)

### 4.1 저장 구조 분리 원칙
- 정적 사건 데이터(`evidences`, `persons`, `timeline`)는 번들에 포함되어 있으므로 `LocalStorage`에 중복 저장하지 않는다.
- `LocalStorage`에는 **사용자 조사 상태(ID 참조값, 좌표, 메모, 설정)**만 정규화하여 저장한다.

```typescript
export interface CaseProgressState {
  briefingViewed: boolean;
  inspectedEvidenceIds: string[];      // 열람 완료한 EV-xx
  pinnedEvidenceIds: string[];         // 핀 고정한 핵심 증거
  unlockedForensicIds: string[];       // 확대/해독으로 찾아낸 세부 단서 ID
  inspectedPersonIds: string[];        // 프로필 열람한 P-xx
  personTags: Record<string, 'UNCLASSIFIED' | 'SUSPECT' | 'WITNESS' | 'VICTIM'>;
  timelineRecoveredVisited: boolean;
  quickMemoText: string;
  boardNodes: DeductionNode[];         // React Flow 노드 목록 (초기 기본 2~3개 시드 또는 빈 보드)
  boardEdges: DeductionEdge[];         // React Flow 연결선 목록
  reportDraft: ReportSubmission;
  verdictResult: VerdictResult | null;
  lastUpdatedAt: string;
}

export interface InvestigationStoreState {
  activeCaseId: string;
  audioEnabled: boolean;
  ambientEnabled: boolean;
  volume: number;
  cases: Record<string, CaseProgressState>;
  // Actions...
}
```

### 4.2 데이터 손상 방지 및 초기화
- `zustand/middleware`의 `persist` 사용 시 `name: 'case-404-state-v1'`, `version: 1` 명시.
- `resetCaseProgress(caseId)` 호출 시 해당 사건 상태만 초기값(`createInitialCaseProgress`)으로 깔끔하게 되돌린다.
- `resetAllData()` 호출 시 전체 스토어 및 `LocalStorage` 키 초기화.

---

## 5. 추리 보드(`@xyflow/react`) 설계 상세

- **커스텀 노드 3종**:
  - `evidence`: 증거 ID, 타입 아이콘, 제목, 핀 상태, `[보기]` 버튼(상세 모달 또는 Evidence Room 점프).
  - `person`: 인물 코드, 이름, 직책, 조사관 태그, 상태 배지.
  - `memo`: 인라인 텍스트에어리어(`nodrag` 클래스 적용으로 텍스트 선택/입력 시 노드 드래그 충돌 방지!), 카드 색상 3종(`DEFAULT`, `ALERT #E5484D`, `GOLD #C5A46D`), 삭제 버튼.
- **커스텀 엣지 (`RelationEdge`)**:
  - `BaseEdge` + `EdgeLabelRenderer`를 사용하여 연결선 중앙에 클릭 가능한 관계 배지(`근거`, `모순`, `인과`)와 삭제(`×`) 버튼 제공.
- **시드 보드 정책**:
  - 처음 `Deduction Board`에 들어갔을 때 완전히 텅 빈 화면의 막막함을 줄이기 위해, **한도윤(`P-01`) + 공식 보고서(`EV-01`) + PC 경고문(`EV-02`) 3개 초기 노드만 정돈된 시작점으로 시드 배치**해 두고, 나머지 증거/인물은 좌측 팔레트나 `Evidence Room`의 `[보드로 보내기]`로 자유롭게 추가하게 설계한다.

---

## 6. 정적 리소스 및 저작권 관리 전략

1. **오디오 리소스**: 외부 무료 음원 링크 깨짐이나 저작권 분쟁을 원천 차단하기 위해, `Web Audio API`로 생성한 저주파 서버 앰비언스, UI 클릭음, `EV-06` 무전 대역폭 노이즈·톤 신호를 사용한다.
2. **시각·증거 이미지 리소스 (`EV-08` 현장 사진 등)**: 외부 스톡 사진 대신 **고해상도 커스텀 SVG + Canvas 포렌식 렌더링(어두운 복도 비상계단 도어 센서 절연테이프 텍스처·니트릴 파편 오버레이, 멈춘 손목시계 매크로 도면)**을 자체 제작하여 저작권 문제 없이 선명한 300% 확대 감식이 가능하게 한다.
3. **인물 포트레이트**: 실존 인물 초상권 이슈를 완전히 피하기 위해, 인물별 고유 특징(안경, 연구가운, 정장 칼라, ID 바코드)을 반영한 **저채도 벡터 실루엣/하프톤 도시에 아바타**를 자체 제작한다.
