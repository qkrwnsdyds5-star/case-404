import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  FileSearch,
  Lock,
  MapPin,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ClassifiedStamp } from '../components/ui/ClassifiedStamp';
import { ConfirmResetModal } from '../components/ui/ConfirmResetModal';
import { DossierFrame } from '../components/ui/DossierFrame';
import { CASE_LIST, UPCOMING_CASE_SLOTS } from '../data/cases';
import { audioEngine } from '../lib/audioEngine';
import { calculateCaseProgress } from '../lib/progressCalculator';
import {
  createInitialCaseProgress,
  useInvestigationStore,
} from '../store/useInvestigationStore';

type ArchiveFilter = 'ALL' | 'ACTIVE' | 'RESOLVED';

export function CaseArchivePage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<ArchiveFilter>('ALL');
  const [selectedUpcomingId, setSelectedUpcomingId] = useState<string | null>(
    null
  );
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);

  const audioEnabled = useInvestigationStore((s) => s.audioEnabled);
  const toggleAudio = useInvestigationStore((s) => s.toggleAudio);
  const casesState = useInvestigationStore((s) => s.cases);
  const resetCaseProgress = useInvestigationStore((s) => s.resetCaseProgress);

  const filteredActiveCases = CASE_LIST.filter((pkg) => {
    const prog = casesState[pkg.meta.id] ?? createInitialCaseProgress();
    const isResolved = prog.verdictResult?.endingId === 'TRUTH_RECOVERED';
    if (filter === 'ACTIVE') return !isResolved;
    if (filter === 'RESOLVED') return isResolved;
    return true;
  });

  const showUpcoming = filter === 'ALL';

  const getStatusDisplay = (caseId: string, progressPercent: number) => {
    const prog = casesState[caseId] ?? createInitialCaseProgress();
    if (prog.verdictResult) {
      if (prog.verdictResult.endingId === 'TRUTH_RECOVERED') {
        return { label: 'SOLVED // TRUE END', tone: 'brass' as const };
      }
      if (prog.verdictResult.endingId === 'PARTIAL_EXPOSURE') {
        return { label: 'PARTIAL VERDICT', tone: 'crimson' as const };
      }
      return { label: '404 SEALED // MISDIRECTED', tone: 'crimson' as const };
    }
    if (progressPercent > 0) {
      return { label: `IN PROGRESS (${progressPercent}%)`, tone: 'brass' as const };
    }
    return { label: 'UNSOLVED // OPEN', tone: 'muted' as const };
  };

  return (
    <div className="min-h-screen bg-[#0C0D0F] text-[#F1F0EB]">
      {/* 상단 아카이브 헤더 */}
      <header className="border-b border-[#F1F0EB]/12 bg-[#181A1E]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              onClick={() => audioEngine.playClick()}
              className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
            >
              <span className="border border-[#E5484D] px-1.5 py-0.5 font-mono-data text-[10px] font-bold tracking-[0.18em] text-[#E5484D]">
                404
              </span>
              <span className="font-display text-sm font-bold tracking-[0.14em] uppercase">
                CASE 404 // ARCHIVE INDEX
              </span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => toggleAudio()}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-[11px] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
              audioEnabled
                ? 'border-[#C5A46D]/60 bg-[#0C0D0F] text-[#C5A46D]'
                : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#777B82] hover:text-[#F1F0EB]'
            }`}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>{audioEnabled ? 'AUDIO ON' : 'MUTED'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {/* 에디토리얼 타이틀 및 필터 탭 */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#F1F0EB]/12 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-data text-[11px] tracking-[0.18em] text-[#C5A46D] uppercase">
              SEALED CASE REPOSITORY
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight uppercase sm:text-4xl">
              CASE ARCHIVE
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#A2A6AE] keep-all">
              익명 제보 패킷이 수신된 사건 파일을 선택해 브리핑과 원시 증거를 검증하십시오.
              모든 수사 기록은 브라우저 로컬 저장소에 자동 보존됩니다.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="사건 상태 필터"
            className="flex border border-[#F1F0EB]/12 bg-[#181A1E]"
          >
            {(
              [
                { id: 'ALL', label: 'ALL' },
                { id: 'ACTIVE', label: 'IN PROGRESS' },
                { id: 'RESOLVED', label: 'SOLVED' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFilter(tab.id);
                  }}
                  className={`border-b-2 px-4 py-2 font-mono-data text-[11px] tracking-[0.12em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
                    active
                      ? 'border-[#C5A46D] bg-[#0C0D0F] text-[#F1F0EB]'
                      : 'border-transparent text-[#777B82] hover:text-[#F1F0EB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 활성 사건 리스트 */}
        {filteredActiveCases.length === 0 ? (
          <DossierFrame code="ARCHIVE FILTER // EMPTY">
            <p className="font-mono-data text-xs text-[#777B82]">
              현재 선택한 상태({filter})에 해당하는 사건 파일이 없습니다.
            </p>
          </DossierFrame>
        ) : (
          <div className="space-y-6">
            {filteredActiveCases.map((pkg) => {
              const progState =
                casesState[pkg.meta.id] ?? createInitialCaseProgress();
              const breakdown = calculateCaseProgress(pkg, progState);
              const status = getStatusDisplay(
                pkg.meta.id,
                breakdown.totalPercent
              );

              return (
                <motion.div
                  key={pkg.meta.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <DossierFrame
                    code={`${pkg.meta.code} // ${pkg.meta.incidentDate}`}
                    label={pkg.meta.officialStatus}
                    accent="brass"
                  >
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      {/* 좌측 핵심 메타 */}
                      <div className="space-y-4 lg:col-span-8">
                        <div className="flex flex-wrap items-center gap-3">
                          <ClassifiedStamp
                            text={status.label}
                            tone={status.tone}
                          />
                          <span className="font-mono-data text-[11px] text-[#777B82]">
                            INFORMANT: {pkg.meta.informantAlias}
                          </span>
                        </div>

                        <div>
                          <h2 className="text-2xl font-bold text-[#F1F0EB] sm:text-3xl">
                            {pkg.meta.titleKo}
                          </h2>
                          <p className="font-display mt-1 text-xs font-semibold tracking-[0.18em] text-[#C5A46D] uppercase">
                            {pkg.meta.titleEn}
                          </p>
                        </div>

                        <p className="text-sm leading-relaxed text-[#A2A6AE] keep-all">
                          {pkg.meta.summaryOfficial}
                        </p>

                        <div className="flex flex-wrap gap-4 border-t border-[#F1F0EB]/10 pt-4 font-mono-data text-xs text-[#777B82]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" />
                            {pkg.meta.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#E5484D]" />
                            {pkg.meta.blackoutWindow}
                          </span>
                        </div>
                      </div>

                      {/* 우측 진행률 및 액션 */}
                      <div className="flex flex-col justify-between space-y-5 border-t border-[#F1F0EB]/10 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between font-mono-data text-xs">
                            <span className="text-[#777B82]">INVESTIGATION</span>
                            <span className="font-semibold text-[#C5A46D]">
                              {breakdown.totalPercent}%
                            </span>
                          </div>
                          <div className="h-2 w-full bg-[#0C0D0F]">
                            <div
                              className="h-full bg-[#C5A46D] transition-all duration-300"
                              style={{ width: `${breakdown.totalPercent}%` }}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 font-mono-data text-[11px]">
                            <div className="border border-[#F1F0EB]/10 bg-[#0C0D0F] p-2.5">
                              <FileSearch className="mb-1 h-3.5 w-3.5 text-[#C5A46D]" />
                              <div className="text-[#F1F0EB]">
                                {pkg.evidences.length} FILES
                              </div>
                              <div className="text-[10px] text-[#777B82]">
                                {breakdown.evidencesInspected} INSPECTED
                              </div>
                            </div>
                            <div className="border border-[#F1F0EB]/10 bg-[#0C0D0F] p-2.5">
                              <Users className="mb-1 h-3.5 w-3.5 text-[#F1F0EB]" />
                              <div className="text-[#F1F0EB]">
                                {pkg.persons.length} SUBJECTS
                              </div>
                              <div className="text-[10px] text-[#777B82]">
                                {breakdown.personsInspected} REVIEWED
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.playDocOpen();
                              navigate(`/case/${pkg.meta.id}/briefing`);
                            }}
                            className="flex w-full items-center justify-between bg-[#F1F0EB] px-4 py-3 font-mono-data text-xs font-semibold tracking-[0.12em] text-[#0C0D0F] uppercase transition-colors hover:bg-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
                          >
                            <span>
                              {breakdown.totalPercent > 0
                                ? '[ 이어서 수사하기 ]'
                                : '[ 사건 파일 열기 ]'}
                            </span>
                            <ArrowRight className="h-4 w-4" />
                          </button>

                          {breakdown.totalPercent > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playClick();
                                setResetTargetId(pkg.meta.id);
                              }}
                              className="flex w-full items-center justify-center gap-1.5 border border-[#E5484D]/40 py-2 font-mono-data text-[11px] text-[#E5484D] uppercase transition-colors hover:bg-[#E5484D]/15"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>사건 기록 초기화</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </DossierFrame>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* 차기 확장 에피소드 슬롯 (정직한 암호화 상태 안내) */}
        {showUpcoming && (
          <div className="space-y-3 pt-4">
            <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2">
              <h2 className="font-mono-data text-xs tracking-[0.16em] text-[#777B82] uppercase">
                FUTURE TRANSMISSIONS // ENCRYPTED SLOTS
              </h2>
              <span className="font-mono-data text-[10px] text-[#777B82]">
                EXTENSIBLE CASE REGISTRY
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {UPCOMING_CASE_SLOTS.map((slot) => {
                const isOpen = selectedUpcomingId === slot.id;
                return (
                  <div
                    key={slot.id}
                    className="border border-[#F1F0EB]/10 bg-[#181A1E]/60 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-xs text-[#777B82]">
                        {slot.code}
                      </span>
                      <span className="inline-flex items-center gap-1 border border-[#F1F0EB]/15 px-2 py-0.5 font-mono-data text-[10px] text-[#777B82]">
                        <Lock className="h-3 w-3" />
                        {slot.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-[#A2A6AE]">
                      {slot.titleKo}
                    </h3>
                    <p className="font-display text-[11px] tracking-[0.14em] text-[#777B82] uppercase">
                      {slot.titleEn}
                    </p>
                    <p className="mt-2 text-xs text-[#777B82]">
                      예고 테마: {slot.expectedTheme}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setSelectedUpcomingId(isOpen ? null : slot.id);
                      }}
                      className="mt-3 font-mono-data text-[10px] tracking-wider text-[#C5A46D] uppercase hover:underline"
                    >
                      {isOpen ? '[ 안내 닫기 ]' : '[ 슬롯 상태 확인 ]'}
                    </button>

                    {isOpen && (
                      <p className="mt-2 border-l-2 border-[#777B82] bg-[#0C0D0F] p-2.5 text-xs text-[#A2A6AE]">
                        {slot.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <ConfirmResetModal
        open={Boolean(resetTargetId)}
        caseCode={resetTargetId?.toUpperCase() ?? ''}
        onCancel={() => setResetTargetId(null)}
        onConfirm={() => {
          if (resetTargetId) {
            resetCaseProgress(resetTargetId);
          }
          setResetTargetId(null);
        }}
      />
    </div>
  );
}
