import { useEffect } from 'react';
import {
  Link,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from 'react-router';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  GitBranch,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { SubjectPortrait } from '../components/forensics/SubjectPortrait';
import { ClassifiedStamp } from '../components/ui/ClassifiedStamp';
import { DossierFrame } from '../components/ui/DossierFrame';
import { audioEngine } from '../lib/audioEngine';
import { useInvestigationStore } from '../store/useInvestigationStore';
import type { CasePackage } from '../types/case';
import type {
  CaseProgressState,
  PersonTag,
  ProgressBreakdown,
} from '../types/investigation';

interface CaseOutletContext {
  casePkg: CasePackage;
  progressState: CaseProgressState;
  breakdown: ProgressBreakdown;
}

const TAG_OPTIONS: Array<{ id: PersonTag; label: string }> = [
  { id: 'UNCLASSIFIED', label: '미분류' },
  { id: 'SUSPECT', label: '용의자' },
  { id: 'WITNESS', label: '참고인/제보자' },
  { id: 'VICTIM', label: '피해자' },
];

export function PersonDatabasePage() {
  const { casePkg, progressState } = useOutletContext<CaseOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const markPersonInspected = useInvestigationStore(
    (s) => s.markPersonInspected
  );
  const setPersonTag = useInvestigationStore((s) => s.setPersonTag);
  const addNodeToBoard = useInvestigationStore((s) => s.addNodeToBoard);

  const requestedId = searchParams.get('id');
  const selectedPerson =
    casePkg.persons.find((p) => p.id === requestedId) ?? casePkg.persons[0];

  useEffect(() => {
    if (selectedPerson) {
      markPersonInspected(casePkg.meta.id, selectedPerson.id);
    }
  }, [casePkg.meta.id, selectedPerson, markPersonInspected]);

  if (!selectedPerson) return null;

  const currentTag =
    progressState.personTags[selectedPerson.id] ?? 'UNCLASSIFIED';
  const boardNodeId = `person-${selectedPerson.id}`;
  const isOnBoard = progressState.boardNodes.some((n) => n.id === boardNodeId);

  const handleSendPersonToBoard = () => {
    audioEngine.playDocOpen();
    if (isOnBoard) {
      navigate(`/case/${casePkg.meta.id}/board`);
      return;
    }
    const idx = progressState.boardNodes.length;
    addNodeToBoard(casePkg.meta.id, {
      id: boardNodeId,
      type: 'person',
      position: {
        x: 100 + (idx % 3) * 280,
        y: 120 + Math.floor(idx / 3) * 190,
      },
      data: {
        kind: 'person',
        personId: selectedPerson.id,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* 페이지 헤더 */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#F1F0EB]/12 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-data text-[11px] tracking-[0.16em] text-[#C5A46D] uppercase">
            03 // SUBJECT PROFILES ({casePkg.persons.length} PERSONS)
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            PERSON DATABASE
          </h1>
        </div>
        <div className="font-mono-data text-xs text-[#777B82]">
          REVIEWED{' '}
          <span className="text-[#C5A46D]">
            {progressState.inspectedPersonIds.length}
          </span>{' '}
          / {casePkg.persons.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 좌측 인물 레일 (7명) */}
        <div className="space-y-2 xl:col-span-4">
          {casePkg.persons.map((person) => {
            const selected = person.id === selectedPerson.id;
            const inspected = progressState.inspectedPersonIds.includes(
              person.id
            );
            const tag = progressState.personTags[person.id] ?? 'UNCLASSIFIED';
            const tagLabel =
              TAG_OPTIONS.find((t) => t.id === tag)?.label ?? '미분류';

            return (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setSearchParams({ id: person.id });
                }}
                className={`flex w-full items-center gap-3.5 border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
                  selected
                    ? 'border-[#C5A46D] bg-[#1F2228]'
                    : 'border-[#F1F0EB]/12 bg-[#181A1E] hover:border-[#F1F0EB]/30'
                }`}
              >
                <SubjectPortrait
                  seed={person.avatarSeed}
                  name={person.name}
                  isMissing={person.status === 'MISSING'}
                  className="h-16 w-14 shrink-0"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 font-mono-data text-[10px]">
                    <span className="text-[#C5A46D]">{person.id}</span>
                    {!inspected && (
                      <span className="bg-[#E5484D] px-1 py-0.5 text-[9px] font-bold text-[#0C0D0F]">
                        UNREAD
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-base font-bold text-[#F1F0EB]">
                      {person.name}
                    </span>
                    <span className="font-mono-data text-[10px] text-[#777B82]">
                      {person.age}세
                    </span>
                  </div>
                  <p className="truncate text-xs text-[#A2A6AE]">{person.role}</p>
                  <div className="mt-1.5 flex items-center gap-2 font-mono-data text-[10px]">
                    <span
                      className={`border px-1.5 py-0.5 ${
                        tag === 'SUSPECT'
                          ? 'border-[#E5484D]/60 text-[#E5484D]'
                          : tag === 'WITNESS'
                            ? 'border-[#C5A46D]/60 text-[#C5A46D]'
                            : tag === 'VICTIM'
                              ? 'border-[#F1F0EB]/50 text-[#F1F0EB]'
                              : 'border-[#F1F0EB]/15 text-[#777B82]'
                      }`}
                    >
                      {tagLabel}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 우측 인물 상세 도시에 & 진술 모순 대조 */}
        <div className="xl:col-span-8">
          <DossierFrame
            code={`${selectedPerson.id} // ${selectedPerson.codeName}`}
            label={selectedPerson.clearance}
            accent={selectedPerson.status === 'MISSING' ? 'crimson' : 'brass'}
          >
            <div className="space-y-6">
              {/* 상단 프로필 헤더 */}
              <div className="flex flex-col gap-5 border-b border-[#F1F0EB]/10 pb-5 sm:flex-row">
                <SubjectPortrait
                  seed={selectedPerson.avatarSeed}
                  name={selectedPerson.name}
                  isMissing={selectedPerson.status === 'MISSING'}
                  className="h-36 w-28 shrink-0"
                />

                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-2xl font-bold text-[#F1F0EB]">
                        {selectedPerson.name}{' '}
                        <span className="font-display text-sm font-medium tracking-wider text-[#777B82] uppercase">
                          / {selectedPerson.nameEn} ({selectedPerson.age})
                        </span>
                      </h2>
                      <p className="mt-0.5 text-sm text-[#C5A46D]">
                        {selectedPerson.role} · {selectedPerson.department}
                      </p>
                    </div>
                    <ClassifiedStamp
                      text={selectedPerson.status}
                      tone={
                        selectedPerson.status === 'MISSING' ? 'crimson' : 'muted'
                      }
                    />
                  </div>

                  <p className="text-sm leading-relaxed text-[#A2A6AE] keep-all">
                    {selectedPerson.bio}
                  </p>

                  {/* 조사관 분류 태그 및 보드 전송 */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 font-mono-data text-[10px] text-[#777B82] uppercase">
                        MY TAG:
                      </span>
                      {TAG_OPTIONS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            audioEngine.playClick();
                            setPersonTag(
                              casePkg.meta.id,
                              selectedPerson.id,
                              t.id
                            );
                          }}
                          className={`border px-2.5 py-1 font-mono-data text-[10px] transition-colors ${
                            currentTag === t.id
                              ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                              : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#777B82] hover:text-[#F1F0EB]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleSendPersonToBoard}
                      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-[11px] uppercase transition-colors ${
                        isOnBoard
                          ? 'border-[#C5A46D]/60 bg-[#C5A46D]/12 text-[#C5A46D]'
                          : 'border-[#F1F0EB]/20 bg-[#0C0D0F] text-[#F1F0EB] hover:border-[#C5A46D]'
                      }`}
                    >
                      {isOnBoard ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>보드 배치됨 (이동)</span>
                        </>
                      ) : (
                        <>
                          <GitBranch className="h-3.5 w-3.5" />
                          <span>추리 보드에 인물 추가</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* 2단 비교: 공식 진술서 vs 교차 검증 모순점 */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-3 border border-[#F1F0EB]/12 bg-[#0C0D0F] p-4 lg:col-span-5">
                  <div className="border-b border-[#F1F0EB]/10 pb-2">
                    <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
                      OFFICIAL STATEMENT
                    </span>
                    <p className="mt-1 font-mono-data text-xs text-[#C5A46D]">
                      ALIBI: {selectedPerson.keyAlibiTime}
                    </p>
                  </div>
                  <blockquote className="text-sm leading-relaxed text-[#F1F0EB] keep-all">
                    “{selectedPerson.officialStatement}”
                  </blockquote>
                </div>

                <div className="space-y-3 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2">
                    <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
                      CROSS-EVIDENCE VERIFICATION
                    </span>
                    <span className="font-mono-data text-[10px] text-[#777B82]">
                      {selectedPerson.contradictions.length} LINKS
                    </span>
                  </div>

                  {selectedPerson.contradictions.map((c) => {
                    const evidenceUnlocked =
                      progressState.inspectedEvidenceIds.includes(c.evidenceId);

                    if (!evidenceUnlocked) {
                      return (
                        <div
                          key={c.evidenceId}
                          className="flex flex-wrap items-center justify-between gap-3 border border-[#F1F0EB]/12 bg-[#0C0D0F] p-4"
                        >
                          <div className="flex items-center gap-2.5 text-xs text-[#777B82]">
                            <Lock className="h-4 w-4 shrink-0" />
                            <span>
                              관련 증거(<strong className="font-mono-data text-[#F1F0EB]">{c.evidenceId}</strong>)를 아직 열람하지 않았습니다.
                            </span>
                          </div>
                          <Link
                            to={`/case/${casePkg.meta.id}/evidence?id=${c.evidenceId}`}
                            onClick={() => audioEngine.playClick()}
                            className="inline-flex items-center gap-1 font-mono-data text-[11px] text-[#C5A46D] hover:underline"
                          >
                            <span>[{c.evidenceId} 열람하기]</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      );
                    }

                    const isCritical = c.severity === 'CRITICAL';
                    const isExoneration = c.severity === 'EXONERATION';

                    return (
                      <div
                        key={c.evidenceId}
                        className={`border p-4 ${
                          isCritical
                            ? 'border-[#E5484D]/60 bg-[#E5484D]/8'
                            : isExoneration
                              ? 'border-[#C5A46D]/55 bg-[#C5A46D]/8'
                              : 'border-[#C5A46D]/35 bg-[#0C0D0F]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[10px]">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isCritical
                                ? 'text-[#E5484D]'
                                : isExoneration
                                  ? 'text-[#C5A46D]'
                                  : 'text-[#C5A46D]'
                            }`}
                          >
                            {isExoneration ? (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            ) : (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            )}
                            {isCritical
                              ? 'CRITICAL CONTRADICTION'
                              : isExoneration
                                ? 'ALIBI / EXONERATION CLUE'
                                : 'DISCREPANCY DETECTED'}
                          </span>

                          <Link
                            to={`/case/${casePkg.meta.id}/evidence?id=${c.evidenceId}`}
                            onClick={() => audioEngine.playClick()}
                            className="text-[#F1F0EB] underline hover:text-[#C5A46D]"
                          >
                            {c.evidenceId} 원문 보기
                          </Link>
                        </div>

                        <p className="mt-2 font-mono-data text-[11px] text-[#777B82]">
                          진술 요지: “{c.claimExcerpt}”
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#F1F0EB] keep-all">
                          {c.contradictionSummary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </DossierFrame>
        </div>
      </div>
    </div>
  );
}
