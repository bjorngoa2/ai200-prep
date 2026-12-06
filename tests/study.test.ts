import { describe, expect, it } from 'vitest';
import {
  MAX_BOX,
  currentStreak,
  domainQuota,
  domainStats,
  isCorrect,
  pickMockExam,
  pickQuickSession,
  review,
  scaledScore,
  updateStreak,
} from '../src/study';
import type { Cards, Domain, Question } from '../src/types';

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 6, 8, 0).getTime();

function question(id: string, domain: Question['domain'] = 'data', answers = [0]): Question {
  return { id, domain, topic: 't', q: 'q', options: ['a', 'b', 'c', 'd'], answers, explanation: 'e', link: 'https://x' };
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
    expect(data).toMatchObject({ total: 2, seen: 2, mastered: 1, accuracy: 0.6 });
    expect(secure).toMatchObject({ total: 1, seen: 0, mastered: 0, accuracy: null });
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
