export enum VerdictType {
  TRUE = 'TRUE',
  FALSE = 'FALSE',
  MISLEADING = 'MISLEADING',
  UNPROVEN = 'UNPROVEN',
  OPINION = 'OPINION',
  UNKNOWN = 'UNKNOWN'
}

export enum EvidenceStrength {
  STRONG_SUPPORT = 'STRONG_SUPPORT',
  PARTIAL_SUPPORT = 'PARTIAL_SUPPORT',
  INSUFFICIENT = 'INSUFFICIENT',
  REFUTED = 'REFUTED',
  UNKNOWN = 'UNKNOWN'
}

export interface Source {
  title: string;
  uri: string;
}

export interface CheckResult {
  verdict: VerdictType;
  evidenceStrength: EvidenceStrength;
  evidenceReasoning: string;
  summary: string; // The raw markdown content
  sources: Source[];
}

export interface HistoryItem {
  id: string;
  claim: string;
  verdict: VerdictType;
  timestamp: number;
}
