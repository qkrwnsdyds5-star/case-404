import { Suspense, lazy, useEffect } from 'react';
import {
  HashRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router';
import { CaseLayout } from './components/layout/CaseLayout';
import { DossierFrame } from './components/ui/DossierFrame';
import { audioEngine } from './lib/audioEngine';
import { CaseArchivePage } from './pages/CaseArchivePage';
import { CaseBriefingPage } from './pages/CaseBriefingPage';
import { EvidenceRoomPage } from './pages/EvidenceRoomPage';
import { FinalReportPage } from './pages/FinalReportPage';
import { IntroPage } from './pages/IntroPage';
import { PersonDatabasePage } from './pages/PersonDatabasePage';
import { TimelinePage } from './pages/TimelinePage';
import { useInvestigationStore } from './store/useInvestigationStore';

const DeductionBoardPage = lazy(() =>
  import('./pages/DeductionBoardPage').then((m) => ({
    default: m.DeductionBoardPage,
  }))
);

function BoardLoadingFallback() {
  return (
    <div className="border border-[#F1F0EB]/15 bg-[#181A1E] p-8 font-mono-data text-xs text-[#C5A46D]">
      MOUNTING DEDUCTION BOARD WORKSPACE...
    </div>
  );
}

function NotFoundFallback() {
  const location = useLocation();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <DossierFrame
        code="HTTP 404 // ROUTE NOT FOUND"
        label="THE TRUTH IS NOT FOUND"
        accent="crimson"
      >
        <div className="space-y-4">
          <h1 className="font-display text-3xl font-bold text-[#E5484D] uppercase">
            404 — RECORD NOT FOUND
          </h1>
          <p className="text-sm text-[#A2A6AE]">
            요청한 경로(
            <span className="font-mono-data text-[#F1F0EB]">{location.pathname}</span>
            )는 단말기 인덱스에 등록되어 있지 않습니다.
          </p>
          <Link
            to="/"
            className="inline-block bg-[#F1F0EB] px-4 py-2 font-mono-data text-xs font-semibold tracking-wider text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
          >
            [ RETURN TO TERMINAL ]
          </Link>
        </div>
      </DossierFrame>
    </div>
  );
}

function AudioSyncBridge() {
  const audioEnabled = useInvestigationStore((s) => s.audioEnabled);
  const ambientEnabled = useInvestigationStore((s) => s.ambientEnabled);
  const volume = useInvestigationStore((s) => s.volume);

  useEffect(() => {
    audioEngine.syncSettings(audioEnabled, ambientEnabled, volume);
  }, [audioEnabled, ambientEnabled, volume]);

  return null;
}

export function App() {
  return (
    <HashRouter>
      <AudioSyncBridge />
      <div className="bg-industrial-grid relative min-h-screen bg-[#0C0D0F] text-[#F1F0EB]">
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-40"
        />
        <div
          aria-hidden="true"
          className="scanline-overlay pointer-events-none fixed inset-0 z-30 opacity-30"
        />

        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<IntroPage />} />
            <Route path="/cases" element={<CaseArchivePage />} />
            <Route path="/case/:caseId" element={<CaseLayout />}>
              <Route path="briefing" element={<CaseBriefingPage />} />
              <Route path="evidence" element={<EvidenceRoomPage />} />
              <Route path="persons" element={<PersonDatabasePage />} />
              <Route path="timeline" element={<TimelinePage />} />
              <Route
                path="board"
                element={
                  <Suspense fallback={<BoardLoadingFallback />}>
                    <DeductionBoardPage />
                  </Suspense>
                }
              />
              <Route path="report" element={<FinalReportPage />} />
            </Route>
            <Route path="*" element={<NotFoundFallback />} />
          </Routes>
        </div>
      </div>
    </HashRouter>
  );
}

export default App;
