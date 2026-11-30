import { useEffect, useMemo, useState } from 'react';
import {
  Link,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from 'react-router';
import {
  Check,
  Clock,
  FilePlus2,
  GitBranch,
  Pin,
  Search,
  Users,
} from 'lucide-react';
import { EvidenceViewer } from '../components/forensics/EvidenceViewer';
import { ClassifiedStamp } from '../components/ui/ClassifiedStamp';
import { DossierFrame } from '../components/ui/DossierFrame';
import { audioEngine } from '../lib/audioEngine';
import { useInvestigationStore } from '../store/useInvestigationStore';
import type { CasePackage, EvidenceType } from '../types/case';
import type { CaseProgressState, ProgressBreakdown } from '../types/investigation';

interface CaseOutletContext {
  casePkg: CasePackage;
  progressState: CaseProgressState;
  breakdown: ProgressBreakdown;
}

type StatusFilter = 'ALL' | 'UNREAD' | 'PINNED';

const TYPE_FILTERS: Array<{ id: 'ALL' | EvidenceType; label: string }> = [
  { id: 'ALL', label: 'ALL' },
  { id: 'document', label: 'DOCUMENT' },
  { id: 'log', label: 'LOG' },
  { id: 'email', label: 'EMAIL' },
  { id: 'audio', label: 'AUDIO' },
  { id: 'photo', label: 'PHOTO' },
  { id: 'message', label: 'MESSAGE' },
];

export function EvidenceRoomPage() {
  const { casePkg, progressState } = useOutletContext<CaseOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | EvidenceType>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [memoAddedNotice, setMemoAddedNotice] = useState<string | null>(null);

  const markEvidenceInspected = useInvestigationStore(
    (s) => s.markEvidenceInspected
  );
  const togglePinEvidence = useInvestigationStore((s) => s.togglePinEvidence);
  const unlockForensicDetail = useInvestigationStore(
    (s) => s.unlockForensicDetail
  );
  const addNodeToBoard = useInvestigationStore((s) => s.addNodeToBoard);
  const setQuickMemoText = useInvestigationStore((s) => s.setQuickMemoText);

  const requestedId = searchParams.get('id');
  const selectedEvidence =
    casePkg.evidences.find((e) => e.id === requestedId) ??
    casePkg.evidences[0];

  useEffect(() => {
    if (selectedEvidence) {
      markEvidenceInspected(casePkg.meta.id, selectedEvidence.id);
    }
  }, [casePkg.meta.id, selectedEvidence, markEvidenceInspected]);

  const personNameMap = useMemo(
    () => new Map(casePkg.persons.map((p) => [p.id, p.name])),
    [casePkg.persons]
  );

  const filteredEvidences = useMemo(() => {
    const q = query.trim().toLowerCase();
    return casePkg.evidences.filter((item) => {
      if (typeFilter !== 'ALL' && item.type !== typeFilter) return false;
      const isInspected = progressState.inspectedEvidenceIds.includes(item.id);
      const isPinned = progressState.pinnedEvidenceIds.includes(item.id);
      if (statusFilter === 'UNREAD' && isInspected) return false;
      if (statusFilter === 'PINNED' && !isPinned) return false;

      if (!q) return true;
      const linkedNames = item.linkedPersonIds
        .map((pid) => personNameMap.get(pid) ?? '')
        .join(' ');
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.timestamp.toLowerCase().includes(q) ||
        linkedNames.toLowerCase().includes(q)
      );
    });
  }, [
    casePkg.evidences,
    query,
    typeFilter,
    statusFilter,
    progressState.inspectedEvidenceIds,
    progressState.pinnedEvidenceIds,
    personNameMap,
  ]);

  if (!selectedEvidence) return null;

  const isPinned = progressState.pinnedEvidenceIds.includes(selectedEvidence.id);
  const boardNodeId = `evidence-${selectedEvidence.id}`;
  const isOnBoard = progressState.boardNodes.some((n) => n.id === boardNodeId);

  const handleSelectEvidence = (id: string) => {
    audioEngine.playDocOpen();
    setSearchParams({ id });
    setMemoAddedNotice(null);
  };

  const handleSendToBoard = () => {
    audioEngine.playDocOpen();
    if (isOnBoard) {
      navigate(`/case/${casePkg.meta.id}/board`);
      return;
    }
    const idx = progressState.boardNodes.length;
    addNodeToBoard(casePkg.meta.id, {
      id: boardNodeId,
      type: 'evidence',
      position: {
        x: 120 + (idx % 3) * 280,
        y: 90 + Math.floor(idx / 3) * 190,
      },
      data: {
        kind: 'evidence',
        evidenceId: selectedEvidence.id,
      },
    });
  };

  const handleAppendToMemo = () => {
    audioEngine.playClick();
    const tag = `[${selectedEvidence.id}] ${selectedEvidence.title}`;
    const existing = progressState.quickMemoText.trim();
    if (!existing.includes(selectedEvidence.id)) {
      const next = existing ? `${existing}\n- ${tag}: ` : `- ${tag}: `;
      setQuickMemoText(casePkg.meta.id, next);
    }
    setMemoAddedNotice('빠른 수사 메모(우상단 MEMO)에 증거 참조가 기록되었습니다.');
  };

  return (
    <div className="space-y-5">
      {/* 페이지 헤더 */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#F1F0EB]/12 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-data text-[11px] tracking-[0.16em] text-[#C5A46D] uppercase">
            02 // EVIDENCE REPOSITORY ({casePkg.evidences.length} FILES)
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            EVIDENCE ROOM
          </h1>
        </div>
        <div className="font-mono-data text-xs text-[#777B82]">
          INSPECTED{' '}
          <span className="text-[#C5A46D]">
            {progressState.inspectedEvidenceIds.length}
          </span>{' '}
          / {casePkg.evidences.length} · PINNED{' '}
          <span className="text-[#F1F0EB]">
            {progressState.pinnedEvidenceIds.length}
          </span>
        </div>
      </div>

      {/* 스플릿 작업공간: 좌측 인덱스(5) / 우측 뷰어(7) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 좌측: 검색·필터 및 증거 목록 */}
        <div className="space-y-3 xl:col-span-5">
          <div className="border border-[#F1F0EB]/12 bg-[#181A1E] p-3.5 space-y-3">
            {/* 검색창 */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#777B82]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ID(EV-07), 인물명, 키워드, 시각 검색..."
                aria-label="증거 검색"
                className="w-full border border-[#F1F0EB]/15 bg-[#0C0D0F] py-2 pr-3 pl-9 text-sm text-[#F1F0EB] placeholder:text-[#777B82]/70 focus:border-[#C5A46D] focus:outline-none"
              />
            </div>

            {/* 유형 필터 */}
            <div className="flex flex-wrap gap-1">
              {TYPE_FILTERS.map((t) => {
                const active = typeFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setTypeFilter(t.id);
                    }}
                    className={`border px-2 py-1 font-mono-data text-[10px] uppercase transition-colors ${
                      active
                        ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                        : 'border-[#F1F0EB]/12 bg-[#0C0D0F] text-[#777B82] hover:text-[#F1F0EB]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* 상태 필터 */}
            <div className="flex items-center gap-1 border-t border-[#F1F0EB]/10 pt-2.5">
              {(
                [
                  { id: 'ALL', label: '전체' },
                  { id: 'UNREAD', label: '미열람' },
                  { id: 'PINNED', label: '핀 고정' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setStatusFilter(s.id);
                  }}
                  className={`border-b-2 px-2.5 py-1 font-mono-data text-[11px] transition-colors ${
                    statusFilter === s.id
                      ? 'border-[#C5A46D] text-[#F1F0EB]'
                      : 'border-transparent text-[#777B82] hover:text-[#F1F0EB]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
              <span className="ml-auto font-mono-data text-[10px] text-[#777B82]">
                {filteredEvidences.length} MATCHED
              </span>
            </div>
          </div>

          {/* 증거 카드 리스트 */}
          <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
            {filteredEvidences.length === 0 ? (
              <div className="border border-[#F1F0EB]/10 bg-[#181A1E] p-5 font-mono-data text-xs text-[#777B82]">
                조건에 일치하는 증거 파일이 없습니다.
              </div>
            ) : (
              filteredEvidences.map((item) => {
                const selected = item.id === selectedEvidence.id;
                const inspected = progressState.inspectedEvidenceIds.includes(
                  item.id
                );
                const pinned = progressState.pinnedEvidenceIds.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectEvidence(item.id)}
                    className={`block w-full border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
                      selected
                        ? 'border-[#C5A46D] bg-[#1F2228]'
                        : 'border-[#F1F0EB]/12 bg-[#181A1E] hover:border-[#F1F0EB]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono-data text-[10px]">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#C5A46D]">
                          {item.id}
                        </span>
                        <span className="border border-[#F1F0EB]/15 px-1.5 py-0.5 text-[#A2A6AE] uppercase">
                          {item.type}
                        </span>
                        {!inspected && (
                          <span className="bg-[#E5484D] px-1.5 py-0.5 font-semibold text-[#0C0D0F]">
                            NEW
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {pinned && (
                          <Pin className="h-3 w-3 text-[#C5A46D]" />
                        )}
                        <span
                          className={
                            item.classification === 'INTERCEPTED'
                              ? 'text-[#E5484D]'
                              : item.classification === 'RECOVERED'
                                ? 'text-[#C5A46D]'
                                : 'text-[#777B82]'
                          }
                        >
                          {item.classification}
                        </span>
                      </div>
                    </div>

                    <h2 className="mt-1.5 text-sm font-semibold text-[#F1F0EB] keep-all">
                      {item.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-[#777B82] keep-all">
                      {item.summary}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 우측: 선택된 증거 상세 뷰어 */}
        <div className="xl:col-span-7">
          <DossierFrame
            code={`${selectedEvidence.id} // ${selectedEvidence.type.toUpperCase()}`}
            label={selectedEvidence.timestamp}
            accent={
              selectedEvidence.classification === 'INTERCEPTED'
                ? 'crimson'
                : 'brass'
            }
          >
            <div className="space-y-5">
              {/* 증거 메타 + 액션 바 */}
              <div className="space-y-3 border-b border-[#F1F0EB]/10 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ClassifiedStamp
                    text={selectedEvidence.classification}
                    tone={
                      selectedEvidence.classification === 'INTERCEPTED'
                        ? 'crimson'
                        : selectedEvidence.classification === 'RECOVERED'
                          ? 'brass'
                          : 'muted'
                    }
                  />
                  <span className="font-mono-data text-[11px] text-[#777B82]">
                    SOURCE: {selectedEvidence.source}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-[#F1F0EB] sm:text-2xl keep-all">
                  {selectedEvidence.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#A2A6AE] keep-all">
                  {selectedEvidence.summary}
                </p>

                {/* 조사관 액션 버튼 */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      togglePinEvidence(casePkg.meta.id, selectedEvidence.id);
                    }}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-xs uppercase transition-colors ${
                      isPinned
                        ? 'border-[#C5A46D] bg-[#C5A46D] font-semibold text-[#0C0D0F]'
                        : 'border-[#F1F0EB]/20 bg-[#0C0D0F] text-[#F1F0EB] hover:border-[#C5A46D]'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    <span>{isPinned ? '핵심 단서 핀 고정됨' : '핵심 단서 핀 고정'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendToBoard}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-xs uppercase transition-colors ${
                      isOnBoard
                        ? 'border-[#C5A46D]/60 bg-[#C5A46D]/12 text-[#C5A46D]'
                        : 'border-[#F1F0EB]/20 bg-[#0C0D0F] text-[#F1F0EB] hover:border-[#C5A46D]'
                    }`}
                  >
                    {isOnBoard ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>보드에 배치됨 (보드로 이동)</span>
                      </>
                    ) : (
                      <>
                        <GitBranch className="h-3.5 w-3.5" />
                        <span>추리 보드로 보내기</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleAppendToMemo}
                    className="inline-flex items-center gap-1.5 border border-[#F1F0EB]/20 bg-[#0C0D0F] px-3 py-1.5 font-mono-data text-xs text-[#F1F0EB] uppercase transition-colors hover:border-[#C5A46D]"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    <span>메모에 추가</span>
                  </button>
                </div>

                {memoAddedNotice && (
                  <p className="font-mono-data text-[11px] text-[#C5A46D]">
                    {memoAddedNotice}
                  </p>
                )}
              </div>

              {/* 유형별 전용 포렌식 뷰어 */}
              <EvidenceViewer
                evidence={selectedEvidence}
                unlockedForensicIds={progressState.unlockedForensicIds}
                onUnlockForensic={(triggerId) =>
                  unlockForensicDetail(casePkg.meta.id, triggerId)
                }
              />

              {/* 연관 인물 & 타임라인 교차 링크 */}
              {(selectedEvidence.linkedPersonIds.length > 0 ||
                selectedEvidence.linkedTimelineIds.length > 0) && (
                <div className="space-y-3 border-t border-[#F1F0EB]/10 pt-4">
                  {selectedEvidence.linkedPersonIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono-data text-[10px] tracking-wider text-[#777B82] uppercase">
                        <Users className="h-3 w-3" />
                        LINKED SUBJECTS:
                      </span>
                      {selectedEvidence.linkedPersonIds.map((pid) => (
                        <Link
                          key={pid}
                          to={`/case/${casePkg.meta.id}/persons?id=${pid}`}
                          onClick={() => audioEngine.playClick()}
                          className="border border-[#F1F0EB]/15 bg-[#0C0D0F] px-2 py-0.5 font-mono-data text-[11px] text-[#F1F0EB] hover:border-[#C5A46D] hover:text-[#C5A46D]"
                        >
                          {pid} ({personNameMap.get(pid) ?? pid})
                        </Link>
                      ))}
                    </div>
                  )}

                  {selectedEvidence.linkedTimelineIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono-data text-[10px] tracking-wider text-[#777B82] uppercase">
                        <Clock className="h-3 w-3" />
                        TIMELINE NODES:
                      </span>
                      {selectedEvidence.linkedTimelineIds.map((tlId) => (
                        <Link
                          key={tlId}
                          to={`/case/${casePkg.meta.id}/timeline?id=${tlId}`}
                          onClick={() => audioEngine.playClick()}
                          className="border border-[#F1F0EB]/15 bg-[#0C0D0F] px-2 py-0.5 font-mono-data text-[11px] text-[#C5A46D] hover:border-[#C5A46D]"
                        >
                          {tlId}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </DossierFrame>
        </div>
      </div>
    </div>
  );
}
