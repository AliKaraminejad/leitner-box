import { describe, expect, it } from 'vitest';
import type { BoxNumber } from '../types';
import { createCard } from './leitner';
import { dueCards, nextBox, reviewCard, reviewInterval } from './leitner';

const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

describe('nextBox', () => {
  const table: [BoxNumber, boolean, BoxNumber][] = [
    [1, true, 2],
    [2, true, 3],
    [3, true, 4],
    [4, true, 5],
    [5, true, 5],
    [1, false, 1],
    [2, false, 1],
    [3, false, 1],
    [4, false, 1],
    [5, false, 1],
  ];
  it.each(table)('box %i, correct=%s -> box %i', (box, correct, expected) => {
    expect(nextBox(box, correct)).toBe(expected);
  });
});

describe('reviewInterval', () => {
  const table: [BoxNumber, number][] = [
    [1, 1],
    [2, 2],
    [3, 4],
    [4, 8],
    [5, 16],
  ];
  it.each(table)('box %i uses %i units', (box, units) => {
    expect(reviewInterval(box, false)).toBe(units * DAY);
    expect(reviewInterval(box, true)).toBe(units * MINUTE);
  });
});

describe('reviewCard', () => {
  it('schedules by the new box', () => {
    const card = createCard('a', 'd', 'q', 'a', 0);
    const reviewed = reviewCard(card, true, 1000, false);
    expect(reviewed.box).toBe(2);
    expect(reviewed.nextReview).toBe(1000 + 2 * DAY);
  });

  it('sends a wrong answer back to box 1', () => {
    const card = { ...createCard('a', 'd', 'q', 'a', 0), box: 4 as const };
    const reviewed = reviewCard(card, false, 1000, true);
    expect(reviewed.box).toBe(1);
    expect(reviewed.nextReview).toBe(1000 + MINUTE);
  });
});

describe('dueCards', () => {
  it('orders the oldest review time first and skips other decks', () => {
    const a = { ...createCard('a', 'd', 'q', 'a', 0), nextReview: 30 };
    const b = { ...createCard('b', 'd', 'q', 'a', 0), nextReview: 10 };
    const c = { ...createCard('c', 'd', 'q', 'a', 0), nextReview: 999 };
    const other = { ...createCard('o', 'x', 'q', 'a', 0), nextReview: 1 };
    expect(dueCards([a, b, c, other], 'd', 100).map((card) => card.id)).toEqual(['b', 'a']);
  });
});
