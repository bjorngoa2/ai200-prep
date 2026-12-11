import type { Card, Cards, Domain, DomainId, ExamRecord, Question, Skill } from './types';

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

/**
 * Picks an exam-weighted mock exam. Within each domain it spreads questions across skills and
 * prefers questions that were never in a mock exam, then those mocked longest ago, so consecutive
 * mock exams are different exams. If a domain runs short, the gap is filled from the others.
 */
export function pickMockExam(
  questions: readonly Question[],
  domains: readonly Domain[],
  size: number,
  rng: Rng = Math.random,
  lastMocked: Readonly<Record<string, number>> = {},
): Question[] {
  const total = Math.min(size, questions.length);
  const quota = domainQuota(domains, total);
  const picked: Question[] = [];
  for (const d of domains) {
    picked.push(...pickSpread(questions.filter((q) => q.domain === d.id), quota[d.id], rng, lastMocked));
  }
  const pickedIds = new Set(picked.map((q) => q.id));
  picked.push(...pickSpread(questions.filter((q) => !pickedIds.has(q.id)), total - picked.length, rng, lastMocked));
  return shuffle(picked, rng);
}

/** Takes `count` questions, freshest first, rotating across skills so no skill dominates. */
function pickSpread(
  pool: readonly Question[],
  count: number,
  rng: Rng,
  lastMocked: Readonly<Record<string, number>>,
): Question[] {
  const age = (q: Question) => lastMocked[q.id] ?? -Infinity;
  const bySkill = new Map<string, Question[]>();
  for (const q of shuffle(pool, rng)) {
    if (!bySkill.has(q.skill)) bySkill.set(q.skill, []);
    bySkill.get(q.skill)!.push(q);
  }
  // Stable sort keeps the shuffled order among equally fresh questions.
  const buckets = shuffle([...bySkill.values()], rng).map((b) => ({ items: b.sort((x, y) => age(x) - age(y)), taken: 0 }));
  const result: Question[] = [];
  while (result.length < count) {
    let best: (typeof buckets)[number] | undefined;
    for (const b of buckets) {
      if (b.taken >= b.items.length) continue;
      if (!best) { best = b; continue; }
      const a = age(b.items[b.taken]);
      const bestAge = age(best.items[best.taken]);
      if (a < bestAge || (a === bestAge && b.taken < best.taken)) best = b;
    }
    if (!best) break;
    result.push(best.items[best.taken++]);
  }
  return result;
}

/** Epoch ms each question last appeared in a mock exam. */
export function lastMockedAt(exams: readonly ExamRecord[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const e of exams) for (const id of e.questionIds ?? []) result[id] = Math.max(result[id] ?? 0, e.at);
  return result;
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
  /** Total answer attempts, including repeated questions. */
  attempts: number;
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
      attempts: answered,
      accuracy: answered === 0 ? null : right / answered,
    };
  });
}

// ── Exam readiness ──────────────────────────────────────────────────────────
// "Ready" is deliberately stricter than the real exam: four mock exams in a row, each with
// mostly new questions, at 80% overall and 70% in every domain, plus solid knowledge of every skill.

/** Mock score needed to count as a pass towards readiness (the real exam needs 700). */
export const READY_SCORE = 800;
/** Every domain in a qualifying mock must be at least this share correct. */
export const READY_DOMAIN_SHARE = 0.7;
/** Consecutive qualifying mocks needed. */
export const READY_STREAK = 4;
/** Share of a mock's questions that must not have appeared in the previous mocks of the streak. */
export const READY_FRESH_SHARE = 0.8;
/** A question is "solid" once answered correctly at least twice in a row (Leitner box 2+). */
export const SOLID_BOX = 2;
/** Share of a skill's questions that must be solid. */
export const SOLID_SKILL_SHARE = 0.8;

export interface SkillStat {
  skill: Skill;
  total: number;
  seen: number;
  solid: number;
  isSolid: boolean;
}

export function skillStats(questions: readonly Question[], skills: readonly Skill[], cards: Cards): SkillStat[] {
  return skills.map((skill) => {
    const inSkill = questions.filter((q) => q.skill === skill.id);
    const solid = inSkill.filter((q) => (cards[q.id]?.box ?? 0) >= SOLID_BOX).length;
    return {
      skill,
      total: inSkill.length,
      seen: inSkill.filter((q) => cards[q.id]).length,
      solid,
      isSolid: inSkill.length > 0 && solid / inSkill.length >= SOLID_SKILL_SHARE,
    };
  });
}

/** Whether a mock passes the readiness bar, judged against the mocks taken just before it. */
export function examQualifies(record: ExamRecord, previous: readonly ExamRecord[]): boolean {
  if (record.score < READY_SCORE || !record.domains || !record.questionIds) return false;
  if (Object.values(record.domains).some((d) => d.total > 0 && d.correct / d.total < READY_DOMAIN_SHARE)) return false;
  const recent = new Set(previous.slice(-(READY_STREAK - 1)).flatMap((e) => e.questionIds ?? []));
  const fresh = record.questionIds.filter((id) => !recent.has(id)).length;
  return fresh / record.questionIds.length >= READY_FRESH_SHARE;
}

/** Number of qualifying mock exams in a row, counting back from the latest. */
export function passStreak(exams: readonly ExamRecord[]): number {
  let streak = 0;
  for (let i = exams.length - 1; i >= 0 && examQualifies(exams[i], exams.slice(0, i)); i--) streak++;
  return streak;
}

export interface Readiness {
  skillsSolid: number;
  skillsTotal: number;
  passStreak: number;
  ready: boolean;
}

export function examReadiness(skillStatsList: readonly SkillStat[], exams: readonly ExamRecord[]): Readiness {
  const skillsSolid = skillStatsList.filter((s) => s.isSolid).length;
  const streak = passStreak(exams);
  return {
    skillsSolid,
    skillsTotal: skillStatsList.length,
    passStreak: streak,
    ready: skillsSolid === skillStatsList.length && streak >= READY_STREAK,
  };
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
