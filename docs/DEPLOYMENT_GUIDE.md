# DEPLOYMENT_GUIDE.md — GitHub 업로드 및 GitHub Pages 배포 가이드

> **문서 목적**: 과거 React + Vite 프로젝트에서 발생했던 GitHub 업로드 및 GitHub Pages 배포 실패 원인을 사전에 차단하고, `CASE 404`가 로컬 빌드부터 자동 배포까지 안정적으로 동작하도록 표준 구성과 절차를 정의한다.

---

## 1. 실패 원인 사전 차단 체크리스트 (과거 이슈 방지 6대 원칙)

| 흔한 실패 원인 | CASE 404 해결 전략 |
| :--- | :--- |
| **1. `node_modules` 업로드 시도** | `.gitignore`에 `node_modules/`, `dist/`, `.env*`, `*.local`을 최초 커밋 전부터 반드시 포함한다. |
| **2. Vite `base` 경로 누락 (빈 화면/JS 404)** | GitHub Pages 프로젝트 사이트(`https://<user>.github.io/<repo>/`) 기준 `vite.config.ts`에 `base: '/case-404/'`를 명시한다. *(리포지토리 이름과 일치 필수)* |
| **3. `BrowserRouter` 사용 시 새로고침 404** | GitHub Pages는 SPA 서버 리라이트를 지원하지 않으므로 `react-router`의 **`HashRouter`** (`#/cases` 형태)를 사용해 새로고침·직접 링크 접속 시에도 404가 발생하지 않게 한다. |
| **4. 정적 리소스 절대 경로 깨짐** | 이미지·에셋 경로는 ES `import` 또는 `${import.meta.env.BASE_URL}assets/...`를 사용해 `base` 경로가 자동 반영되도록 한다. |
| **5. Jekyll 빌드에 의한 에셋 누락** | `public/.nojekyll` 빈 파일을 추가해 GitHub Pages가 Jekyll 처리를 건너뛰게 한다. |
| **6. 로컬 환경에만 의존하는 수동 `gh-pages` 브랜치 배포** | **GitHub Actions 공식 워크플로**(`.github/workflows/deploy.yml`)로 `main` 브랜치 푸시 시 클린 환경에서 `npm ci && npm run build` 후 자동 배포한다. |

---

## 2. 필수 설정 파일 표준 명세

### 2.1 `.gitignore` (프로젝트 루트)
```gitignore
# Dependencies
node_modules/

# Build output
dist/
dist-ssr/

# Local & Env
.env
.env.local
.env.*.local
*.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Editor & OS
.vscode/*
!.vscode/extensions.json
.idea/
.DS_Store
Thumbs.db
```

### 2.2 `vite.config.ts`
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // 확정 GitHub 저장소: https://github.com/qkrwnsdyds5-star/case-404
  // 배포 URL: https://qkrwnsdyds5-star.github.io/case-404/
  base: '/case-404/',
});
```

### 2.3 GitHub Actions 워크플로 (`.github/workflows/deploy.yml`)
```yaml
name: Deploy CASE 404 to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

---

## 3. 확정 업로드 환경 및 절차 (GitHub Desktop 기준)

2026-11-30 현재 작업 PC 점검 결과 및 확정 사항:
- **대상 저장소**: `https://github.com/qkrwnsdyds5-star/case-404`
- **예상 배포 URL**: `https://qkrwnsdyds5-star.github.io/case-404/`
- **Node.js `v20.18.0` / npm `10.8.2`**: 설치 완료 (Vite 및 빌드 검증 즉시 가능).
- **PowerShell PATH 내 `git` / `gh` CLI**: 현재 미등록(`not recognized`).
- **업로드 방식 (확정)**: 로컬 설치 확인된 **GitHub Desktop**(`%LOCALAPPDATA%\GitHubDesktop\GitHubDesktop.exe`) 사용.

### GitHub Desktop 업로드 절차
1. GitHub Desktop 실행 → `File > Add local repository`로 `c:\Users\User\Desktop\case-404` 선택 (신규 저장소 초기화 시 `Create a repository` 클릭, 또는 이미 `qkrwnsdyds5-star/case-404`를 클론/연동해 둔 경우 그대로 사용).
2. `Changes` 탭에서 `node_modules` 폴더가 포함되지 않고 `.gitignore`가 정상 작동 중인지 확인.
3. 커밋 후 상단 `Push origin` 또는 `Publish repository` 실행 (`main` 브랜치 기준).

---

## 4. 배포 및 사전 검증 절차 (Step-by-Step)

### 4.1 로컬 빌드 & 프리뷰 검증 (커밋 전 필수)
```powershell
# 1. 프로덕션 빌드 오류 및 TypeScript 타입 에러 검증
npm run build

# 2. 빌드된 dist/ 산출물을 base 경로('/case-404/') 포함 상태로 로컬 미리보기
npm run preview
```
- `npm run preview` 출력 URL(예: `http://localhost:4173/case-404/`)로 브라우저 접속 후:
  - 화면이 정상 렌더링되는지 확인
  - 브라우저 개발자 도구(F12) `Console` 및 `Network` 탭에 404/스크립트 에러가 없는지 확인
  - `#/cases`, `#/case/case-001/evidence` 상태에서 **F5 새로고침** 시 정상 유지되는지 확인

### 4.2 GitHub 저장소 및 Pages 설정 (최초 1회)
1. 저장소 `https://github.com/qkrwnsdyds5-star/case-404`의 공개 범위(`Public` 권장 — 무료 계정에서 Private 저장소는 GitHub Pages 미지원 가능)를 확인한다.
2. GitHub Desktop을 통해 로컬 프로젝트를 `main` 브랜치로 푸시한다.
3. GitHub 저장소 페이지 → **Settings > Pages > Build and deployment > Source**를 `Deploy from a branch`가 아닌 **`GitHub Actions`**로 선택한다.
4. `Actions` 탭에서 `Deploy CASE 404 to GitHub Pages` 워크플로가 초록색 체크로 완료되면 `https://qkrwnsdyds5-star.github.io/case-404/` 접속을 확인한다.

---

## 5. `README.md` 포함 필수 항목

Phase 1 구축 시 프로젝트 루트에 아래 항목을 포함한 `README.md`를 함께 작성한다:
- 프로젝트 소개 (`CASE 404 — THE TRUTH IS NOT FOUND.`) 및 스크린샷/데모 링크
- 주요 기능 및 첫 번째 사건(`CASE 001: 사라진 47분`) 소개
- 기술 스택 및 아키텍처 요약
- 로컬 실행 및 빌드 명령어 (`npm install`, `npm run dev`, `npm run build`, `npm run preview`)
- 저작권 및 리소스 안내 (가상 창작물 명시, 자체 합성 오디오/그래픽 안내)
