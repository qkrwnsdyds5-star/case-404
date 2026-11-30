import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate, useParams } from 'react-router';
import { getCaseById } from '../../data/cases';
import { audioEngine } from '../../lib/audioEngine';
import { calculateCaseProgress } from '../../lib/progressCalculator';
import {
  createInitialCaseProgress,
  useInvestigationStore,
} from '../../store/useInvestigationStore';
import { ConfirmResetModal } from '../ui/ConfirmResetModal';
import { DossierFrame } from '../ui/DossierFrame';
import { CaseNavigation } from './CaseNavigation';
import { QuickMemoDrawer } from './QuickMemoDrawer';
import { TopCommandBar } from './TopCommandBar';

export function CaseLayout() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const casePkg = getCaseById(caseId);

  const [memoOpen, setMemoOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const audioEnabled = useInvestigationStore((s) => s.audioEnabled);
  const ambientEnabled = useInvestigationStore((s) => s.ambientEnabled);
  const volume = useInvestigationStore((s) => s.volume);
  const caseProgress = useInvestigationStore(
    (s) => (caseId ? s.cases[caseId] : undefined)
  );
  const setActiveCaseId = useInvestigationStore((s) => s.setActiveCaseId);
  const setQuickMemoText = useInvestigationStore((s) => s.setQuickMemoText);
  const resetCaseProgress = useInvestigationStore((s) => s.resetCaseProgress);

  useEffect(() => {
    audioEngine.syncSettings(audioEnabled, ambientEnabled, volume);
  }, [audioEnabled, ambientEnabled, volume]);

  useEffect(() => {
    if (casePkg) {
      setActiveCaseId(casePkg.meta.id);
    }
  }, [casePkg, setActiveCaseId]);

  if (!casePkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <DossierFrame
          code="CASE 404 // NOT FOUND"
          label="INVALID DOSSIER"
          accent="crimson"
        >
          <h1 className="font-display text-2xl font-bold text-[#E5484D] uppercase">
            사건 파일을 찾을 수 없습니다
          </h1>
          <p className="mt-2 text-sm text-[#A2A6AE]">
            요청한 사건 코드({caseId})가 아카이브에 등록되어 있지 않습니다.
          </p>
          <Link
            to="/cases"
            className="mt-5 inline-block bg-[#F1F0EB] px-4 py-2 font-mono-data text-xs font-semibold text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
          >
            [ 아카이브로 이동 ]
          </Link>
        </DossierFrame>
      </div>
    );
  }

  const progressState = caseProgress ?? createInitialCaseProgress();
  const breakdown = calculateCaseProgress(casePkg, progressState);
  const unreadEvidenceCount = Math.max(
    0,
    casePkg.evidences.length - progressState.inspectedEvidenceIds.length
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#0C0D0F] text-[#F1F0EB]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-[#C5A46D] focus:bg-[#0C0D0F] focus:px-3 focus:py-2 focus:font-mono-data focus:text-xs focus:text-[#C5A46D]"
      >
        본문으로 바로가기
      </a>
      <TopCommandBar
        caseMeta={casePkg.meta}
        progress={breakdown}
        memoOpen={memoOpen}
        hasMemoContent={progressState.quickMemoText.trim().length > 0}
        onToggleMemo={() => setMemoOpen((prev) => !prev)}
        onOpenReset={() => setResetOpen(true)}
      />

      <div className="flex flex-1 flex-col lg:flex-row">
        <CaseNavigation
          caseId={casePkg.meta.id}
          unreadEvidenceCount={unreadEvidenceCount}
          personCount={casePkg.persons.length}
          hasVerdict={Boolean(progressState.verdictResult)}
        />

        <main id="main-content" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet context={{ casePkg, progressState, breakdown }} />
        </main>
      </div>

      <QuickMemoDrawer
        open={memoOpen}
        caseCode={casePkg.meta.code}
        memoText={progressState.quickMemoText}
        onChangeMemo={(text) => setQuickMemoText(casePkg.meta.id, text)}
        onClose={() => setMemoOpen(false)}
      />

      <ConfirmResetModal
        open={resetOpen}
        caseCode={casePkg.meta.code}
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetCaseProgress(casePkg.meta.id);
          setResetOpen(false);
          navigate(`/case/${casePkg.meta.id}/briefing`);
        }}
      />
    </div>
  );
}
