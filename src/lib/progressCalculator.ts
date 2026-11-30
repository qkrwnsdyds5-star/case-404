import type { CasePackage } from '../types/case';
import type { CaseProgressState, ProgressBreakdown } from '../types/investigation';

/**
 * GAME_DESIGN.md 기준 수사 진행률(0~100%)을 결정적으로 계산한다.
 * - 브리핑 확인: 10%
 * - 증거 열람: 40% (14종 비례)
 * - 인물 DB 분석: 20% (7인 비례)
 * - 타임라인 복구 뷰 검토: 15%
 * - 추리 보드 작업(노드 4개 이상 & 연결 2개 이상 또는 메모 1개 이상): 15%
 */
export function calculateCaseProgress(
  casePkg: CasePackage,
  progress: CaseProgressState
): ProgressBreakdown {
  const evidencesTotal = casePkg.evidences.length;
  const personsTotal = casePkg.persons.length;

  const evidencesInspected = progress.inspectedEvidenceIds.filter((id) =>
    casePkg.evidences.some((e) => e.id === id)
  ).length;
  const personsInspected = progress.inspectedPersonIds.filter((id) =>
    casePkg.persons.some((p) => p.id === id)
  ).length;

  const briefingScore = progress.briefingViewed ? 10 : 0;
  const evidenceScore =
    evidencesTotal > 0 ? (evidencesInspected / evidencesTotal) * 40 : 0;
  const personScore =
    personsTotal > 0 ? (personsInspected / personsTotal) * 20 : 0;
  const timelineScore = progress.timelineRecoveredVisited ? 15 : 0;

  const hasMemoNode = progress.boardNodes.some(
    (node) => node.type === 'memo' && node.data.kind === 'memo' && node.data.text.trim().length > 0
  );
  const boardActive =
    progress.boardNodes.length >= 4 &&
    (progress.boardEdges.length >= 2 || hasMemoNode);
  const boardScore = boardActive ? 15 : 0;

  const totalPercent = Math.min(
    100,
    Math.round(
      briefingScore + evidenceScore + personScore + timelineScore + boardScore
    )
  );

  return {
    totalPercent,
    briefingDone: progress.briefingViewed,
    evidencesInspected,
    evidencesTotal,
    personsInspected,
    personsTotal,
    timelineReviewed: progress.timelineRecoveredVisited,
    boardActive,
  };
}
