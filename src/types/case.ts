export type EvidenceType =
  | 'document'
  | 'log'
  | 'email'
  | 'audio'
  | 'photo'
  | 'message';

export type EdgeRelationType = 'SUPPORTS' | 'CONTRADICTS' | 'TIMELINE_LINK';

export type EndingId =
  | 'TRUTH_RECOVERED'
  | 'PARTIAL_EXPOSURE'
  | 'MISDIRECTED_VERDICT';

export type TimelineLayer = 'OFFICIAL' | 'RECOVERED' | 'BOTH';
export type FacilityZone = 'B3_LAB' | 'B2_DOCK' | 'GATE_EXT';

export interface CaseMeta {
  id: string;
  code: string;
  titleKo: string;
  titleEn: string;
  incidentDate: string;
  blackoutWindow: string;
  location: string;
  officialStatus: string;
  officialClosedDate: string;
  summaryOfficial: string;
  officialRedactedNote: string;
  informantAlias: string;
  informantMessage: string;
  terminalWarning: string;
  objectives: string[];
}

export type EvidencePayload =
  | {
      kind: 'document';
      docNumber: string;
      issuer: string;
      recipient: string;
      subject: string;
      sections: Array<{
        heading: string;
        body: string;
        redactedPhrase?: string;
        highlightQuote?: string;
      }>;
    }
  | {
      kind: 'log';
      systemName: string;
      entries: Array<{
        id: string;
        timestamp: string;
        level: 'INFO' | 'WARN' | 'ALERT' | 'CRITICAL';
        code: string;
        message: string;
        anomaly?: boolean;
      }>;
    }
  | {
      kind: 'email';
      from: string;
      to: string;
      sentAt: string;
      subject: string;
      securityTag: string;
      body: string[];
      highlightedLine?: string;
    }
  | {
      kind: 'audio';
      recorderLocation: string;
      tracks: Array<{
        id: string;
        label: string;
        recordedAt: string;
        durationSec: number;
        frequencyProfile: 'speech' | 'low-pass';
        transcript: Array<{
          timeSec: number;
          timecode: string;
          speaker: string;
          text: string;
          keyClue?: boolean;
        }>;
      }>;
    }
  | {
      kind: 'photo';
      scenes: Array<{
        id: string;
        label: string;
        location: string;
        capturedAt: string;
        visualKey: 'b2_stairs' | 'cryo_watch';
        caption: string;
        hotspots: Array<{
          id: string;
          xPct: number;
          yPct: number;
          title: string;
          detail: string;
          minZoom: number;
        }>;
      }>;
    }
  | {
      kind: 'message';
      platform: string;
      channelName: string;
      packets: Array<{
        id: string;
        timestamp: string;
        sender: string;
        senderRole: string;
        text: string;
        highlight?: boolean;
      }>;
      metadataBlock?: Array<{
        key: string;
        value: string;
        highlight?: boolean;
      }>;
    };

export interface EvidenceItem {
  id: string;
  caseId: string;
  type: EvidenceType;
  title: string;
  timestamp: string;
  source: string;
  classification: 'OFFICIAL' | 'RECOVERED' | 'INTERCEPTED';
  summary: string;
  linkedPersonIds: string[];
  linkedTimelineIds: string[];
  payload: EvidencePayload;
  interactiveTrigger?: {
    id: string;
    label: string;
    revealedDetail: string;
  };
}

export interface PersonContradiction {
  evidenceId: string;
  claimExcerpt: string;
  contradictionSummary: string;
  severity: 'CRITICAL' | 'WARNING' | 'EXONERATION';
}

export interface PersonProfile {
  id: string;
  caseId: string;
  codeName: string;
  name: string;
  nameEn: string;
  age: number;
  role: string;
  department: string;
  clearance: string;
  status: 'MISSING' | 'ACTIVE';
  avatarSeed: string;
  keyAlibiTime: string;
  bio: string;
  officialStatement: string;
  contradictions: PersonContradiction[];
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  layer: TimelineLayer;
  isInBlackoutWindow: boolean;
  zone: FacilityZone;
  title: string;
  officialTitle?: string;
  description: string;
  officialDescription?: string;
  involvedPersonIds: string[];
  evidenceId?: string;
}

export interface ReportOption {
  id: string;
  label: string;
  detail: string;
}

export interface EndingScript {
  id: EndingId;
  stamp: string;
  title: string;
  subtitle: string;
  summary: string;
  epilogueLines: string[];
  characterFates?: Array<{
    personId: string;
    outcome: string;
  }>;
}

export interface CaseSolution {
  correctNatureId: string;
  correctBlackoutId: string;
  trueCulpritIds: string[];
  mastermindId: string;
  misdirectPersonIds: string[];
  nonAbductorGrayIds: string[];
  evidenceDomains: {
    blackout: string[];
    abduction: string[];
    mastermind: string[];
  };
  natureOptions: ReportOption[];
  blackoutOptions: ReportOption[];
  endings: Record<EndingId, EndingScript>;
}

export interface CasePackage {
  meta: CaseMeta;
  evidences: EvidenceItem[];
  persons: PersonProfile[];
  timeline: TimelineEvent[];
  solution: CaseSolution;
}

export interface UpcomingCaseSlot {
  id: string;
  code: string;
  titleKo: string;
  titleEn: string;
  status: 'ENCRYPTED';
  expectedTheme: string;
  note: string;
}
