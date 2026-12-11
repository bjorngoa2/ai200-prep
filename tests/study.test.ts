import { describe, expect, it } from 'vitest';
import {
  MAX_BOX,
  currentStreak,
  domainQuota,
  domainStats,
  examQualifies,
  examReadiness,
  isCorrect,
  lastMockedAt,
  passStreak,
  pickMockExam,
  pickQuickSession,
  review,
  scaledScore,
  skillStats,
  updateStreak,
} from '../src/study';
import type { Cards, Domain, ExamRecord, Question, Skill } from '../src/types';

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 6, 8, 0).getTime();

function question(id: string, domain: Question['domain'] = 'data', answers = [0], skill = 's1'): Question {
  return { id, domain, skill, topic: 't', q: 'q', options: ['a', 'b', 'c', 'd'], answers, explanation: 'e', link: 'https://x' };
}

/** Deterministic RNG so selection tests are reproducible. */
function seeded(seed = 1): () => number {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const DOMAINS: Domain[] = [
  { id: 'containers', name: 'c', weight: 22.5 },
  { id: 'data', name: 'd', weight: 27.5 },
  { id: 'connect', name: 'n', weight: 22.5 },
  { id: 'secure', name: 's', weight: 22.5 },
];

describe('isCorrect', () => {
  it('requires the exact set of answers regardless of order', () => {
    const q = question('m', 'data', [0, 2]);
    expect(isCorrect(q, [2, 0])).toBe(true);
    expect(isCorrect(q, [0])).toBe(false);
    expect(isCorrect(q, [0, 1])).toBe(false);
  });
});

describe('review', () => {
  it('promotes on correct answers with growing intervals and caps at the top box', () => {
    let card = review(undefined, true, NOW);
    expect(card).toMatchObject({ box: 1, due: NOW + DAY, correct: 1, wrong: 0 });
    card = review(card, true, NOW);
    expect(card).toMatchObject({ box: 2, due: NOW + 3 * DAY });
    for (let i = 0; i < 10; i++) card = review(card, true, NOW);
    expect(card.box).toBe(MAX_BOX);
  });

  it('sends a wrong answer back to box 1, due immediately', () => {
    const card = review({ box: 4, due: NOW + 10 * DAY, correct: 4, wrong: 0 }, false, NOW);
    expect(card).toMatchObject({ box: 1, due: NOW, correct: 4, wrong: 1 });
  });
});

describe('pickQuickSession', () => {
  it('orders due reviews first, then unseen, then the least-known remaining cards', () => {
    const questions = ['strong', 'unseen', 'weak', 'due-new', 'due-old'].map((id) => question(id));
    const cards: Cards = {
      'due-old': { box: 1, due: NOW - 2 * DAY, correct: 0, wrong: 1 },
      'due-new': { box: 2, due: NOW - DAY, correct: 1, wrong: 0 },
      weak: { box: 1, due: NOW + DAY, correct: 1, wrong: 0 },
      strong: { box: 5, due: NOW + 30 * DAY, correct: 5, wrong: 0 },
    };
    expect(pickQuickSession(questions, cards, NOW, 5, seeded()).map((q) => q.id))
      .toEqual(['due-old', 'due-new', 'unseen', 'weak', 'strong']);
    expect(pickQuickSession(questions, cards, NOW, 2, seeded())).toHaveLength(2);
  });
});

describe('domainQuota / pickMockExam', () => {
  it('splits the exam by weight and always sums to the requested size', () => {
    const quota = domainQuota(DOMAINS, 45);
    expect(Object.values(quota).reduce((a, b) => a + b, 0)).toBe(45);
    expect(quota.data).toBe(13);
  });

  it('returns distinct questions and backfills when a domain runs short', () => {
    const questions = [
      ...Array.from({ length: 20 }, (_, i) => question(`d${i}`, 'data')),
      question('c0', 'containers'),
    ];
    const exam = pickMockExam(questions, DOMAINS, 10, seeded());
    expect(exam).toHaveLength(10);
    expect(new Set(exam.map((q) => q.id)).size).toBe(10);
    expect(exam.map((q) => q.id)).toContain('c0');
  });

  it('never asks for more questions than exist', () => {
    expect(pickMockExam([question('a'), question('b')], DOMAINS, 45, seeded())).toHaveLength(2);
  });

  it('spreads a domain across its skills instead of clustering on one', () => {
    const questions = ['s1', 's2', 's3'].flatMap((skill) =>
      Array.from({ length: 10 }, (_, i) => question(`${skill}-${i}`, 'data', [0], skill)));
    const exam = pickMockExam(questions, [DOMAINS[1]], 9, seeded());
    const perSkill = ['s1', 's2', 's3'].map((s) => exam.filter((q) => q.skill === s).length);
    expect(perSkill).toEqual([3, 3, 3]);
  });

  it('prefers never-mocked questions, then the ones mocked longest ago', () => {
    const questions = Array.from({ length: 12 }, (_, i) => question(`q${i}`, 'data'));
    const lastMocked = { q0: NOW - DAY, q1: NOW - DAY, q2: NOW - DAY, q3: NOW - DAY, q4: NOW - 5 * DAY, q5: NOW - 5 * DAY,
      q6: NOW - 5 * DAY, q7: NOW - 5 * DAY, q8: NOW - 5 * DAY, q9: NOW - 5 * DAY };
    const exam = pickMockExam(questions, [DOMAINS[1]], 4, seeded(), lastMocked).map((q) => q.id);
    expect(exam).toEqual(expect.arrayContaining(['q10', 'q11']));
    expect(exam.filter((id) => ['q0', 'q1', 'q2', 'q3'].includes(id))).toEqual([]);
  });

  it('gives back-to-back mocks no overlap while every area has enough questions', () => {
    const questions = DOMAINS.flatMap((d) => Array.from({ length: 26 }, (_, i) => question(`${d.id}${i}`, d.id, [0], `s${i % 5}`)));
    const exams: ExamRecord[] = [];
    const rng = seeded(7);
    for (let i = 0; i < 2; i++) {
      const ids = pickMockExam(questions, DOMAINS, 45, rng, lastMockedAt(exams)).map((q) => q.id);
      exams.push({ at: NOW + i, score: 900, correct: 40, total: 45, questionIds: ids });
    }
    expect(new Set(exams.flatMap((e) => e.questionIds!)).size).toBe(90);
  });
});

describe('lastMockedAt', () => {
  it('keeps the latest time each question was mocked and ignores legacy records', () => {
    const exams: ExamRecord[] = [
      { at: 1, score: 0, correct: 0, total: 2, questionIds: ['a', 'b'] },
      { at: 2, score: 0, correct: 0, total: 1 },
      { at: 3, score: 0, correct: 0, total: 1, questionIds: ['b'] },
    ];
    expect(lastMockedAt(exams)).toEqual({ a: 1, b: 3 });
  });
});

describe('exam readiness', () => {
  const ids = (prefix: string, n = 10) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);
  const exam = (questionIds: string[], score = 850, domains: ExamRecord['domains'] = { data: { correct: 8, total: 10 } }): ExamRecord =>
    ({ at: NOW, score, correct: 0, total: questionIds.length, questionIds, domains });

  it('qualifies a mock only with 800+, every area at 70%+ and mostly new questions', () => {
    expect(examQualifies(exam(ids('a')), [])).toBe(true);
    expect(examQualifies(exam(ids('a'), 799), [])).toBe(false);
    expect(examQualifies(exam(ids('a'), 900, { data: { correct: 9, total: 10 }, secure: { correct: 2, total: 3 } }), [])).toBe(false);
    expect(examQualifies({ at: NOW, score: 900, correct: 9, total: 10 }, [])).toBe(false);
    // 3 of 10 repeated from the previous mock → only 70% fresh.
    expect(examQualifies(exam([...ids('a', 3), ...ids('b', 7)]), [exam(ids('a'))])).toBe(false);
    expect(examQualifies(exam([...ids('a', 2), ...ids('b', 8)]), [exam(ids('a'))])).toBe(true);
    // Repeats from 4+ mocks ago no longer count against freshness.
    expect(examQualifies(exam(ids('a')), [exam(ids('a')), exam(ids('b')), exam(ids('c')), exam(ids('d'))])).toBe(true);
  });

  it('counts qualifying mocks in a row from the latest, reset by a failed one', () => {
    expect(passStreak([exam(ids('a')), exam(ids('b'), 600), exam(ids('c')), exam(ids('d'))])).toBe(2);
    expect(passStreak([exam(ids('a')), exam(ids('b')), exam(ids('c')), exam(ids('d'))])).toBe(4);
    expect(passStreak([exam(ids('a')), exam(ids('a'))])).toBe(0);
    expect(passStreak([])).toBe(0);
  });

  it('marks a skill solid at 80% of its questions in box 2+', () => {
    const skills: Skill[] = [{ id: 's1', domain: 'data', name: 'one', text: '' }, { id: 's2', domain: 'data', name: 'two', text: '' }];
    const questions = ids('q', 5).map((id) => question(id, 'data', [0], 's1'));
    const box = (b: number) => ({ box: b, due: NOW, correct: b, wrong: 0 });
    const cards: Cards = { q0: box(2), q1: box(3), q2: box(2), q3: box(5), q4: box(1) };
    const [one, two] = skillStats(questions, skills, cards);
    expect(one).toMatchObject({ total: 5, seen: 5, solid: 4, isSolid: true });
    expect(two).toMatchObject({ total: 0, isSolid: false });
    expect(skillStats(questions, skills, { ...cards, q3: box(1) })[0].isSolid).toBe(false);
  });

  it('is ready only with every skill solid and four qualifying mocks in a row', () => {
    const solid = { skill: { id: 's', domain: 'data', name: '', text: '' }, total: 1, seen: 1, solid: 1, isSolid: true } as const;
    const four = [exam(ids('a')), exam(ids('b')), exam(ids('c')), exam(ids('d'))];
    expect(examReadiness([solid, solid], four)).toEqual({ skillsSolid: 2, skillsTotal: 2, passStreak: 4, ready: true });
    expect(examReadiness([solid, { ...solid, isSolid: false }], four).ready).toBe(false);
    expect(examReadiness([solid], four.slice(1)).ready).toBe(false);
  });
});

describe('scaledScore', () => {
  it('maps to the 0–1000 scale', () => {
    expect(scaledScore(35, 50)).toBe(700);
    expect(scaledScore(0, 0)).toBe(0);
  });
});

describe('domainStats', () => {
  it('counts mastery and accuracy per domain', () => {
    const questions = [question('a', 'data'), question('b', 'data'), question('c', 'secure')];
    const cards: Cards = {
      a: { box: 3, due: NOW, correct: 3, wrong: 1 },
      b: { box: 1, due: NOW, correct: 0, wrong: 1 },
    };
    const [data, secure] = domainStats(questions, [DOMAINS[1], DOMAINS[3]], cards);
    expect(data).toMatchObject({ total: 2, seen: 2, mastered: 1, accuracy: 0.6, attempts: 5 });
    expect(secure).toMatchObject({ total: 1, seen: 0, mastered: 0, accuracy: null, attempts: 0 });
  });
});

describe('streak', () => {
  it('extends on consecutive days, resets after a gap, and expires after a missed day', () => {
    let streak = updateStreak({ lastDay: null, count: 0 }, NOW);
    expect(streak.count).toBe(1);
    expect(updateStreak(streak, NOW + 60_000)).toBe(streak);
    streak = updateStreak(streak, NOW + DAY);
    expect(streak.count).toBe(2);
    expect(currentStreak(streak, NOW + 2 * DAY)).toBe(2);
    expect(currentStreak(streak, NOW + 3 * DAY)).toBe(0);
    expect(updateStreak(streak, NOW + 3 * DAY).count).toBe(1);
  });
});
