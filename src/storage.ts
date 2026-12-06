import type { Cards } from './types';
import type { Streak } from './study';

export type SessionMode = 'practice' | 'exam';

export interface Session {
  mode: SessionMode;
  title: string;
  questionIds: string[];
  /** Per question, the display order of the original option indexes. */
  optionOrder: Record<string, number[]>;
  index: number;
  /** Selected original option indexes per question. */
  selections: Record<string, number[]>;
  /** Practice mode: questions whose answer has been checked. */
  checked: Record<string, boolean>;
  flagged: string[];
  startedAt: number;
  /** Exam mode: epoch ms when time runs out. */
  endsAt?: number;
  finished: boolean;
}

export interface ExamRecord {
  at: number;
  score: number;
  correct: number;
  total: number;
}

export interface AppState {
  version: 1;
  cards: Cards;
  streak: Streak;
  session: Session | null;
  exams: ExamRecord[];
}

const KEY = 'ai200-prep:v1';

export function emptyState(): AppState {
  return { version: 1, cards: {}, streak: { lastDay: null, count: 0 }, session: null, exams: [] };
}

export function loadState(storage: Storage = localStorage): AppState {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (parsed.version !== 1) return emptyState();
    return { ...emptyState(), ...parsed } as AppState;
  } catch {
    return emptyState();
  }
}

export function saveState(state: AppState, storage: Storage = localStorage): void {
  storage.setItem(KEY, JSON.stringify(state));
}
