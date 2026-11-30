# CASE 404 — THE TRUTH IS NOT FOUND.

> **인터랙티브 미스터리 수사 웹사이트**  
> 영화 속 비밀 수사 단말기에 접속한 듯한 몰입형 추리 경험 프로젝트

- **배포 URL**: https://qkrwnsdyds5-star.github.io/case-404/
- **저장소**: https://github.com/qkrwnsdyds5-star/case-404

---

## 1. 프로젝트 개요

**CASE 404**는 상업 서비스 운영이 아닌 **웹 디자인, Dark Editorial / Industrial UI/UX, 인터랙티브 애니메이션, 노드 기반 추리 보드 및 사용자 경험 설계**를 탐구하기 위해 제작한 개인 프로젝트입니다.

사용자는 비공개 감찰 네트워크(`ARCHIVE-04`)에 접속한 조사관이 되어, 공식 기록상 `404` 처리되어 종결된 기밀 사건의 원시 로그와 증거를 교차 검증하고 진실을 밝혀냅니다.

### 첫 번째 사건 — CASE 001: 사라진 47분 (`THE MISSING 47 MINUTES`)
- 민간 연구시설에서 47분간(`22:13 ~ 23:00`) 모든 디지털 기록이 사라지고 프로젝트 총괄 책임자 **한도윤**이 실종됩니다.
- 연구원 PC에 남은 문장: *"당신이 보고 있는 기록은 진실이 아니다."*
- 익명의 제보자(`NODE-47`)가 보낸 기밀 패킷을 토대로 **14종의 증거**, **7명의 인물 진술**, **29개의 타임라인 기록**을 대조해 숨겨진 진실과 3대 엔딩에 도달해야 합니다.

---

## 2. 기술 스택

- **Core**: React 19, TypeScript, Vite 6
- **Styling & Motion**: Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **Routing**: React Router (`HashRouter` — GitHub Pages 정적 호스팅 404 방지)
- **Interactive Board**: React Flow (`@xyflow/react`)
- **State & Persistence**: Zustand (`persist` + LocalStorage), 정적 데이터 분리 구조
- **Audio & Forensics**: Web Audio API 합성 사운드 엔진 & 자체 SVG/Canvas 포렌식 그래픽

---

## 3. 로컬 실행 및 빌드 검증

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 타입 체크 및 프로덕션 빌드 (dist/ 생성)
npm run build

# 빌드 결과물 로컬 프리뷰 (/case-404/ 경로 포함)
npm run preview
```

---

## 4. 프로젝트 문서 (`docs/`)

- [PROJECT_PLAN.md](./docs/PROJECT_PLAN.md) — 프로젝트 전체 기획서
- [STORY_BIBLE.md](./docs/STORY_BIBLE.md) — 세계관, 사건 스토리 및 등장인물 설정
- [GAME_DESIGN.md](./docs/GAME_DESIGN.md) — 추리 시스템, 증거, 정답 및 엔딩 구조
- [FEATURE_SPEC.md](./docs/FEATURE_SPEC.md) — 페이지별 상세 기능 명세서
- [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — 디자인 시스템 및 UI/UX 가이드
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — 기술 스택, 데이터 구조 및 컴포넌트 설계
- [DEVELOPMENT_ROADMAP.md](./docs/DEVELOPMENT_ROADMAP.md) — 단계별 개발 계획
- [DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md) — GitHub 업로드 및 배포 계획

---

## 5. 안내 및 저작권

- 본 프로젝트에 등장하는 모든 기업, 기관, 사건 및 인물은 **100% 가상의 창작 설정**입니다.
- 시각·음향 리소스는 저작권 분쟁 없이 활용할 수 있도록 자체 생성 그래픽(SVG/Canvas) 및 Web Audio API 합성 엔진을 기반으로 구성됩니다.
