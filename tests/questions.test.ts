import { describe, expect, it } from 'vitest';
import { DOMAINS, QUESTIONS } from '../src/questions';

describe('question bank', () => {
  it('has unique ids', () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(QUESTIONS.map((q) => [q.id, q] as const))('%s is well-formed', (_, q) => {
    expect(DOMAINS.map((d) => d.id)).toContain(q.domain);
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.answers.length).toBeGreaterThanOrEqual(1);
    expect(new Set(q.answers).size).toBe(q.answers.length);
    for (const a of q.answers) expect(q.options[a]).toBeDefined();
    if (q.answers.length > 1) expect(q.q).toMatch(/\(Choose (two|three)\.\)/);
    expect(q.explanation.trim()).not.toBe('');
    expect(q.link).toMatch(/^https:\/\//);
    // Unbalanced backticks would render stray characters instead of <code>.
    for (const text of [q.q, q.explanation, ...q.options]) {
      expect((text.match(/`/g) ?? []).length % 2).toBe(0);
    }
  });

  it('has enough questions per domain to fill a weighted mock exam', () => {
    for (const d of DOMAINS) {
      expect(QUESTIONS.filter((q) => q.domain === d.id).length).toBeGreaterThanOrEqual(15);
    }
  });
});
