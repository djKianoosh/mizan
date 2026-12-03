export type ScaleType =
  | 'intimate'
  | 'interpersonal'
  | 'organizational'
  | 'speculative';

export type AmbiguityTier = 1 | 2 | 3 | 4 | 5;

export type ActiveTab = 'floor' | 'range' | 'ledger' | 'method';

export type ReplyClassification =
  | 'grounded'
  | 'developing'
  | 'cynical_or_flat'
  | 'stuck_or_asking_answer';

export interface TriadScores {
  groundedness: number; // 1 to 5
  depth: number; // 1 to 5
  alignment: number; // 1 to 5
}

export interface CriterionNotes {
  groundedness: string;
  depth: string;
  alignment: string;
}

export interface Scenario {
  id: string;
  studyNumber: number;
  title: string;
  scale: ScaleType;
  ambiguityTier: AmbiguityTier;
  setting: string;
  narrative: string;
  invitation: string;
}

export interface DialogueEntry {
  id: string;
  role: 'user' | 'mentor';
  kind: 'observation' | 'hint_request' | 'reflection' | 'direction';
  text: string;
  inquiry?: string;
  traditionLens?: string;
  scores?: TriadScores;
  criterionNotes?: CriterionNotes;
  classification?: ReplyClassification;
  readyToAdvance?: boolean;
  timestamp: string;
}

export interface StudyRecord {
  id: string;
  scenario: Scenario;
  dialogue: DialogueEntry[];
  finalScores: TriadScores;
  traditionLens: string;
  refined: boolean;
  turnsTaken: number;
  completedAt: string;
}

export interface EvaluationPayload {
  classification: ReplyClassification;
  reflection: string;
  inquiry: string;
  traditionLens: string;
  scores: TriadScores;
  criterionNotes: CriterionNotes;
  readyToAdvance: boolean;
}

export interface MasteryDegree {
  id: string;
  rank: number;
  title: string;
  epithet: string;
  description: string;
  minStudies: number;
  minRefined: number;
  minAverageScore: number;
  minScalesCovered: number;
}

export interface DegreeProgress {
  current: MasteryDegree;
  next: MasteryDegree | null;
  progressRatio: number; // 0 to 1 toward next degree
  requirementsSummary: string;
}

export interface RangeCell {
  scale: ScaleType;
  tier: AmbiguityTier;
  count: number;
  refinedCount: number;
  studyIds: string[];
}
