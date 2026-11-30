# DEVELOPMENT_ROADMAP.md — 단계별 개발 계획

> **문서 목적**: `CASE 404`를 한 번에 일괄 개발하지 않고, **환경 및 배포 파이프라인 검증 → 코어 아키텍처 → 수사 뷰 → 인터랙티브 추리 보드 → 최종 판정 및 사운드·접근성 폴리싱** 순으로 안전하게 구축하기 위한 마일스톤을 정의한다.

---

## 개발 진행 원칙

1. **초기 배포 우선 검증 (Deploy-First Smoke Test)**: 기능을 잔뜩 만든 뒤 마지막에 배포를 시도하다 실패하는 위험을 없애기 위해, **Phase 1 직후 최소 골격으로 GitHub Pages 테스트 배포를 먼저 성공**시킨다.
2. **단계별 기술 근거 명시**: 각 단계마다 무엇을 만드는지뿐만 아니라 왜 이 순서로 구현하는지 기술적 이유를 기록한다.
3. **매 단계 실브라우저 검증**: 모든 Phase 종료 시 `npm run build` + `npm run preview` 실행 후 실제 브라우저에서 렌더링, 콘솔 에러 0건, 상태 저장, 반응형 레이아웃을 직접 확인한다.

---

## 단계별 개발 로드맵

### Phase 0: 기획 및 설계 승인 (현재 완료 단계)
- **목적**: 세계관, 사건 논리, 디자인 토큰, 데이터 스키마, 배포 전략을 코드 작성 전에 확정한다.
- **산출물**: `docs/` 내 기획·설계 문서 8종.
- **다음 단계 진입 조건**: 사용자의 기획 검토 및 결정 필요 사항 승인.

---

### Phase 1: 프로젝트 환경 구축 & GitHub Pages 테스트 배포
- **구현 목적**: React + Vite + TypeScript + Tailwind v4 + React Router(`HashRouter`) 기반의 프로젝트 골격을 세우고, 초기 상태로 GitHub 저장소 업로드 및 GitHub Actions 자동 배포 파이프라인을 **사전 검증**한다.
- **기술적 이유**: 이전 프로젝트에서 겪은 GitHub 업로드·배포 실패를 초기 단계에서 원천 차단하고, `base` 경로 및 정적 리소스 로딩이 실제 GitHub Pages URL에서 정상 작동함을 일찍 확정한다.
- **작업 목록**:
  1. Vite + React + TS 초기화 및 검증된 의존성 설치 (`tailwindcss`, `@tailwindcss/vite`, `react-router`, `motion`, `lucide-react`, `@xyflow/react`, `zustand`)
  2. `.gitignore`, `vite.config.ts`(`base` 설정), `public/.nojekyll`, `.github/workflows/deploy.yml`, `README.md` 작성
  3. 폰트(`Space Grotesk`, `Pretendard`, `JetBrains Mono`) 및 디자인 시스템 컬러 토큰(`#0C0D0F`, `#181A1E`, `#F1F0EB`, `#E5484D`, `#C5A46D`) 세팅
  4. 최소 스모크 테스트 화면(CASE 404 부팅 타이틀 + 라우팅 테스트) 구현
- **검증 게이트**:
  - `npm run build` & `npm run preview` 무에러 통과
  - GitHub 푸시 및 GitHub Pages 실 URL 접속·새로고침 정상 동작 확인

---

### Phase 2: 사건 데이터 계층, Zustand 스토어 및 글로벌 셸 구축
- **구현 목적**: UI가 데이터를 소비할 수 있는 견고한 데이터 모델(`case-001`)과 `LocalStorage` 영속 상태 관리를 완성하고, 모든 사건 화면이 공유하는 단말기 프레임(`CaseLayout`)을 만든다.
- **기술적 이유**: 데이터 스키마와 진행률 계산·채점 순수 함수를 UI보다 먼저 작성해 단위 검증하면, 이후 8개 페이지 개발 시 상태 불일치나 버그가 급격히 줄어든다.
- **작업 목록**:
  1. `src/types/` 타입 정의 및 `src/data/cases/case-001/` (`meta.ts`, `evidences.ts`, `persons.ts`, `timeline.ts`, `solution.ts`) 작성
  2. `useInvestigationStore.ts` (`Zustand + persist`) 및 `progressCalculator.ts` 구현
  3. 공통 셸(`TopCommandBar`, `CaseNavigation`, `QuickMemoDrawer`, `ConfirmResetModal`)과 기밀 문서 UI 프리미티브(`DossierFrame`, `ClassifiedStamp`, `GlitchText`, 노이즈/스캔라인 오버레이) 구현
- **검증 게이트**:
  - 브라우저에서 페이지 새로고침 후 메모 및 토글 상태 `LocalStorage` 유지 확인
  - 진행 초기화 모달 동작 및 콘솔 에러 0건 확인

---

### Phase 3: Intro, Case Archive, Case Briefing 구현
- **구현 목적**: 사용자의 첫 접속 경험부터 사건 선택, 공식 보고서 대비 브리핑까지의 서사 도입부를 완성한다.
- **기술적 이유**: 인트로의 사운드 활성화 게이트(Web Audio Autoplay 정책 대응)와 브리핑의 핵심 경고문 연출을 먼저 확립해 전체 톤앤매너 기준점을 잡는다.
- **작업 목록**:
  1. `IntroPage`: 부팅 타이핑 연출(스킵 가능), 사운드/무음 진입 버튼, 기존 진행 이어하기 감지
  2. `CaseArchivePage`: CASE 001 상태 카드(실시간 진행률 반영), 필터, 차기 사건 예고 슬롯
  3. `CaseBriefingPage`: 공식 보고서(`[REDACTED]` 인터랙션) vs `NODE-47` 제보 및 `"당신이 보고 있는 기록은 진실이 아니다."` 글리치 패널
- **검증 게이트**:
  - 브라우저에서 Intro → Archive → Briefing 흐름, 타이핑 스킵, 진행률 10% 반영 확인

---

### Phase 4: Evidence Room, Person Database, Timeline 구현
- **구현 목적**: 수사의 핵심 3축인 증거 열람·분석, 인물 진술 모순 대조, 타임라인 교차 검증 기능을 완비한다.
- **기술적 이유**: 각 증거 유형(`document`, `log`, `email`, `audio`, `photo`, `message`)별 전용 포렌식 뷰어가 핵심 추리 단서를 제공하므로, 보드 및 최종 보고서 연결 전에 데이터 교차 연동이 완벽히 작동해야 한다.
- **작업 목록**:
  1. `EvidenceRoomPage`: 검색·유형 필터·상태 필터 + 6종 뷰어(특히 `PhotoZoomViewer` 확대/패닝/감식 핫스팟, `AudioSignalPlayer` 웨이브폼 및 Web Audio 재생, `EV-02`/`EV-12` 인터랙티브 해독) + 핀 고정/보드로 보내기
  2. `PersonDatabasePage`: 7인 프로필, 조사관 태그 분류, 공식 진술 vs 열람된 증거 기반 모순 자동 하이라이트
  3. `TimelinePage`: `OFFICIAL` / `RECOVERED` 듀얼 레이어 전환, 47분 공백 경고 밴드, 구역·인물 필터 및 증거 점프
- **검증 게이트**:
  - 모든 14개 증거 필터링·검색·열람 및 `EV-06` 오디오 / `EV-08` 사진 확대 정상 동작 브라우저 검증
  - 인물 모순점이 증거 열람 여부에 따라 스포일러 없이 정확히 드러나는지 검증

---

### Phase 5: Deduction Board (`@xyflow/react`) 및 Final Report 구현
- **구현 목적**: 단서를 공간적으로 구조화하는 추리 보드와, 최종 추론을 검증해 3가지 엔딩으로 분기하는 클라이맥스를 완성한다.
- **기술적 이유**: `@xyflow/react` 커스텀 노드 입력 포커스(`nodrag`)와 엣지 상태 영속화, 채점 알고리즘(`verdictEvaluator.ts`)의 정확성을 독립적으로 집중 테스트하기 위함이다.
- **작업 목록**:
  1. `DeductionBoardPage`: 좌측 미배치 팔레트, 커스텀 `EvidenceNode` / `PersonNode` / `MemoNode`, 관계 엣지(`SUPPORTS`, `CONTRADICTS`, `TIMELINE_LINK`) 생성·전환·삭제, 줌/핏/미니맵, 질문 가이드
  2. `FinalReportPage`: 4단계 추리 제출 폼, 채점 및 `ENDING A / B / C` 분기 연출, 수정 재도전 및 초기화 플로우
- **검증 게이트**:
  - 브라우저에서 노드 드래그·연결선 생성/삭제·메모 입력 후 새로고침 시 보드 상태 완벽 복원 확인
  - 3가지 엔딩 시나리오(True / Partial / Misdirected) 모두 수동 시뮬레이션으로 도달 검증

---

### Phase 6: Web Audio 사운드 정교화, 접근성 감사 및 최종 배포
- **구현 목적**: 사운드 경험, `prefers-reduced-motion` 대응, 키보드 내비게이션, 반응형 레이아웃 깨짐 점검을 완료하고 최종 프로덕션 배포를 마무리한다.
- **기술적 이유**: 기능 완성 후 폴리싱 단계에서 시각·청각 피드백 균형과 모바일/태블릿 뷰포트 안정성을 일괄 검증하여 완성도를 끌어올린다.
- **작업 목록**:
  1. `audioEngine.ts` 앰비언스·UI 클릭·스탬프·경고음 튜닝 및 전역 음소거 동기화 점검
  2. `prefers-reduced-motion: reduce` 모드에서 글리치·타이핑·스캔라인 억제 검증
  3. 1920px / 1280px / 768px / 390px 뷰포트 스크린샷·레이아웃 점검
  4. 최종 `npm run build`, `npm run preview` 및 GitHub Pages 프로덕션 배포 확인
- **검증 게이트**:
  - 콘솔 워닝/에러 0건, 모든 버튼 실동작 확인, 프로덕션 배포 URL에서 처음부터 엔딩 A까지 E2E 완주 테스트 완료
