import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  FastForward,
  Play,
  Radio,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DossierFrame } from '../components/ui/DossierFrame';
import { GlitchText } from '../components/ui/GlitchText';
import { CASE_LIST } from '../data/cases';
import { audioEngine } from '../lib/audioEngine';
import { calculateCaseProgress } from '../lib/progressCalculator';
import {
  createInitialCaseProgress,
  useInvestigationStore,
} from '../store/useInvestigationStore';

const BOOT_LOGS = [
  'ARCHIVE-04 TERMINAL v2.6 // SECURE TUNNEL ESTABLISHED',
  'MOUNTING CLASSIFIED PARTITION: /VAULT/CASE-404...',
  'ALERT: NODE-47 ENCRYPTED PACKET INTERCEPTED [14 FILES]',
  'TARGET DOSSIER: CASE 001 — THE MISSING 47 MINUTES',
  'WARNING: OFFICIAL RECORD INTEGRITY CHECK FAILED',
] as const;

export function IntroPage() {
  const navigate = useNavigate();
  const enterSystem = useInvestigationStore((s) => s.enterSystem);
  const audioEnabled = useInvestigationStore((s) => s.audioEnabled);
  const case001Progress = useInvestigationStore((s) => s.cases['case-001']);

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const [visibleLineCount, setVisibleLineCount] = useState<number>(
    prefersReducedMotion ? BOOT_LOGS.length : 1
  );
  const [sequenceSkipped, setSequenceSkipped] = useState(prefersReducedMotion);

  useEffect(() => {
    if (sequenceSkipped || visibleLineCount >= BOOT_LOGS.length) return;
    const timer = window.setTimeout(() => {
      setVisibleLineCount((prev) => prev + 1);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [visibleLineCount, sequenceSkipped]);

  const case001 = CASE_LIST[0];
  const progressState = case001Progress ?? createInitialCaseProgress();
  const breakdown = calculateCaseProgress(case001, progressState);

  const hasSavedInvestigation =
    progressState.briefingViewed ||
    progressState.inspectedEvidenceIds.length > 0 ||
    progressState.inspectedPersonIds.length > 0 ||
    progressState.quickMemoText.trim().length > 0 ||
    Boolean(progressState.verdictResult);

  const handleSkip = () => {
    setSequenceSkipped(true);
    setVisibleLineCount(BOOT_LOGS.length);
  };

  const handleEnter = (withAudio: boolean, directToCase = false) => {
    enterSystem(withAudio);
    if (withAudio) {
      audioEngine.syncSettings(true, true, 0.45);
      audioEngine.playDocOpen();
    }
    navigate(directToCase ? '/case/case-001/briefing' : '/cases');
  };

  const bootComplete = visibleLineCount >= BOOT_LOGS.length;

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      {/* 상단 시스템 메타 바 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F0EB]/12 pb-3 font-mono-data text-[11px] tracking-[0.16em] text-[#777B82] uppercase">
        <div className="flex items-center gap-2 text-[#C5A46D]">
          <Radio className="h-3.5 w-3.5" />
          <span>NODE-47 RELAY // CLEARANCE: OMEGA-TRACE</span>
        </div>
        {!bootComplete && (
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 border border-[#F1F0EB]/20 px-2.5 py-1 text-[10px] text-[#F1F0EB] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D] focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
          >
            <FastForward className="h-3 w-3" />
            <span>SKIP SEQUENCE</span>
          </button>
        )}
      </div>

      {/* 비대칭 에디토리얼 메인 레이아웃 (7 : 5) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <DossierFrame
            code="SYSTEM ACCESS // ARCHIVE-04"
            label="CLASSIFIED TERMINAL"
            accent="crimson"
            className="h-full"
          >
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 border border-[#E5484D]/60 bg-[#E5484D]/10 px-2 py-0.5 font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#E5484D] uppercase">
                  <span>HTTP 404 // SEALED DOSSIERS</span>
                </div>
                <h1 className="font-display mt-4 text-5xl font-bold tracking-[-0.04em] text-[#F1F0EB] uppercase sm:text-6xl">
                  CASE 404
                </h1>
                <p className="font-display mt-2 text-base font-semibold tracking-[0.24em] text-[#E5484D] uppercase sm:text-lg">
                  THE TRUTH IS NOT FOUND.
                </p>
              </div>

              <div className="border-l-2 border-[#E5484D] bg-[#0C0D0F] p-4">
                <p className="font-mono-data text-[10px] tracking-[0.16em] text-[#777B82] uppercase">
                  INTERCEPTED WORKSTATION MEMORY // CASE 001
                </p>
                <GlitchText
                  as="p"
                  text="“당신이 보고 있는 기록은 진실이 아니다.”"
                  className="mt-2 text-lg font-semibold text-[#F1F0EB] sm:text-xl"
                />
              </div>

              <p className="text-sm leading-relaxed text-[#A2A6AE] keep-all">
                공식 수사 시스템에서 <span className="font-mono-data text-[#F1F0EB]">404</span> 처리되어
                봉인된 사건의 기밀 패킷이 익명의 제보자(<span className="font-mono-data text-[#C5A46D]">NODE-47</span>)로부터
                전달되었습니다. 독립 감찰 조사관 권한으로 아카이브에 접속해 모순된 진술과 사라진 47분의 진실을 복원하십시오.
              </p>

              {/* 진입 버튼 그룹 */}
              <div className="space-y-3 pt-2">
                {hasSavedInvestigation && (
                  <button
                    type="button"
                    onClick={() => handleEnter(audioEnabled, true)}
                    className="flex w-full items-center justify-between border border-[#C5A46D] bg-[#C5A46D]/15 px-4 py-3 font-mono-data text-xs font-semibold tracking-[0.12em] text-[#C5A46D] uppercase transition-colors hover:bg-[#C5A46D] hover:text-[#0C0D0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
                  >
                    <span className="flex items-center gap-2">
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        이어서 수사하기 — {case001.meta.code} ({breakdown.totalPercent}%)
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleEnter(true, false)}
                    className="inline-flex flex-1 items-center justify-center gap-2 bg-[#F1F0EB] px-4 py-3 font-mono-data text-xs font-semibold tracking-[0.12em] text-[#0C0D0F] uppercase transition-colors hover:bg-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>[ 접속 및 사운드 활성화 ]</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEnter(false, false)}
                    className="inline-flex flex-1 items-center justify-center gap-2 border border-[#F1F0EB]/25 bg-[#0C0D0F] px-4 py-3 font-mono-data text-xs tracking-[0.12em] text-[#F1F0EB] uppercase transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
                  >
                    <VolumeX className="h-4 w-4" />
                    <span>[ 무음 모드로 접속 ]</span>
                  </button>
                </div>
              </div>
            </div>
          </DossierFrame>
        </motion.div>

        {/* 우측: 부팅 로그 및 패킷 프리뷰 */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <DossierFrame
            code="BOOT SEQUENCE LOG"
            label={bootComplete ? 'READY' : 'SYNCING'}
            accent={bootComplete ? 'brass' : 'default'}
            className="h-full"
          >
            <div className="flex h-full flex-col justify-between space-y-5">
              <div className="border border-[#F1F0EB]/10 bg-[#0C0D0F] p-4 font-mono-data text-xs leading-relaxed">
                {BOOT_LOGS.slice(0, visibleLineCount).map((line, index) => {
                  const isAlert =
                    line.startsWith('ALERT') || line.startsWith('WARNING');
                  return (
                    <div
                      key={line}
                      className={`mb-2 last:mb-0 ${
                        isAlert ? 'text-[#E5484D]' : 'text-[#A2A6AE]'
                      }`}
                    >
                      <span className="mr-2 text-[#777B82]">
                        {String(index + 1).padStart(2, '0')}&gt;
                      </span>
                      <span>{line}</span>
                    </div>
                  );
                })}
                {!bootComplete && (
                  <span className="inline-block h-3.5 w-2 animate-pulse bg-[#C5A46D] align-middle" />
                )}
              </div>

              <div className="space-y-3 border-t border-[#F1F0EB]/10 pt-4">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                  <div>
                    <p className="font-mono-data text-[11px] font-semibold tracking-wider text-[#F1F0EB] uppercase">
                      TRANSMISSION METADATA
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#777B82] keep-all">
                      수신 패킷 14종(문서·로그·이메일·녹취·감식사진·메시지)과 관련 인물 7명의 진술서가 대기 중입니다.
                      사운드는 브라우저 정책상 버튼 클릭 후 활성화되며, 상단 바에서 언제든 음소거할 수 있습니다.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </DossierFrame>
        </motion.div>
      </div>
    </div>
  );
}
