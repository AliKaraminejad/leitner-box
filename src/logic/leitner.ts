import type { BoxNumber, Flashcard } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

const INTERVAL_UNITS: Record<BoxNumber, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };

export function nextBox(box: BoxNumber, correct: boolean): BoxNumber {
  if (!correct) return 1;
  switch (box) {
    case 1:
      return 2;
    case 2:
      return 3;
    case 3:
      return 4;
    case 4:
    case 5:
      return 5;
  }
}

export function reviewInterval(box: BoxNumber, testMode: boolean): number {
  return INTERVAL_UNITS[box] * (testMode ? MINUTE_MS : DAY_MS);
}

export function reviewCard(
  card: Flashcard,
  correct: boolean,
  now: number,
  testMode: boolean,
): Flashcard {
  const box = nextBox(card.box, correct);
  return { ...card, box, nextReview: now + reviewInterval(box, testMode) };
}

export function createCard(
  id: string,
  deckId: string,
  question: string,
  answer: string,
  now: number,
): Flashcard {
  return { id, deckId, question, answer, box: 1, nextReview: now, cloze: null };
}

export function isDue(card: Flashcard, now: number): boolean {
  return card.nextReview <= now;
}

export function dueCards(cards: Flashcard[], deckId: string, now: number): Flashcard[] {
  return cards
    .filter((c) => c.deckId === deckId && isDue(c, now))
    .sort((a, b) => a.nextReview - b.nextReview);
}

export function nearestReview(cards: Flashcard[], deckId: string): number | null {
  let nearest: number | null = null;
  for (const card of cards) {
    if (card.deckId !== deckId) continue;
    if (nearest === null || card.nextReview < nearest) nearest = card.nextReview;
  }
  return nearest;
}
