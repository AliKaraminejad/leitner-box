import type { Flashcard, StudySession } from '../types';
import { dueCards, reviewCard } from './leitner';

export const TIMED_LIMIT_MS = 15_000;
export const TIMED_WARNING_MS = 5_000;

export function startSession(
  cards: Flashcard[],
  deckId: string,
  now: number,
  timed: boolean,
): StudySession | null {
  const due = dueCards(cards, deckId, now);
  if (due.length === 0) return null;
  return {
    deckId,
    queue: due.map((c) => c.id),
    index: 0,
    correct: 0,
    wrong: 0,
    changed: 0,
    timed,
    timedOut: 0,
    startedAt: now,
    finishedAt: null,
  };
}

export function activeSession(session: StudySession | null): StudySession | null {
  return session !== null && session.finishedAt === null ? session : null;
}

export function currentCardId(session: StudySession): string | null {
  if (session.finishedAt !== null) return null;
  return session.queue[session.index] ?? null;
}

export interface AnswerInput {
  correct: boolean;
  timedOut: boolean;
  now: number;
  testMode: boolean;
}

export function applyAnswer(
  session: StudySession,
  cards: Flashcard[],
  input: AnswerInput,
): { session: StudySession; cards: Flashcard[] } {
  const id = currentCardId(session);
  if (id === null) return { session, cards };

  const card = cards.find((c) => c.id === id);
  let nextCards = cards;
  let { changed, correct, wrong, timedOut } = session;

  if (card) {
    const reviewed = reviewCard(card, input.correct, input.now, input.testMode);
    nextCards = cards.map((c) => (c.id === id ? reviewed : c));
    if (reviewed.box !== card.box) changed += 1;
    if (input.correct) correct += 1;
    else wrong += 1;
    if (input.timedOut) timedOut += 1;
  }

  const index = session.index + 1;
  return {
    cards: nextCards,
    session: {
      ...session,
      index,
      correct,
      wrong,
      changed,
      timedOut,
      finishedAt: index >= session.queue.length ? input.now : null,
    },
  };
}

export function endSession(session: StudySession, now: number): StudySession {
  return session.finishedAt === null ? { ...session, finishedAt: now } : session;
}

export function removeCardFromSession(
  session: StudySession,
  cardId: string,
  now: number,
): StudySession {
  if (!session.queue.includes(cardId)) return session;
  const queue = session.queue.filter((id) => id !== cardId);
  const removedBefore = session.queue.slice(0, session.index).filter((id) => id === cardId).length;
  const index = session.index - removedBefore;
  return {
    ...session,
    queue,
    index,
    finishedAt: session.finishedAt === null && index >= queue.length ? now : session.finishedAt,
  };
}

export function successPercent(session: StudySession): number {
  const total = session.correct + session.wrong;
  return total === 0 ? 0 : Math.round((session.correct / total) * 100);
}
