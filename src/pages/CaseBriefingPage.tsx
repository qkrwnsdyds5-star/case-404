import { useEffect } from 'react';
import { Link, useOutletContext } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckSquare,
  Clock,
  FileSearch,
  MapPin,
  Radio,
  Users,
} from 'lucide-react';
import { ClassifiedStamp } from '../components/ui/ClassifiedStamp';
import { DossierFrame } from '../components/ui/DossierFrame';
import { GlitchText } from '../components/ui/GlitchText';
import { RedactedText } from '../components/ui/RedactedText';
import { audioEngine } from '../lib/audioEngine';
import { useInvestigationStore } from '../store/useInvestigationStore';
import type { CasePackage } from '../types/case';
import type { CaseProgressState, ProgressBreakdown } from '../types/investigation';

interface CaseOutletContext {
  casePkg: CasePackage;
  progressState: CaseProgressState;
  breakdown: ProgressBreakdown;
}

export function CaseBriefingPage() {
  const { casePkg, breakdown } = useOutletContext<CaseOutletContext>();
  const markBriefingViewed = useInvestigationStore((s) => s.markBriefingViewed);

  useEffect(() => {
    markBriefingViewed(casePkg.meta.id);
  }, [casePkg.meta.id, markBriefingViewed]);

  const { meta } = casePkg;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* 사건 헤더 */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#F1F0EB]/12 pb-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-data text-xs font-semibold tracking-[0.16em] text-[#C5A46D]">
              {meta.code} // BRIEFING DOSSIER
            </span>
            <ClassifiedStamp text={meta.officialStatus} tone="crimson" />
          </div>
          <h1 className="mt-2 text-3xl font-bold text-[#F1F0EB] sm:text-4xl">
            {meta.titleKo}
          </h1>
          <p className="font-display mt-1 text-sm font-medium tracking-[0.2em] text-[#777B82] uppercase">
            {meta.titleEn}
          </p>
        </div>

        <div className="flex flex-wrap gap-4 font-mono-data text-xs text-[#A2A6AE]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#E5484D]" />
            {meta.incidentDate} ({meta.blackoutWindow})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" />
            {meta.location}
          </span>
        </div>
      </div>

      {/* 2단 비교 브리핑: 공식 보고서 vs NODE-47 제보 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 좌측: 공식 종결 기록 */}
        <DossierFrame
          code={`OFFICIAL RECORD // CLOSED ${meta.officialClosedDate}`}
          label="HELIO-SEC-001"
          accent="default"
          className="xl:col-span-6"
        >
          <div className="space-y-4">
            <h2 className="font-display text-sm font-semibold tracking-[0.14em] text-[#777B82] uppercase">
              공식 수사 종결 요약서
            </h2>

            <p className="text-sm leading-relaxed text-[#F1F0EB] keep-all">
              {meta.summaryOfficial}
            </p>

            <div className="border border-[#F1F0EB]/10 bg-[#0C0D0F] p-4">
              <p className="mb-2 font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
                SEALED APPENDIX (검열된 부록)
              </p>
              <RedactedText
                text={meta.officialRedactedNote}
                revealLabel="검열 구간 클릭하여 원문 확인"
              />
            </div>

            <div className="flex items-center justify-between border-t border-[#F1F0EB]/10 pt-3 font-mono-data text-[11px] text-[#777B82]">
              <span>DISPOSITION: SELF-ABSCONDING</span>
              <span className="text-[#E5484D]">REOPENING DENIED</span>
            </div>
          </div>
        </DossierFrame>

        {/* 우측: NODE-47 익명 제보 & 잔류 경고 */}
        <DossierFrame
          code={`INTERCEPTED TRANSMISSION // ${meta.informantAlias}`}
          label="UNREDACTED PACKET"
          accent="crimson"
          className="xl:col-span-6"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-mono-data text-xs tracking-[0.14em] text-[#E5484D] uppercase">
              <Radio className="h-3.5 w-3.5" />
              <span>익명 제보자 {meta.informantAlias} 수신 전문</span>
            </div>

            <div className="border-l-2 border-[#E5484D] bg-[#0C0D0F] p-4">
              <p className="font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
                RECOVERED FROM WS-302 LOCAL CACHE
              </p>
              <GlitchText
                as="p"
                text={`“${meta.terminalWarning}”`}
                className="mt-1.5 text-lg font-bold text-[#F1F0EB]"
              />
            </div>

            <blockquote className="border border-[#C5A46D]/25 bg-[#0C0D0F] p-4 text-sm leading-relaxed text-[#F1F0EB] keep-all">
              “{meta.informantMessage}”
            </blockquote>

            <div className="flex items-center justify-between border-t border-[#F1F0EB]/10 pt-3 font-mono-data text-[11px]">
              <span className="text-[#777B82]">
                ATTACHED: {casePkg.evidences.length} EVIDENCES /{' '}
                {casePkg.persons.length} SUBJECTS
              </span>
              <span className="text-[#C5A46D]">
                {breakdown.briefingDone ? 'BRIEFING LOGGED (10%)' : 'LOGGING...'}
              </span>
            </div>
          </div>
        </DossierFrame>
      </div>

      {/* 수사 목표 4선 및 다음 단계 액션 */}
      <DossierFrame
        code="INVESTIGATION DIRECTIVES"
        label="4 CORE OBJECTIVES"
        accent="brass"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <ul className="space-y-3 lg:col-span-8">
            {meta.objectives.map((objective, idx) => (
              <li
                key={objective}
                className="flex items-start gap-3 border border-[#F1F0EB]/10 bg-[#0C0D0F] p-3"
              >
                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                <div>
                  <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
                    OBJECTIVE 0{idx + 1}
                  </span>
                  <p className="mt-0.5 text-sm text-[#F1F0EB] keep-all">
                    {objective}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col justify-between space-y-3 border-t border-[#F1F0EB]/10 pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div className="space-y-2">
              <p className="font-mono-data text-[11px] tracking-wider text-[#C5A46D] uppercase">
                NEXT OPERATION
              </p>
              <p className="text-xs leading-relaxed text-[#A2A6AE] keep-all">
                증거 보관소에서 14종의 원시 자료를 열람한 뒤, 인물 데이터베이스와 타임라인에서 모순을 교차 검증하십시오.
              </p>
            </div>

            <div className="space-y-2">
              <Link
                to={`/case/${meta.id}/evidence`}
                onClick={() => audioEngine.playDocOpen()}
                className="flex w-full items-center justify-between bg-[#F1F0EB] px-4 py-3 font-mono-data text-xs font-semibold tracking-[0.12em] text-[#0C0D0F] uppercase transition-colors hover:bg-[#C5A46D]"
              >
                <span className="flex items-center gap-2">
                  <FileSearch className="h-4 w-4" />
                  <span>증거 보관소로 이동</span>
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={`/case/${meta.id}/persons`}
                  onClick={() => audioEngine.playClick()}
                  className="flex items-center justify-center gap-1.5 border border-[#F1F0EB]/20 py-2 font-mono-data text-[11px] text-[#F1F0EB] uppercase hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>인물 DB</span>
                </Link>
                <Link
                  to={`/case/${meta.id}/timeline`}
                  onClick={() => audioEngine.playClick()}
                  className="flex items-center justify-center gap-1.5 border border-[#F1F0EB]/20 py-2 font-mono-data text-[11px] text-[#F1F0EB] uppercase hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>타임라인</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </DossierFrame>
    </motion.div>
  );
}
