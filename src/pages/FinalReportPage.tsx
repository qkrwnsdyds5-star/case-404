import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Pin,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { SubjectPortrait } from '../components/forensics/SubjectPortrait';
import { ClassifiedStamp } from '../components/ui/ClassifiedStamp';
import { ConfirmResetModal } from '../components/ui/ConfirmResetModal';
import { DossierFrame } from '../components/ui/DossierFrame';
import { audioEngine } from '../lib/audioEngine';
import { evaluateVerdict } from '../lib/verdictEvaluator';
import { useInvestigationStore } from '../store/useInvestigationStore';
import type { CasePackage } from '../types/case';
import type {
  CaseProgressState,
  ProgressBreakdown,
} from '../types/investigation';

interface CaseOutletContext {
  casePkg: CasePackage;
  progressState: CaseProgressState;
  breakdown: ProgressBreakdown;
}

export function FinalReportPage() {
  const { casePkg, progressState, breakdown } =
    useOutletContext<CaseOutletContext>();
  const navigate = useNavigate();
  const [resetOpen, setResetOpen] = useState(false);

  const updateReportDraft = useInvestigationStore((s) => s.updateReportDraft);
  const setVerdictResult = useInvestigationStore((s) => s.setVerdictResult);
  const resetCaseProgress = useInvestigationStore((s) => s.resetCaseProgress);

  const draft = progressState.reportDraft;
  const verdict = progressState.verdictResult;

  const sortedEvidences = useMemo(() => {
    const pinnedSet = new Set(progressState.pinnedEvidenceIds);
    return [...casePkg.evidences].sort((a, b) => {
      const aPin = pinnedSet.has(a.id) ? 0 : 1;
      const bPin = pinnedSet.has(b.id) ? 0 : 1;
      return aPin - bPin;
    });
  }, [casePkg.evidences, progressState.pinnedEvidenceIds]);

  const personMap = useMemo(
    () => new Map(casePkg.persons.map((p) => [p.id, p])),
    [casePkg.persons]
  );

  const toggleAccused = (personId: string) => {
    audioEngine.playClick();
    const exists = draft.accusedPersonIds.includes(personId);
    const nextAccused = exists
      ? draft.accusedPersonIds.filter((id) => id !== personId)
      : [...draft.accusedPersonIds, personId];

    const nextMastermind =
      exists && draft.mastermindId === personId
        ? ''
        : draft.mastermindId || (!exists ? personId : '');

    updateReportDraft(casePkg.meta.id, {
      accusedPersonIds: nextAccused,
      mastermindId: nextMastermind,
    });
  };

  const toggleKeyEvidence = (evidenceId: string) => {
    audioEngine.playClick();
    const exists = draft.keyEvidenceIds.includes(evidenceId);
    if (exists) {
      updateReportDraft(casePkg.meta.id, {
        keyEvidenceIds: draft.keyEvidenceIds.filter((id) => id !== evidenceId),
      });
      return;
    }
    if (draft.keyEvidenceIds.length >= 5) return;
    updateReportDraft(casePkg.meta.id, {
      keyEvidenceIds: [...draft.keyEvidenceIds, evidenceId],
    });
  };

  const isReadyToSubmit =
    Boolean(draft.natureOptionId) &&
    Boolean(draft.blackoutOptionId) &&
    draft.accusedPersonIds.length > 0 &&
    Boolean(draft.mastermindId) &&
    draft.keyEvidenceIds.length >= 3;

  const handleSubmitReport = () => {
    if (!isReadyToSubmit) return;
    const result = evaluateVerdict(casePkg, draft);
    if (result.endingId === 'TRUTH_RECOVERED') {
      audioEngine.playSuccessChime();
    } else if (result.endingId === 'MISDIRECTED_VERDICT') {
      audioEngine.playAlert();
    } else {
      audioEngine.playStamp();
    }
    setVerdictResult(casePkg.meta.id, result);
  };

  if (verdict) {
    const ending = casePkg.solution.endings[verdict.endingId];
    const isTrueEnd = verdict.endingId === 'TRUTH_RECOVERED';
    const isPartial = verdict.endingId === 'PARTIAL_EXPOSURE';

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <DossierFrame
          code={`FINAL VERDICT // ${casePkg.meta.code}`}
          label={`CONFIDENCE SCORE: ${verdict.score} / 100`}
          accent={isTrueEnd ? 'brass' : 'crimson'}
        >
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F0EB]/10 pb-5">
              <div>
                <ClassifiedStamp
                  text={ending.stamp}
                  tone={isTrueEnd ? 'brass' : 'crimson'}
                  animateOnMount
                />
                <h1 className="mt-3 text-2xl font-bold text-[#F1F0EB] sm:text-3xl">
                  {ending.title}
                </h1>
                <p className="font-mono-data mt-1 text-xs tracking-wider text-[#C5A46D] uppercase">
                  {ending.subtitle}
                </p>
              </div>

              <div className="border border-[#F1F0EB]/15 bg-[#0C0D0F] px-4 py-3 text-right font-mono-data">
                <span className="text-[10px] text-[#777B82] uppercase">
                  VERIFICATION SCORE
                </span>
                <p
                  className={`text-2xl font-bold ${
                    isTrueEnd ? 'text-[#C5A46D]' : 'text-[#E5484D]'
                  }`}
                >
                  {verdict.score} / 100
                </p>
              </div>
            </div>

            <p className="text-base leading-relaxed text-[#F1F0EB] keep-all">
              {ending.summary}
            </p>

            {/* 서사 에필로그 */}
            <div className="space-y-3 border-l-2 border-[#C5A46D] bg-[#0C0D0F] p-5">
              {ending.epilogueLines.map((line) => (
                <p
                  key={line}
                  className="text-sm leading-relaxed text-[#A2A6AE] keep-all"
                >
                  {line}
                </p>
              ))}
            </div>

            {/* 영역별 검증 요약 */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-[#F1F0EB]/12 bg-[#0C0D0F] p-3 font-mono-data text-xs">
                <span className="text-[10px] text-[#777B82]">01 사건 본질</span>
                <p
                  className={`mt-1 font-semibold ${
                    verdict.breakdown.natureCorrect
                      ? 'text-[#C5A46D]'
                      : 'text-[#E5484D]'
                  }`}
                >
                  {verdict.breakdown.natureCorrect ? 'VERIFIED' : 'INCORRECT'}
                </p>
              </div>
              <div className="border border-[#F1F0EB]/12 bg-[#0C0D0F] p-3 font-mono-data text-xs">
                <span className="text-[10px] text-[#777B82]">02 47분 트릭</span>
                <p
                  className={`mt-1 font-semibold ${
                    verdict.breakdown.blackoutCorrect
                      ? 'text-[#C5A46D]'
                      : 'text-[#E5484D]'
                  }`}
                >
                  {verdict.breakdown.blackoutCorrect ? 'VERIFIED' : 'INCORRECT'}
                </p>
              </div>
              <div className="border border-[#F1F0EB]/12 bg-[#0C0D0F] p-3 font-mono-data text-xs">
                <span className="text-[10px] text-[#777B82]">03 공모자 특정</span>
                <p
                  className={`mt-1 font-semibold ${
                    verdict.breakdown.culpritStatus === 'EXACT' &&
                    verdict.breakdown.mastermindCorrect
                      ? 'text-[#C5A46D]'
                      : 'text-[#E5484D]'
                  }`}
                >
                  {verdict.breakdown.culpritStatus}
                </p>
              </div>
              <div className="border border-[#F1F0EB]/12 bg-[#0C0D0F] p-3 font-mono-data text-xs">
                <span className="text-[10px] text-[#777B82]">04 핵심 물증</span>
                <p
                  className={`mt-1 font-semibold ${
                    verdict.breakdown.evidenceDomainsCovered === 3
                      ? 'text-[#C5A46D]'
                      : 'text-[#E5484D]'
                  }`}
                >
                  {verdict.breakdown.evidenceDomainsCovered} / 3 DOMAINS
                </p>
              </div>
            </div>

            {/* 미흡 영역 피드백 (엔딩 B/C 시 스포일러 없이 재도전 방향 안내) */}
            {verdict.feedbackNotes.length > 0 && (
              <div className="space-y-2 border border-[#E5484D]/50 bg-[#E5484D]/8 p-4">
                <div className="flex items-center gap-2 font-mono-data text-xs font-semibold text-[#E5484D]">
                  <ShieldAlert className="h-4 w-4" />
                  <span>REINVESTIGATION FEEDBACK</span>
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-[#F1F0EB] keep-all">
                  {verdict.feedbackNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* TRUE END 전용: 전 인물 후일담 */}
            {isTrueEnd && ending.characterFates && (
              <div className="space-y-3 border-t border-[#F1F0EB]/10 pt-5">
                <p className="font-mono-data text-xs font-semibold tracking-wider text-[#C5A46D] uppercase">
                  CASE RESOLUTION // SUBJECT DISPOSITIONS (7)
                </p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {ending.characterFates.map((fate) => {
                    const p = personMap.get(fate.personId);
                    if (!p) return null;
                    return (
                      <div
                        key={fate.personId}
                        className="flex items-center gap-3 border border-[#F1F0EB]/12 bg-[#0C0D0F] p-3"
                      >
                        <SubjectPortrait
                          seed={p.avatarSeed}
                          name={p.name}
                          className="h-14 w-12 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#F1F0EB]">
                            {p.name}{' '}
                            <span className="font-mono-data text-[10px] text-[#777B82]">
                              ({p.id})
                            </span>
                          </p>
                          <p className="mt-1 text-xs leading-snug text-[#A2A6AE] keep-all">
                            {fate.outcome}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 하단 액션 */}
            <div className="flex flex-wrap gap-3 border-t border-[#F1F0EB]/10 pt-5">
              {(isPartial || !isTrueEnd) && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setVerdictResult(casePkg.meta.id, null);
                  }}
                  className="inline-flex items-center gap-2 bg-[#F1F0EB] px-4 py-2.5 font-mono-data text-xs font-semibold text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>보고서 수정 후 재제출</span>
                </button>
              )}

              <Link
                to={`/case/${casePkg.meta.id}/evidence`}
                onClick={() => audioEngine.playClick()}
                className="inline-flex items-center gap-2 border border-[#F1F0EB]/25 bg-[#0C0D0F] px-4 py-2.5 font-mono-data text-xs text-[#F1F0EB] uppercase hover:border-[#C5A46D]"
              >
                <span>증거·보드 재검토</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                to="/cases"
                onClick={() => audioEngine.playClick()}
                className="inline-flex items-center gap-2 border border-[#F1F0EB]/25 bg-[#0C0D0F] px-4 py-2.5 font-mono-data text-xs text-[#F1F0EB] uppercase hover:border-[#C5A46D]"
              >
                <span>사건 아카이브로 복귀</span>
              </Link>

              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="ml-auto inline-flex items-center gap-1.5 border border-[#E5484D]/50 px-3.5 py-2.5 font-mono-data text-xs text-[#E5484D] uppercase hover:bg-[#E5484D]/15"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>사건 초기화</span>
              </button>
            </div>
          </div>
        </DossierFrame>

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
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#F1F0EB]/12 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-data text-[11px] tracking-[0.16em] text-[#C5A46D] uppercase">
            06 // CLASSIFIED CONCLUSION SUBMISSION
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            FINAL REPORT
          </h1>
        </div>
        <div className="font-mono-data text-xs text-[#777B82]">
          INVESTIGATION PROGRESS:{' '}
          <span className="text-[#C5A46D]">{breakdown.totalPercent}%</span>
        </div>
      </div>

      {/* 진행률 60% 미만 경고 배너 */}
      {breakdown.totalPercent < 60 && (
        <div className="flex items-start gap-3 border border-[#E5484D]/60 bg-[#E5484D]/10 p-4 text-sm text-[#F1F0EB]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]" />
          <p className="keep-all">
            현재 수사 진행률이 <strong>{breakdown.totalPercent}%</strong>입니다.
            아직 검토하지 않은 핵심 기록(증거 열람 {breakdown.evidencesInspected}/
            {breakdown.evidencesTotal}, 인물 분석 {breakdown.personsInspected}/
            {breakdown.personsTotal})이 남아 있을 수 있습니다.
          </p>
        </div>
      )}

      {/* Step 1: 사건의 본질 */}
      <DossierFrame code="STEP 01 // INCIDENT NATURE" label="SINGLE CHOICE">
        <h2 className="mb-4 text-base font-bold text-[#F1F0EB]">
          1. 한도윤 박사 실종 사건의 실제 본질은 무엇입니까?
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {casePkg.solution.natureOptions.map((opt) => {
            const active = draft.natureOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  updateReportDraft(casePkg.meta.id, { natureOptionId: opt.id });
                }}
                className={`border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#C5A46D] bg-[#C5A46D]/12'
                    : 'border-[#F1F0EB]/12 bg-[#0C0D0F] hover:border-[#F1F0EB]/35'
                }`}
              >
                <p className="text-sm font-semibold text-[#F1F0EB] keep-all">
                  {opt.label}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A2A6AE] keep-all">
                  {opt.detail}
                </p>
              </button>
            );
          })}
        </div>
      </DossierFrame>

      {/* Step 2: 47분 공백의 원인 */}
      <DossierFrame code="STEP 02 // THE 47 MINUTES" label="SINGLE CHOICE">
        <h2 className="mb-4 text-base font-bold text-[#F1F0EB]">
          2. 22:13 ~ 23:00 사이 전산·CCTV 기록 소실(47분 공백)은 어떻게 발생했습니까?
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {casePkg.solution.blackoutOptions.map((opt) => {
            const active = draft.blackoutOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  updateReportDraft(casePkg.meta.id, {
                    blackoutOptionId: opt.id,
                  });
                }}
                className={`border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#C5A46D] bg-[#C5A46D]/12'
                    : 'border-[#F1F0EB]/12 bg-[#0C0D0F] hover:border-[#F1F0EB]/35'
                }`}
              >
                <p className="text-sm font-semibold text-[#F1F0EB] keep-all">
                  {opt.label}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A2A6AE] keep-all">
                  {opt.detail}
                </p>
              </button>
            );
          })}
        </div>
      </DossierFrame>

      {/* Step 3: 실행 공모자 및 주모자 지목 */}
      <DossierFrame
        code="STEP 03 // CONSPIRATORS & MASTERMIND"
        label="7 SUBJECTS"
        accent="crimson"
      >
        <div className="mb-4 space-y-1">
          <h2 className="text-base font-bold text-[#F1F0EB]">
            3. 47분 정전·납치 실행 가담자를 모두 지목하고, 그중 주모자 1인을 지정하십시오.
          </h2>
          <p className="text-xs text-[#A2A6AE]">
            단순 직무유기나 별건 비리자가 아니라 실제 10월 14일 밤 정전 및 납치 실행에 공모한 인물만 구분해야 합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {casePkg.persons.map((person) => {
            const accused = draft.accusedPersonIds.includes(person.id);
            const isMastermind = draft.mastermindId === person.id;
            return (
              <div
                key={person.id}
                className={`border p-3 transition-colors ${
                  accused
                    ? 'border-[#E5484D] bg-[#E5484D]/10'
                    : 'border-[#F1F0EB]/12 bg-[#0C0D0F]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleAccused(person.id)}
                  className="flex w-full items-center gap-3 text-left"
                >
                  <SubjectPortrait
                    seed={person.avatarSeed}
                    name={person.name}
                    isMissing={person.status === 'MISSING'}
                    className="h-14 w-12 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-[10px] text-[#C5A46D]">
                        {person.id}
                      </span>
                      <span
                        className={`font-mono-data text-[10px] font-semibold ${
                          accused ? 'text-[#E5484D]' : 'text-[#777B82]'
                        }`}
                      >
                        {accused ? '[가담자 선택됨]' : '[미선택]'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#F1F0EB]">
                      {person.name}
                    </p>
                    <p className="truncate text-[11px] text-[#A2A6AE]">
                      {person.role}
                    </p>
                  </div>
                </button>

                {accused && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      updateReportDraft(casePkg.meta.id, {
                        mastermindId: person.id,
                      });
                    }}
                    className={`mt-2.5 w-full border py-1 font-mono-data text-[10px] uppercase ${
                      isMastermind
                        ? 'border-[#C5A46D] bg-[#C5A46D] font-bold text-[#0C0D0F]'
                        : 'border-[#F1F0EB]/20 text-[#F1F0EB] hover:border-[#C5A46D]'
                    }`}
                  >
                    {isMastermind
                      ? '★ 사건 주모자 (MASTERMIND) 지정됨'
                      : '이 인물을 주모자로 지정'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </DossierFrame>

      {/* Step 4: 핵심 증거 3~5개 제출 */}
      <DossierFrame
        code="STEP 04 // KEY EVIDENCE ATTACHMENT"
        label={`${draft.keyEvidenceIds.length} / 5 SELECTED (MIN 3)`}
        accent="brass"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#F1F0EB]">
              4. 추리를 입증하는 핵심 결정적 증거를 3~5개 첨부하십시오.
            </h2>
            <p className="text-xs text-[#A2A6AE]">
              정전 트릭, 약물·냉동 이송 경로, 주모자 지시·동기 영역을 골고루 뒷받침해야 영장이 발부됩니다.
            </p>
          </div>
          <span className="font-mono-data text-xs text-[#C5A46D]">
            {draft.keyEvidenceIds.length} / 5 ATTACHED
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {sortedEvidences.map((ev) => {
            const selected = draft.keyEvidenceIds.includes(ev.id);
            const pinned = progressState.pinnedEvidenceIds.includes(ev.id);
            const disabled = !selected && draft.keyEvidenceIds.length >= 5;

            return (
              <button
                key={ev.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleKeyEvidence(ev.id)}
                className={`flex items-start justify-between gap-3 border p-3 text-left transition-colors ${
                  selected
                    ? 'border-[#C5A46D] bg-[#C5A46D]/12'
                    : 'border-[#F1F0EB]/12 bg-[#0C0D0F] hover:border-[#F1F0EB]/35 disabled:opacity-45'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono-data text-[10px]">
                    <span className="font-semibold text-[#C5A46D]">{ev.id}</span>
                    <span className="text-[#777B82] uppercase">{ev.type}</span>
                    {pinned && (
                      <span className="inline-flex items-center gap-0.5 text-[#C5A46D]">
                        <Pin className="h-2.5 w-2.5" />
                        PINNED
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#F1F0EB] keep-all">
                    {ev.title}
                  </p>
                </div>

                <CheckCircle2
                  className={`mt-1 h-4 w-4 shrink-0 ${
                    selected ? 'text-[#C5A46D]' : 'text-[#777B82]/30'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </DossierFrame>

      {/* 최종 전송 버튼 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#F1F0EB]/15 bg-[#181A1E] p-5">
        <div className="font-mono-data text-xs text-[#A2A6AE]">
          {isReadyToSubmit
            ? '모든 필수 항목이 작성되었습니다. 보고서를 전송해 최종 판정을 확인하십시오.'
            : '1~4단계 항목(본질, 47분 원인, 가담자+주모자, 증거 3~5개)을 모두 선택해야 전송할 수 있습니다.'}
        </div>
        <button
          type="button"
          disabled={!isReadyToSubmit}
          onClick={handleSubmitReport}
          className="inline-flex items-center gap-2 bg-[#F1F0EB] px-5 py-3 font-mono-data text-xs font-bold tracking-[0.14em] text-[#0C0D0F] uppercase transition-colors hover:bg-[#C5A46D] disabled:cursor-not-allowed disabled:bg-[#777B82]/30 disabled:text-[#777B82]"
        >
          <Send className="h-4 w-4" />
          <span>[ 최종 수사 보고서 서명 및 전송 ]</span>
        </button>
      </div>
    </div>
  );
}
