import { describe, expect, it } from 'vitest';
import { labAnswer, searchLabDocuments } from '../src/rag-lab';

describe('RAG lab simulation', () => {
  it('shows why filtering must happen before the top-k limit', () => {
    const unfiltered = searchLabDocuments('matching', 'all', 1);
    const filtered = searchLabDocuments('matching', 'acme', 1);
    expect(unfiltered.map(({ document }) => document.id)).toEqual(['contoso-refunds']);
    expect(filtered.map(({ document }) => document.id)).toEqual(['acme-refunds']);
    expect(labAnswer(unfiltered).grounded).toBe(false);
    expect(labAnswer(filtered).text).toContain('30 days');
  });

  it('illustrates how a mismatched model can rank an irrelevant chunk first', () => {
    const results = searchLabDocuments('different', 'acme', 2);
    expect(results.map(({ document }) => document.id)).toEqual(['acme-shipping', 'acme-refunds']);
    expect(labAnswer(results.slice(0, 1)).grounded).toBe(false);
    expect(labAnswer(results).grounded).toBe(true);
  });

  it('does not answer from empty or cross-tenant context', () => {
    expect(labAnswer([]).grounded).toBe(false);
    const mixed = searchLabDocuments('matching', 'all', 2);
    expect(labAnswer(mixed).warning).toContain('authorization');
    expect(labAnswer(mixed).grounded).toBe(false);
  });
});
