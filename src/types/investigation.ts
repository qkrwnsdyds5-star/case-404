import type { EndingId } from './case';
import type { DeductionEdge, DeductionNode } from './board';

export type PersonTag = 'UNCLASSIFIED' | 'SUSPECT' | 'WITNESS' | 'VICTIM';

export interface ReportSubmission {
  natureOptionId: string;
  blackoutOptionId: string;
  accusedPersonIds: string[];
  mastermindId: string;
  keyEvidenceIds: string[];
}

export interface VerdictResult {
  endingId: EndingId;
  score: number;
  breakdown: {
    natureCorrect: boolean;
    blackoutCorrect: boolean;
    culpritStatus: 'EXACT' | 'OVER_ACCUSED' | 'PARTIAL' | 'MISDIRECTED';
    mastermindCorrect: boolean;
    evidenceDomainsCovered: number;
    missingDomains: string[];
  };
  feedbackNotes: string[];
  submittedAt: string;
}

export interface CaseProgressState {
  briefingViewed: boolean;
  inspectedEvidenceIds: string[];
  pinnedEvidenceIds: string[];
  unlockedForensicIds: string[];
  inspectedPersonIds: string[];
  personTags: Record<string, PersonTag>;
  timelineRecoveredVisited: boolean;
  checkedPromptIds: string[];
  quickMemoText: string;
  boardNodes: DeductionNode[];
  boardEdges: DeductionEdge[];
  reportDraft: ReportSubmission;
  verdictResult: VerdictResult | null;
  lastUpdatedAt: string;
}

export interface ProgressBreakdown {
  totalPercent: number;
  briefingDone: boolean;
  evidencesInspected: number;
  evidencesTotal: number;
  personsInspected: number;
  personsTotal: number;
  timelineReviewed: boolean;
  boardActive: boolean;
}

export interface InvestigationStoreState {
  activeCaseId: string;
  audioEnabled: boolean;
  ambientEnabled: boolean;
  volume: number;
  hasEnteredSystem: boolean;
  cases: Record<string, CaseProgressState>;

  enterSystem: (withAudio: boolean) => void;
  setActiveCaseId: (caseId: string) => void;
  setAudioEnabled: (enabled: boolean) => void;
  toggleAudio: () => void;
  setAmbientEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;

  markBriefingViewed: (caseId: string) => void;
  markEvidenceInspected: (caseId: string, evidenceId: string) => void;
  togglePinEvidence: (caseId: string, evidenceId: string) => void;
  unlockForensicDetail: (caseId: string, triggerId: string) => void;
  markPersonInspected: (caseId: string, personId: string) => void;
  setPersonTag: (caseId: string, personId: string, tag: PersonTag) => void;
  markTimelineRecoveredVisited: (caseId: string) => void;
  toggleBoardPrompt: (caseId: string, promptId: string) => void;
  setQuickMemoText: (caseId: string, text: string) => void;

  setBoardNodes: (caseId: string, nodes: DeductionNode[]) => void;
  setBoardEdges: (caseId: string, edges: DeductionEdge[]) => void;
  addNodeToBoard: (caseId: string, node: DeductionNode) => void;

  updateReportDraft: (caseId: string, patch: Partial<ReportSubmission>) => void;
  setVerdictResult: (caseId: string, result: VerdictResult | null) => void;

  resetCaseProgress: (caseId: string) => void;
  resetAllData: () => void;
}
