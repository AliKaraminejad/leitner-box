import { describe, expect, it } from 'vitest';
import { createCard } from './leitner';
import { isCorrectAnswer, nextQuestion, startQuiz, submitAnswer, summarizeQuiz } from './quiz';

describe('isCorrectAnswer', () => {
  it('ignores leading and trailing spaces only', () => {
    expect(isCorrectAnswer('  تهران ', 'تهران')).toBe(true);
    expect(isCorrectAnswer('ته ران', 'تهران')).toBe(false);
  });
});

describe('quiz flow', () => {
  it('records results and does not touch the cards', () => {
    const card = createCard('1', 'd', 'q', 'a', 0);
    let state = startQuiz([card]);
    state = submitAnswer(state, 'wrong');
    state = submitAnswer(state, 'ignored');
    expect(state.results).toHaveLength(1);
    state = nextQuestion(state);
    expect(summarizeQuiz(state.results).misses[0]?.typed).toBe('wrong');
    expect(state.cards[0]).toBe(card);
  });
});
