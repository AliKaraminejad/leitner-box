import { describe, expect, it } from 'vitest';
import { parseAppData } from './storage';

describe('parseAppData', () => {
  it('returns empty data for junk', () => {
    for (const junk of [null, 5, 'x', [], {}]) {
      const data = parseAppData(junk, 0);
      expect(data.decks).toEqual([]);
      expect(data.cards).toEqual([]);
      expect(data.session).toBeNull();
    }
  });

  it('repairs a card without a box and drops one without a question', () => {
    const data = parseAppData(
      {
        decks: [{ id: 'd', name: 'deck' }],
        cards: [
          { id: 'a', deckId: 'd', question: 'q', answer: 'a' },
          { id: 'b', deckId: 'd', question: '', answer: 'a', box: 2, nextReview: 1 },
          { id: 'c', deckId: 'missing', question: 'q', answer: 'a', box: 2, nextReview: 1 },
        ],
      },
      42,
    );
    expect(data.cards).toHaveLength(1);
    expect(data.cards[0]?.box).toBe(1);
    expect(data.cards[0]?.nextReview).toBe(42);
  });

  it('drops a session that points to a missing deck', () => {
    const data = parseAppData(
      {
        decks: [],
        session: {
          deckId: 'x',
          queue: [],
          index: 0,
          correct: 0,
          wrong: 0,
          changed: 0,
          startedAt: 0,
          finishedAt: null,
        },
      },
      0,
    );
    expect(data.session).toBeNull();
  });
});
