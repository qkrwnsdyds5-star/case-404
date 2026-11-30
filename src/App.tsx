import { HashRouter, Link, Route, Routes, useLocation } from 'react-router';
import { DossierFrame } from './components/ui/DossierFrame';
import { SmokeArchivePage } from './pages/SmokeArchivePage';
import { SmokeBootPage } from './pages/SmokeBootPage';

function NotFoundFallback() {
  const location = useLocation();

  return (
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
          요청한 경로(<span className="font-mono-data text-[#F1F0EB]">{location.pathname}</span>)는
          단말기 인덱스에 등록되어 있지 않습니다.
        </p>
        <Link
          to="/"
          className="inline-block bg-[#F1F0EB] px-4 py-2 font-mono-data text-xs font-semibold tracking-wider text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
        >
          [ RETURN TO ROOT ]
        </Link>
      </div>
    </DossierFrame>
  );
}

export function App() {
  return (
    <HashRouter>
      <div className="bg-industrial-grid relative min-h-screen bg-[#0C0D0F] text-[#F1F0EB]">
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-40"
        />
        <div
          aria-hidden="true"
          className="scanline-overlay pointer-events-none fixed inset-0 z-30 opacity-35"
        />

        <header className="relative z-20 border-b border-[#F1F0EB]/10 bg-[#181A1E]/95">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              to="/"
              className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
            >
              <span className="border border-[#E5484D] px-1.5 py-0.5 font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#E5484D]">
                404
              </span>
              <span className="font-display text-sm font-semibold tracking-[0.14em] text-[#F1F0EB] uppercase">
                CASE 404 // SYSTEM TERMINAL
              </span>
            </Link>
            <span className="font-mono-data text-[11px] tracking-[0.14em] text-[#777B82] uppercase">
              PHASE 1 SMOKE BUILD
            </span>
          </div>
        </header>

        <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <Routes>
            <Route path="/" element={<SmokeBootPage />} />
            <Route path="/archive-check" element={<SmokeArchivePage />} />
            <Route path="*" element={<NotFoundFallback />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}

export default App;
