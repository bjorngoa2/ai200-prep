import type { Card, Cards, Domain, DomainId, Question } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days until a card is due again, indexed by Leitner box. Box 0 means "never answered correctly". */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 16, 35];
export const MAX_BOX = BOX_INTERVAL_DAYS.length - 1;
/** A card in this box or higher counts as mastered. */
export const MASTERED_BOX = 3;
export const PASS_SCORE = 700;

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function isCorrect(question: Question, selected: readonly number[]): boolean {
  if (selected.length !== question.answers.length) return false;
  return question.answers.every((a) => selected.includes(a));
}

/**
 * Leitner update: a correct answer promotes the card one box and pushes its due date out.
 * A wrong answer sends it back to box 1, due immediately, so it returns in the next review.
 */
export function review(card: Card | undefined, correct: boolean, now: number): Card {
  const current = card ?? { box: 0, due: now, correct: 0, wrong: 0 };
  if (correct) {
    const box = Math.min(current.box + 1, MAX_BOX);
    return { ...current, box, due: now + BOX_INTERVAL_DAYS[box] * DAY_MS, correct: current.correct + 1 };
  }
  return { ...current, box: 1, due: now, wrong: current.wrong + 1 };
}

export function isDue(card: Card, now: number): boolean {
  return card.due <= now;
}

export function dueQuestions(questions: readonly Question[], cards: Cards, now: number): Question[] {
  return questions
    .filter((q) => cards[q.id] && isDue(cards[q.id], now))
    .sort((a, b) => cards[a.id].due - cards[b.id].due);
}

/**
 * A short session for the commute: due reviews first, then unseen questions,
 * then the least-known questions, so every session moves progress forward.
 */
export function pickQuickSession(
  questions: readonly Question[],
  cards: Cards,
  now: number,
  size: number,
  rng: Rng = Math.random,
): Question[] {
  const due = dueQuestions(questions, cards, now);
  const unseen = shuffle(questions.filter((q) => !cards[q.id]), rng);
  const rest = shuffle(
    questions.filter((q) => cards[q.id] && !isDue(cards[q.id], now)),
    rng,
  ).sort((a, b) => cards[a.id].box - cards[b.id].box);
  return [...due, ...unseen, ...rest].slice(0, size);
}

/** Splits `size` questions across domains in proportion to their exam weight (largest remainder). */
export function domainQuota(domains: readonly Domain[], size: number): Record<DomainId, number> {
  const totalWeight = domains.reduce((sum, d) => sum + d.weight, 0);
  const exact = domains.map((d) => ({ id: d.id, value: (d.weight / totalWeight) * size }));
  const quota = Object.fromEntries(exact.map((e) => [e.id, Math.floor(e.value)])) as Record<DomainId, number>;
  let remaining = size - exact.reduce((sum, e) => sum + Math.floor(e.value), 0);
  for (const e of [...exact].sort((a, b) => (b.value % 1) - (a.value % 1))) {
    if (remaining === 0) break;
    quota[e.id]++;
    remaining--;
  }
  return quota;
}

/** Picks an exam-weighted set; if a domain has too few questions the gap is filled from the others. */
export function pickMockExam(
  questions: readonly Question[],
  domains: readonly Domain[],
  size: number,
  rng: Rng = Math.random,
): Question[] {
  const quota = domainQuota(domains, Math.min(size, questions.length));
  const picked: Question[] = [];
  for (const d of domains) {
    picked.push(...shuffle(questions.filter((q) => q.domain === d.id), rng).slice(0, quota[d.id]));
  }
  const pickedIds = new Set(picked.map((q) => q.id));
  const fill = shuffle(questions.filter((q) => !pickedIds.has(q.id)), rng);
  picked.push(...fill.slice(0, Math.min(size, questions.length) - picked.length));
  return shuffle(picked, rng);
}

/**
 * Approximates the 1–1000 exam scale linearly. Microsoft's real scaled score is not linear,
 * so this is a readiness indicator only.
 */
export function scaledScore(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 1000);
}

export interface DomainStat {
  domain: Domain;
  total: number;
  seen: number;
  mastered: number;
  /** Share of answers that were correct, or null when nothing has been answered yet. */
  accuracy: number | null;
}

export function domainStats(questions: readonly Question[], domains: readonly Domain[], cards: Cards): DomainStat[] {
  return domains.map((domain) => {
    const inDomain = questions.filter((q) => q.domain === domain.id);
    const domainCards = inDomain.map((q) => cards[q.id]).filter((c): c is Card => c !== undefined);
    const right = domainCards.reduce((sum, c) => sum + c.correct, 0);
    const answered = right + domainCards.reduce((sum, c) => sum + c.wrong, 0);
    return {
      domain,
      total: inDomain.length,
      seen: domainCards.length,
      mastered: domainCards.filter((c) => c.box >= MASTERED_BOX).length,
      accuracy: answered === 0 ? null : right / answered,
    };
  });
}

/** Exam-weighted mastery across domains, 0–1. */
export function readiness(stats: readonly DomainStat[]): number {
  const totalWeight = stats.reduce((sum, s) => sum + s.domain.weight, 0);
  return stats.reduce((sum, s) => sum + (s.total === 0 ? 0 : (s.mastered / s.total) * s.domain.weight), 0) / totalWeight;
}

export function dayKey(time: number): string {
  const d = new Date(time);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface Streak {
  lastDay: string | null;
  count: number;
}

/** Counts consecutive local calendar days with at least one answered question. */
export function updateStreak(streak: Streak, now: number): Streak {
  const today = dayKey(now);
  if (streak.lastDay === today) return streak;
  const yesterday = dayKey(new Date(now).setDate(new Date(now).getDate() - 1));
  return { lastDay: today, count: streak.lastDay === yesterday ? streak.count + 1 : 1 };
}

export function currentStreak(streak: Streak, now: number): number {
  const yesterday = dayKey(new Date(now).setDate(new Date(now).getDate() - 1));
  return streak.lastDay === dayKey(now) || streak.lastDay === yesterday ? streak.count : 0;
}
