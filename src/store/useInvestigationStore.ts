import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DeductionEdge, DeductionNode } from '../types/board';
import type {
  CaseProgressState,
  InvestigationStoreState,
  PersonTag,
  ReportSubmission,
  VerdictResult,
} from '../types/investigation';

function createInitialBoardNodes(): DeductionNode[] {
  return [
    {
      id: 'person-P-01',
      type: 'person',
      position: { x: 80, y: 120 },
      data: { kind: 'person', personId: 'P-01' },
    },
    {
      id: 'evidence-EV-01',
      type: 'evidence',
      position: { x: 420, y: 60 },
      data: { kind: 'evidence', evidenceId: 'EV-01' },
    },
    {
      id: 'evidence-EV-02',
      type: 'evidence',
      position: { x: 420, y: 260 },
      data: { kind: 'evidence', evidenceId: 'EV-02' },
    },
  ];
}

function createInitialBoardEdges(): DeductionEdge[] {
  return [
    {
      id: 'seed-edge-ev01-ev02',
      source: 'evidence-EV-01',
      target: 'evidence-EV-02',
      type: 'relation',
      data: {
        relation: 'CONTRADICTS',
        note: '공식 도주 vs 공익제보 경고',
      },
    },
  ];
}

export function createInitialCaseProgress(): CaseProgressState {
  return {
    briefingViewed: false,
    inspectedEvidenceIds: [],
    pinnedEvidenceIds: [],
    unlockedForensicIds: [],
    inspectedPersonIds: [],
    personTags: {},
    timelineRecoveredVisited: false,
    checkedPromptIds: [],
    quickMemoText: '',
    boardNodes: createInitialBoardNodes(),
    boardEdges: createInitialBoardEdges(),
    reportDraft: {
      natureOptionId: '',
      blackoutOptionId: '',
      accusedPersonIds: [],
      mastermindId: '',
      keyEvidenceIds: [],
    },
    verdictResult: null,
    lastUpdatedAt: new Date().toISOString(),
  };
}

function ensureCaseProgress(
  cases: Record<string, CaseProgressState>,
  caseId: string
): CaseProgressState {
  return cases[caseId] ?? createInitialCaseProgress();
}

export const useInvestigationStore = create<InvestigationStoreState>()(
  persist(
    (set, get) => ({
      activeCaseId: 'case-001',
      audioEnabled: false,
      ambientEnabled: true,
      volume: 0.45,
      hasEnteredSystem: false,
      cases: {
        'case-001': createInitialCaseProgress(),
      },

      enterSystem: (withAudio: boolean) =>
        set({
          hasEnteredSystem: true,
          audioEnabled: withAudio,
        }),

      setActiveCaseId: (caseId: string) =>
        set((state) => ({
          activeCaseId: caseId,
          cases: {
            ...state.cases,
            [caseId]: ensureCaseProgress(state.cases, caseId),
          },
        })),

      setAudioEnabled: (enabled: boolean) => set({ audioEnabled: enabled }),

      toggleAudio: () =>
        set((state) => ({ audioEnabled: !state.audioEnabled })),

      setAmbientEnabled: (enabled: boolean) => set({ ambientEnabled: enabled }),

      setVolume: (volume: number) =>
        set({ volume: Math.max(0, Math.min(1, volume)) }),

      markBriefingViewed: (caseId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          if (curr.briefingViewed) return state;
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                briefingViewed: true,
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      markEvidenceInspected: (caseId: string, evidenceId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          if (curr.inspectedEvidenceIds.includes(evidenceId)) return state;
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                inspectedEvidenceIds: [...curr.inspectedEvidenceIds, evidenceId],
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      togglePinEvidence: (caseId: string, evidenceId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          const exists = curr.pinnedEvidenceIds.includes(evidenceId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                pinnedEvidenceIds: exists
                  ? curr.pinnedEvidenceIds.filter((id) => id !== evidenceId)
                  : [...curr.pinnedEvidenceIds, evidenceId],
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      unlockForensicDetail: (caseId: string, triggerId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          if (curr.unlockedForensicIds.includes(triggerId)) return state;
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                unlockedForensicIds: [...curr.unlockedForensicIds, triggerId],
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      markPersonInspected: (caseId: string, personId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          if (curr.inspectedPersonIds.includes(personId)) return state;
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                inspectedPersonIds: [...curr.inspectedPersonIds, personId],
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setPersonTag: (caseId: string, personId: string, tag: PersonTag) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                personTags: {
                  ...curr.personTags,
                  [personId]: tag,
                },
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      markTimelineRecoveredVisited: (caseId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          if (curr.timelineRecoveredVisited) return state;
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                timelineRecoveredVisited: true,
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      toggleBoardPrompt: (caseId: string, promptId: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          const exists = curr.checkedPromptIds.includes(promptId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                checkedPromptIds: exists
                  ? curr.checkedPromptIds.filter((id) => id !== promptId)
                  : [...curr.checkedPromptIds, promptId],
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setQuickMemoText: (caseId: string, text: string) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                quickMemoText: text,
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setBoardNodes: (caseId: string, nodes: DeductionNode[]) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                boardNodes: nodes,
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setBoardEdges: (caseId: string, edges: DeductionEdge[]) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                boardEdges: edges,
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      addNodeToBoard: (caseId: string, node: DeductionNode) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          if (curr.boardNodes.some((n) => n.id === node.id)) return state;
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                boardNodes: [...curr.boardNodes, node],
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      updateReportDraft: (caseId: string, patch: Partial<ReportSubmission>) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                reportDraft: {
                  ...curr.reportDraft,
                  ...patch,
                },
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setVerdictResult: (caseId: string, result: VerdictResult | null) =>
        set((state) => {
          const curr = ensureCaseProgress(state.cases, caseId);
          return {
            cases: {
              ...state.cases,
              [caseId]: {
                ...curr,
                verdictResult: result,
                lastUpdatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      resetCaseProgress: (caseId: string) =>
        set((state) => ({
          cases: {
            ...state.cases,
            [caseId]: createInitialCaseProgress(),
          },
        })),

      resetAllData: () => {
        const { audioEnabled, ambientEnabled, volume } = get();
        set({
          activeCaseId: 'case-001',
          hasEnteredSystem: false,
          audioEnabled,
          ambientEnabled,
          volume,
          cases: {
            'case-001': createInitialCaseProgress(),
          },
        });
      },
    }),
    {
      name: 'case-404-state-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
