import { describe, expect, it } from 'vitest';
import { createEmptyData } from '../types';
import { createCard } from './leitner';
import { exportJson, mergeImport, parseImport } from './transfer';

describe('import and export', () => {
  const data = {
    ...createEmptyData(),
    decks: [{ id: 'd', name: 'deck' }],
    cards: [createCard('c', 'd', 'q', 'a', 0)],
  };

  it('round-trips valid data', () => {
    const parsed = parseImport(exportJson(data));
    expect(parsed.ok && parsed.cards).toEqual(data.cards);
  });

  it.each([
    'not json',
    '{}',
    '{"version":1,"decks":[],"cards":[{"id":"c"}]}',
    '{"version":2,"decks":[],"cards":[]}',
    '{"version":1,"decks":[{"id":"d","name":"x"}],"cards":[{"id":"c","deckId":"zzz","question":"q","answer":"a","box":1,"nextReview":0}]}',
    '{"version":1,"decks":[{"id":"d","name":"x"}],"cards":[{"id":"c","deckId":"d","question":"q","answer":"a","box":9,"nextReview":0}]}',
  ])('rejects %s', (text) => {
    expect(parseImport(text).ok).toBe(false);
  });

  it('rejects a merge that would duplicate a deck name', () => {
    const merged = mergeImport(data, { decks: [{ id: 'other', name: 'Deck' }], cards: [] });
    expect(merged.ok).toBe(false);
  });
});
