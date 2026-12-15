import { describe, expect, it } from 'vitest';
import { createCard } from '../logic/leitner';
import { createEmptyData } from '../types';
import type { AppData } from '../types';
import { appReducer } from './appReducer';
import type { AppState } from './appReducer';
import { EMPTY_HISTORY } from './history';

function stateWithCards(count: number): AppState {
  const data: AppData = {
    ...createEmptyData(),
    decks: [{ id: 'd', name: 'deck' }],
    cards: Array.from({ length: count }, (_, i) => createCard(`c${i}`, 'd', `q${i}`, `a${i}`, i)),
  };
  return { data, history: EMPTY_HISTORY };
}

function started(count: number, timed: boolean): AppState {
  return appReducer(stateWithCards(count), { type: 'session/start', deckId: 'd', timed, now: 1000 });
}

function answer(state: AppState, index: number, correct: boolean): AppState {
  return appReducer(state, {
    type: 'session/answer',
    correct,
    timedOut: false,
    expectedIndex: index,
    now: 2000,
  });
}

describe('session answers', () => {
  it('ignores a second answer for the same card', () => {
    const once = answer(started(3, false), 0, true);
    const twice = answer(once, 0, true);
    expect(twice).toBe(once);
    expect(twice.data.session?.index).toBe(1);
    expect(twice.data.session?.correct).toBe(1);
  });

  it('starts nothing when no card is due', () => {
    const state = stateWithCards(0);
    expect(appReducer(state, { type: 'session/start', deckId: 'd', timed: false, now: 5 })).toBe(state);
  });

  it('allows only one unfinished session', () => {
    const state = started(2, false);
    const again = appReducer(state, { type: 'session/start', deckId: 'd', timed: true, now: 3000 });
    expect(again).toBe(state);
  });
});

describe('undo and redo', () => {
  it('restores card and stats, then redoes them', () => {
    const afterAnswer = answer(started(3, false), 0, true);
    expect(afterAnswer.data.cards[0]?.box).toBe(2);

    const undone = appReducer(afterAnswer, { type: 'session/undo' });
    expect(undone.data.cards[0]?.box).toBe(1);
    expect(undone.data.session?.index).toBe(0);
    expect(undone.data.session?.correct).toBe(0);

    const redone = appReducer(undone, { type: 'session/redo' });
    expect(redone.data.cards[0]?.box).toBe(2);
    expect(redone.data.session?.index).toBe(1);
  });

  it('clears redo after a new answer', () => {
    const undone = appReducer(answer(started(3, false), 0, true), { type: 'session/undo' });
    const next = answer(undone, 0, false);
    expect(next.history.redo).toHaveLength(0);
  });

  it('records no history in timed sessions', () => {
    const next = answer(started(3, true), 0, true);
    expect(next.history.undo).toHaveLength(0);
  });

  it('clears history when the session ends', () => {
    const next = appReducer(answer(started(3, false), 0, true), { type: 'session/end', now: 3000 });
    expect(next.history.undo).toHaveLength(0);
  });
});
