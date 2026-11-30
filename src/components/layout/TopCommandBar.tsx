import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  FileText,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import { useInvestigationStore } from '../../store/useInvestigationStore';
import type { CaseMeta } from '../../types/case';
import type { ProgressBreakdown } from '../../types/investigation';

interface TopCommandBarProps {
  caseMeta: CaseMeta;
  progress: ProgressBreakdown;
  memoOpen: boolean;
  hasMemoContent: boolean;
  onToggleMemo: () => void;
  onOpenReset: () => void;
}

export function TopCommandBar({
  caseMeta,
  progress,
  memoOpen,
  hasMemoContent,
  onToggleMemo,
  onOpenReset,
}: TopCommandBarProps) {
  const audioEnabled = useInvestigationStore((s) => s.audioEnabled);
  const ambientEnabled = useInvestigationStore((s) => s.ambientEnabled);
  const volume = useInvestigationStore((s) => s.volume);
  const toggleAudio = useInvestigationStore((s) => s.toggleAudio);
  const setAmbientEnabled = useInvestigationStore((s) => s.setAmbientEnabled);
  const setVolume = useInvestigationStore((s) => s.setVolume);

  const [showProgressDetail, setShowProgressDetail] = useState(false);
  const [showAudioDetail, setShowAudioDetail] = useState(false);

  useEffect(() => {
    if (!showProgressDetail && !showAudioDetail) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowProgressDetail(false);
        setShowAudioDetail(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showProgressDetail, showAudioDetail]);

  return (
    <header className="relative z-30 border-b border-[#F1F0EB]/12 bg-[#181A1E]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
        {/* 좌측: 로고 + 활성 사건 배지 */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/cases"
            onClick={() => audioEngine.playClick()}
            className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
            title="사건 아카이브로 이동"
          >
            <span className="border border-[#E5484D] px-1.5 py-0.5 font-mono-data text-[10px] font-bold tracking-[0.18em] text-[#E5484D]">
              404
            </span>
            <span className="font-display text-sm font-bold tracking-[0.14em] text-[#F1F0EB] uppercase">
              CASE 404
            </span>
          </Link>

          <span className="hidden h-4 w-px bg-[#F1F0EB]/15 sm:inline-block" />

          <div className="hidden items-center gap-2 sm:flex">
            <span className="font-mono-data text-xs font-semibold tracking-wider text-[#C5A46D]">
              {caseMeta.code}
            </span>
            <span className="text-xs text-[#777B82]">//</span>
            <span className="font-display text-xs tracking-[0.12em] text-[#F1F0EB] uppercase">
              {caseMeta.titleEn}
            </span>
          </div>
        </div>

        {/* 중앙: 실시간 수사 진행률 게이지 */}
        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setShowProgressDetail((prev) => !prev);
              setShowAudioDetail(false);
            }}
            aria-expanded={showProgressDetail}
            className="flex items-center gap-3 border border-[#F1F0EB]/12 bg-[#0C0D0F] px-3 py-1.5 transition-colors hover:border-[#C5A46D]/60 focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
          >
            <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
              PROGRESS
            </span>
            <div className="h-1.5 w-24 bg-[#181A1E] sm:w-32">
              <div
                className="h-full bg-[#C5A46D] transition-all duration-300"
                style={{ width: `${progress.totalPercent}%` }}
              />
            </div>
            <span className="font-mono-data text-xs font-semibold text-[#C5A46D]">
              {progress.totalPercent}%
            </span>
          </button>

          {showProgressDetail && (
            <div className="absolute top-full left-0 z-40 mt-1.5 w-[calc(100vw-2rem)] max-w-72 border border-[#F1F0EB]/20 bg-[#181A1E] p-4 shadow-none">
              <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2">
                <span className="font-mono-data text-[11px] font-semibold tracking-wider text-[#F1F0EB] uppercase">
                  INVESTIGATION METRICS
                </span>
                <button
                  type="button"
                  onClick={() => setShowProgressDetail(false)}
                  className="font-mono-data text-[10px] text-[#777B82] hover:text-[#F1F0EB]"
                >
                  [CLOSE]
                </button>
              </div>
              <ul className="mt-3 space-y-2 font-mono-data text-[11px]">
                <li className="flex justify-between">
                  <span className="text-[#777B82]">BRIEFING (10%)</span>
                  <span
                    className={
                      progress.briefingDone ? 'text-[#C5A46D]' : 'text-[#777B82]'
                    }
                  >
                    {progress.briefingDone ? 'DONE' : 'PENDING'}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#777B82]">EVIDENCE (40%)</span>
                  <span className="text-[#F1F0EB]">
                    {progress.evidencesInspected} / {progress.evidencesTotal}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#777B82]">PERSONS (20%)</span>
                  <span className="text-[#F1F0EB]">
                    {progress.personsInspected} / {progress.personsTotal}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#777B82]">TIMELINE RECOVERED (15%)</span>
                  <span
                    className={
                      progress.timelineReviewed
                        ? 'text-[#C5A46D]'
                        : 'text-[#777B82]'
                    }
                  >
                    {progress.timelineReviewed ? 'VERIFIED' : 'PENDING'}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#777B82]">DEDUCTION BOARD (15%)</span>
                  <span
                    className={
                      progress.boardActive ? 'text-[#C5A46D]' : 'text-[#777B82]'
                    }
                  >
                    {progress.boardActive ? 'ACTIVE' : 'MIN 4 NODES'}
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* 우측: 메모, 사운드, 초기화 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onToggleMemo();
            }}
            aria-expanded={memoOpen}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-data text-[11px] tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
              memoOpen
                ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#F1F0EB] hover:border-[#C5A46D]/60'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden md:inline">MEMO</span>
            {hasMemoContent && (
              <span
                aria-label="작성된 메모 있음"
                className="h-1.5 w-1.5 bg-[#C5A46D]"
              />
            )}
          </button>

          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => {
                toggleAudio();
              }}
              aria-label={audioEnabled ? '사운드 끄기' : '사운드 켜기'}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-data text-[11px] tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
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
              <span className="hidden md:inline">
                {audioEnabled ? 'AUDIO ON' : 'MUTED'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAudioDetail((prev) => !prev);
                setShowProgressDetail(false);
              }}
              aria-label="오디오 세부 설정"
              className="border border-l-0 border-[#F1F0EB]/15 bg-[#0C0D0F] p-1.5 text-[#777B82] hover:text-[#F1F0EB] focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>

            {showAudioDetail && (
              <div className="absolute top-full right-0 z-40 mt-1.5 w-60 border border-[#F1F0EB]/20 bg-[#181A1E] p-3.5">
                <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2">
                  <span className="font-mono-data text-[11px] font-semibold text-[#F1F0EB] uppercase">
                    AUDIO SYSTEM
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAudioDetail(false)}
                    className="font-mono-data text-[10px] text-[#777B82] hover:text-[#F1F0EB]"
                  >
                    [X]
                  </button>
                </div>
                <div className="mt-3 space-y-3 font-mono-data text-[11px]">
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-[#A2A6AE]">AMBIENT HUM</span>
                    <input
                      type="checkbox"
                      checked={ambientEnabled}
                      onChange={(e) => setAmbientEnabled(e.target.checked)}
                      className="accent-[#C5A46D]"
                    />
                  </label>
                  <div>
                    <div className="mb-1 flex justify-between text-[#A2A6AE]">
                      <span>MASTER GAIN</span>
                      <span>{Math.round(volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="w-full accent-[#C5A46D]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onOpenReset();
            }}
            aria-label="사건 진행 초기화"
            className="inline-flex items-center gap-1.5 border border-[#E5484D]/50 bg-[#0C0D0F] px-2.5 py-1.5 font-mono-data text-[11px] tracking-wider text-[#E5484D] uppercase transition-colors hover:bg-[#E5484D]/15 focus-visible:outline-2 focus-visible:outline-[#E5484D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">RESET</span>
          </button>
        </div>
      </div>
    </header>
  );
}
