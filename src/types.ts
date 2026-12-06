export type DomainId = 'containers' | 'data' | 'connect' | 'secure';

export interface Domain {
  id: DomainId;
  name: string;
  /** Midpoint of the study guide's percentage range; used to weight mock exams. */
  weight: number;
}

/** One "skills measured" bullet from the study guide. */
export interface Skill {
  id: string;
  domain: DomainId;
  /** Short label for the UI. */
  name: string;
  /** The study guide's wording. */
  text: string;
}

/** A question as authored in `src/questions/*.ts`; the domain is derived from the skill. */
export interface QuestionDraft {
  id: string;
  skill: string;
  topic: string;
  q: string;
  /** Optional multi-line code shown below the question (Python, KQL, YAML, Bicep, CLI...). */
  code?: string;
  options: string[];
  /** Zero-based indexes into `options`. More than one makes it a "choose N" question. */
  answers: number[];
  explanation: string;
  link: string;
}

export interface Question extends QuestionDraft {
  domain: DomainId;
}

/** Leitner-style spaced repetition state for one question. */
export interface Card {
  box: number;
  /** Epoch milliseconds when the card is due again. */
  due: number;
  correct: number;
  wrong: number;
}

export type Cards = Record<string, Card>;

export interface ExamRecord {
  at: number;
  score: number;
  correct: number;
  total: number;
  /** Absent on records saved before per-question tracking existed. */
  questionIds?: string[];
  domains?: Partial<Record<DomainId, { correct: number; total: number }>>;
}
