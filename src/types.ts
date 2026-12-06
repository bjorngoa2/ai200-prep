export type DomainId = 'containers' | 'data' | 'connect' | 'secure';

export interface Domain {
  id: DomainId;
  name: string;
  /** Midpoint of the study guide's percentage range; used to weight mock exams. */
  weight: number;
}

export interface Question {
  id: string;
  domain: DomainId;
  topic: string;
  q: string;
  options: string[];
  /** Zero-based indexes into `options`. More than one makes it a "choose N" question. */
  answers: number[];
  explanation: string;
  link: string;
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
