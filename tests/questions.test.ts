import { describe, expect, it } from 'vitest';
import { DOMAINS, QUESTIONS, SKILLS } from '../src/questions';
import { MIN_QUESTIONS_PER_SKILL } from '../src/skills';
import type { QuestionDraft } from '../src/types';
import { CHEAT_SHEET } from '../src/cheatsheet';

describe('question bank', () => {
  it('has unique ids', () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('has unique skill ids that each belong to a domain', () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length);
    for (const s of SKILLS) expect(DOMAINS.map((d) => d.id)).toContain(s.domain);
  });

  it('has reference notes for every skill and no unknown skills', () => {
    expect(Object.keys(CHEAT_SHEET).sort()).toEqual(SKILLS.map((skill) => skill.id).sort());
    for (const notes of Object.values(CHEAT_SHEET)) {
      expect(notes.length).toBeGreaterThan(0);
      for (const note of notes) {
        expect(note.trim()).not.toBe('');
        expect((note.match(/`/g) ?? []).length % 2).toBe(0);
      }
    }
  });

  it.each(SKILLS.map((s) => [s.id, s] as const))('skill %s has enough questions', (_, skill) => {
    const count = QUESTIONS.filter((q) => q.skill === skill.id).length;
    expect(count).toBeGreaterThanOrEqual(MIN_QUESTIONS_PER_SKILL[skill.domain]);
  });

  it.each(QUESTIONS.map((q) => [q.id, q] as const))('%s is well-formed', (_, q) => {
    expect(SKILLS.map((s) => s.id)).toContain(q.skill);
    expect(q.options.length).toBeGreaterThanOrEqual(3);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.answers.length).toBeGreaterThanOrEqual(1);
    expect(q.answers.length).toBeLessThan(q.options.length);
    expect(new Set(q.answers).size).toBe(q.answers.length);
    for (const a of q.answers) expect(q.options[a]).toBeDefined();
    if (q.answers.length > 1) expect(q.q).toMatch(/\(Choose (two|three)\.\)$/);
    else expect(q.q).not.toMatch(/\(Choose/);
    expect(q.explanation.trim()).not.toBe('');
    expect(q.link).toMatch(/^https:\/\/learn\.microsoft\.com\/en-us\//);
    // Unbalanced backticks would render stray characters instead of <code>.
    for (const text of [q.q, q.explanation, ...q.options]) {
      expect((text.match(/`/g) ?? []).length % 2).toBe(0);
    }
    if (q.code !== undefined) {
      expect(q.code.trim()).not.toBe('');
      expect(q.code).not.toMatch(/\t/);
    }
  });

  it('varies the position of the correct answer', () => {
    const singles = QUESTIONS.filter((q) => q.answers.length === 1);
    const firstShare = singles.filter((q) => q.answers[0] === 0).length / singles.length;
    // Options are shuffled at runtime, but a skewed source hints at lazy authoring.
    expect(firstShare).toBeLessThan(0.5);
  });

  // On the real exam the distractors are as long and specific as the answer. If the correct option
  // is usually the longest, learners learn "pick the longest" instead of the material.
  it.each(['containers', 'cosmos', 'postgres', 'redis', 'messaging', 'functions', 'security', 'monitoring'])(
    'does not give the answer away by length in %s',
    async (file) => {
      const module: Record<string, QuestionDraft[]> = await import(`../src/questions/${file}.ts`);
      const singles = Object.values(module).flat().filter((q) => q.answers.length === 1);
      const tells = singles.filter((q) => isClearlyLongest(q.options, q.answers[0])).map((q) => q.id);
      expect(tells.length / singles.length, `answer is clearly the longest option in: ${tells.join(', ')}`)
        .toBeLessThanOrEqual(MAX_LENGTH_TELL_SHARE);
    },
  );
});

const MAX_LENGTH_TELL_SHARE = 0.2;

/** True when the option is more than 15% longer than every other option. */
function isClearlyLongest(options: readonly string[], index: number): boolean {
  const others = options.filter((_, i) => i !== index).map((o) => o.length);
  return options[index].length > Math.max(...others) * 1.15;
}
