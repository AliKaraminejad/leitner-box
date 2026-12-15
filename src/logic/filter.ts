import type { Flashcard } from '../types';
import { isDue } from './leitner';

export type StatusFilter = 'all' | 'due' | 'notDue';

export function normalizeText(text: string): string {
  return text.replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase().trim();
}

export function filterCards(
  cards: Flashcard[],
  query: string,
  status: StatusFilter,
  now: number,
): Flashcard[] {
  const needle = normalizeText(query);
  return cards.filter((card) => {
    if (status === 'due' && !isDue(card, now)) return false;
    if (status === 'notDue' && isDue(card, now)) return false;
    if (needle === '') return true;
    return (
      normalizeText(card.question).includes(needle) || normalizeText(card.answer).includes(needle)
    );
  });
}
