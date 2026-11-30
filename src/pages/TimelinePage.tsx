import { useMemo, useState } from 'react';
import {
  Link,
  useOutletContext,
  useSearchParams,
} from 'react-router';
import {
  AlertOctagon,
  ArrowRight,
  Clock,
  Eye,
  FileSearch,
  MapPin,
  Users,
} from 'lucide-react';
import { ClassifiedStamp } from '../components/ui/ClassifiedStamp';
import { DossierFrame } from '../components/ui/DossierFrame';
import { audioEngine } from '../lib/audioEngine';
import { useInvestigationStore } from '../store/useInvestigationStore';
import type { CasePackage, FacilityZone } from '../types/case';
import type { CaseProgressState, ProgressBreakdown } from '../types/investigation';

interface CaseOutletContext {
  casePkg: CasePackage;
  progressState: CaseProgressState;
  breakdown: ProgressBreakdown;
}

const ZONE_LABELS: Record<'ALL' | FacilityZone, string> = {
  ALL: '전체 구역',
  B3_LAB: 'B3 연구동',
  B2_DOCK: 'B2 하역장·계단',
  GATE_EXT: '정문·외부',
};

export function TimelinePage() {
  const { casePkg, progressState } = useOutletContext<CaseOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [mode, setMode] = useState<'OFFICIAL' | 'RECOVERED'>(
    progressState.timelineRecoveredVisited ? 'RECOVERED' : 'OFFICIAL'
  );
  const [zoneFilter, setZoneFilter] = useState<'ALL' | FacilityZone>('ALL');
  const [personFilter, setPersonFilter] = useState<string>('ALL');

  const markTimelineRecoveredVisited = useInvestigationStore(
    (s) => s.markTimelineRecoveredVisited
  );

  const personMap = useMemo(
    () => new Map(casePkg.persons.map((p) => [p.id, p])),
    [casePkg.persons]
  );
  const evidenceMap = useMemo(
    () => new Map(casePkg.evidences.map((e) => [e.id, e])),
    [casePkg.evidences]
  );

  const visibleEvents = useMemo(() => {
    return casePkg.timeline.filter((ev) => {
      if (mode === 'OFFICIAL') {
        if (ev.layer === 'RECOVERED') return false;
      } else {
        if (ev.layer === 'OFFICIAL') return false;
      }
      if (zoneFilter !== 'ALL' && ev.zone !== zoneFilter) return false;
      if (
        personFilter !== 'ALL' &&
        !ev.involvedPersonIds.includes(personFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [casePkg.timeline, mode, zoneFilter, personFilter]);

  const requestedId = searchParams.get('id');
  const selectedEvent =
    visibleEvents.find((ev) => ev.id === requestedId) ??
    casePkg.timeline.find((ev) => ev.id === requestedId) ??
    visibleEvents[0];

  const handleSwitchMode = (nextMode: 'OFFICIAL' | 'RECOVERED') => {
    audioEngine.playDocOpen();
    setMode(nextMode);
    if (nextMode === 'RECOVERED') {
      markTimelineRecoveredVisited(casePkg.meta.id);
    }
  };

  const linkedEvidence = selectedEvent?.evidenceId
    ? evidenceMap.get(selectedEvent.evidenceId)
    : undefined;

  return (
    <div className="space-y-5">
      {/* 헤더 및 듀얼 레이어 스위치 */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#F1F0EB]/12 pb-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-data text-[11px] tracking-[0.16em] text-[#C5A46D] uppercase">
            04 // CHRONOLOGY RECONSTRUCTION ({casePkg.meta.incidentDate})
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            TIMELINE
          </h1>
        </div>

        <div className="flex border border-[#F1F0EB]/15 bg-[#181A1E]">
          <button
            type="button"
            onClick={() => handleSwitchMode('OFFICIAL')}
            className={`border-b-2 px-4 py-2 font-mono-data text-xs uppercase transition-colors ${
              mode === 'OFFICIAL'
                ? 'border-[#F1F0EB] bg-[#0C0D0F] text-[#F1F0EB]'
                : 'border-transparent text-[#777B82] hover:text-[#F1F0EB]'
            }`}
          >
            OFFICIAL VIEW (공식 기록)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('RECOVERED')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2 font-mono-data text-xs uppercase transition-colors ${
              mode === 'RECOVERED'
                ? 'border-[#E5484D] bg-[#E5484D]/12 text-[#E5484D]'
                : 'border-transparent text-[#777B82] hover:text-[#C5A46D]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>RECOVERED VIEW (교차 복구)</span>
          </button>
        </div>
      </div>

      {/* 필터 바 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#F1F0EB]/12 bg-[#181A1E] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono-data text-[10px] text-[#777B82] uppercase">
            ZONE:
          </span>
          {(Object.keys(ZONE_LABELS) as Array<'ALL' | FacilityZone>).map(
            (zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setZoneFilter(zone);
                }}
                className={`border px-2.5 py-1 font-mono-data text-[11px] transition-colors ${
                  zoneFilter === zone
                    ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                    : 'border-[#F1F0EB]/12 bg-[#0C0D0F] text-[#777B82] hover:text-[#F1F0EB]'
                }`}
              >
                {ZONE_LABELS[zone]}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="timeline-person-filter"
            className="font-mono-data text-[10px] text-[#777B82] uppercase"
          >
            SUBJECT:
          </label>
          <select
            id="timeline-person-filter"
            value={personFilter}
            onChange={(e) => {
              audioEngine.playClick();
              setPersonFilter(e.target.value);
            }}
            className="border border-[#F1F0EB]/15 bg-[#0C0D0F] px-2.5 py-1 font-mono-data text-xs text-[#F1F0EB] focus:border-[#C5A46D] focus:outline-none"
          >
            <option value="ALL">전체 인물 (7)</option>
            {casePkg.persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 본문: 좌측 타임라인 레일(7) + 우측 이벤트 상세(5) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-2.5 xl:col-span-7">
          {mode === 'OFFICIAL' && (
            <div className="border border-[#F1F0EB]/15 bg-[#181A1E] px-4 py-3 font-mono-data text-xs text-[#A2A6AE]">
              공식 보고서 뷰입니다. <strong>22:13 ~ 23:00</strong> 구간이 시스템 장애로 비어 있습니다.
              우측 상단 <strong>RECOVERED VIEW</strong>로 전환하면 물리 레이어에서 복구된 실제 동선이 중첩됩니다.
            </div>
          )}

          {visibleEvents.length === 0 ? (
            <div className="border border-[#F1F0EB]/10 bg-[#181A1E] p-5 font-mono-data text-xs text-[#777B82]">
              선택한 필터에 해당하는 타임라인 이벤트가 없습니다.
            </div>
          ) : (
            visibleEvents.map((ev) => {
              const selected = selectedEvent?.id === ev.id;
              const displayTitle =
                mode === 'OFFICIAL' && ev.officialTitle
                  ? ev.officialTitle
                  : ev.title;
              const displayDesc =
                mode === 'OFFICIAL' && ev.officialDescription
                  ? ev.officialDescription
                  : ev.description;

              return (
                <div key={ev.id} className="space-y-2">
                  {/* 공식 뷰 22:13 직후 47분 공백 경고 배너 */}
                  {mode === 'OFFICIAL' && ev.id === 'TL-21' && (
                    <div className="border border-dashed border-[#E5484D]/60 bg-[#E5484D]/8 p-4 font-mono-data text-xs text-[#E5484D]">
                      <AlertOctagon className="mr-2 inline h-4 w-4" />
                      [ 22:13:00 ~ 23:00:00 // 47 MINUTES OFFICIAL DATA MISSING ]
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setSearchParams({ id: ev.id });
                    }}
                    className={`flex w-full gap-4 border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#C5A46D] ${
                      selected
                        ? 'border-[#C5A46D] bg-[#1F2228]'
                        : ev.isInBlackoutWindow
                          ? 'border-[#E5484D]/45 bg-[#E5484D]/8 hover:border-[#E5484D]'
                          : 'border-[#F1F0EB]/12 bg-[#181A1E] hover:border-[#F1F0EB]/30'
                    }`}
                  >
                    <div className="w-20 shrink-0 border-r border-[#F1F0EB]/10 pr-3">
                      <span
                        className={`font-mono-data text-xs font-bold ${
                          ev.isInBlackoutWindow
                            ? 'text-[#E5484D]'
                            : 'text-[#C5A46D]'
                        }`}
                      >
                        {ev.timestamp}
                      </span>
                      <p className="mt-1 font-mono-data text-[9px] text-[#777B82] uppercase">
                        {ev.id}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-data border border-[#F1F0EB]/15 px-1.5 py-0.5 text-[9px] text-[#777B82]">
                          {ZONE_LABELS[ev.zone]}
                        </span>
                        {ev.isInBlackoutWindow && (
                          <span className="font-mono-data bg-[#E5484D] px-1.5 py-0.5 text-[9px] font-bold text-[#0C0D0F]">
                            47M BLACKOUT
                          </span>
                        )}
                        {ev.evidenceId && (
                          <span className="font-mono-data text-[10px] text-[#C5A46D]">
                            {ev.evidenceId}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 text-sm font-semibold text-[#F1F0EB] keep-all">
                        {displayTitle}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs text-[#A2A6AE] keep-all">
                        {displayDesc}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* 우측: 선택된 타임라인 이벤트 상세 */}
        <div className="xl:col-span-5">
          {selectedEvent && (
            <DossierFrame
              code={`${selectedEvent.id} // ${selectedEvent.timestamp}`}
              label={
                selectedEvent.isInBlackoutWindow
                  ? 'BLACKOUT WINDOW'
                  : ZONE_LABELS[selectedEvent.zone]
              }
              accent={selectedEvent.isInBlackoutWindow ? 'crimson' : 'brass'}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <ClassifiedStamp
                    text={
                      mode === 'OFFICIAL' ? 'OFFICIAL RECORD' : 'RECOVERED LOG'
                    }
                    tone={
                      selectedEvent.isInBlackoutWindow ? 'crimson' : 'brass'
                    }
                  />
                  <span className="inline-flex items-center gap-1 font-mono-data text-xs text-[#777B82]">
                    <Clock className="h-3.5 w-3.5" />
                    {selectedEvent.timestamp}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#F1F0EB] keep-all">
                  {mode === 'OFFICIAL' && selectedEvent.officialTitle
                    ? selectedEvent.officialTitle
                    : selectedEvent.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#A2A6AE] keep-all">
                  {mode === 'OFFICIAL' && selectedEvent.officialDescription
                    ? selectedEvent.officialDescription
                    : selectedEvent.description}
                </p>

                <div className="flex items-center gap-2 border-t border-[#F1F0EB]/10 pt-3 font-mono-data text-xs text-[#777B82]">
                  <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" />
                  <span>위치 구역: {ZONE_LABELS[selectedEvent.zone]}</span>
                </div>

                {/* 관련 인물 */}
                {selectedEvent.involvedPersonIds.length > 0 && (
                  <div className="space-y-2 border-t border-[#F1F0EB]/10 pt-3">
                    <p className="inline-flex items-center gap-1.5 font-mono-data text-[10px] tracking-wider text-[#777B82] uppercase">
                      <Users className="h-3.5 w-3.5" />
                      INVOLVED SUBJECTS
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedEvent.involvedPersonIds.map((pid) => {
                        const p = personMap.get(pid);
                        return (
                          <Link
                            key={pid}
                            to={`/case/${casePkg.meta.id}/persons?id=${pid}`}
                            onClick={() => audioEngine.playClick()}
                            className="border border-[#F1F0EB]/15 bg-[#0C0D0F] px-2.5 py-1 font-mono-data text-xs text-[#F1F0EB] hover:border-[#C5A46D] hover:text-[#C5A46D]"
                          >
                            {pid} · {p?.name ?? pid}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 근거 증거 카드 */}
                {linkedEvidence && (
                  <div className="space-y-2 border border-[#C5A46D]/35 bg-[#0C0D0F] p-4">
                    <div className="flex items-center justify-between font-mono-data text-[10px]">
                      <span className="inline-flex items-center gap-1 text-[#C5A46D]">
                        <FileSearch className="h-3.5 w-3.5" />
                        LINKED EVIDENCE // {linkedEvidence.id}
                      </span>
                      <span className="text-[#777B82]">
                        {linkedEvidence.type.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#F1F0EB]">
                      {linkedEvidence.title}
                    </p>
                    <p className="text-xs leading-relaxed text-[#A2A6AE] keep-all">
                      {linkedEvidence.summary}
                    </p>
                    <Link
                      to={`/case/${casePkg.meta.id}/evidence?id=${linkedEvidence.id}`}
                      onClick={() => audioEngine.playDocOpen()}
                      className="mt-2 inline-flex items-center gap-1.5 bg-[#F1F0EB] px-3 py-1.5 font-mono-data text-[11px] font-semibold text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
                    >
                      <span>증거 보관소에서 상세 열람</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </DossierFrame>
          )}
        </div>
      </div>
    </div>
  );
}
