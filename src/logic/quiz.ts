import type { Flashcard } from '../types';

export interface QuizResult {
  question: string;
  expected: string;
  typed: string;
  correct: boolean;
}

export interface QuizState {
  cards: Flashcard[];
  index: number;
  results: QuizResult[];
  revealed: QuizResult | null;
}

export function isCorrectAnswer(typed: string, expected: string): boolean {
  return typed.trim() === expected.trim();
}

export function startQuiz(cards: Flashcard[]): QuizState {
  return { cards, index: 0, results: [], revealed: null };
}

export function submitAnswer(state: QuizState, typed: string): QuizState {
  if (state.revealed !== null) return state;
  const card = state.cards[state.index];
  if (!card) return state;
  const result: QuizResult = {
    question: card.question,
    expected: card.answer,
    typed,
    correct: isCorrectAnswer(typed, card.answer),
  };
  return { ...state, revealed: result, results: [...state.results, result] };
}

export function nextQuestion(state: QuizState): QuizState {
  if (state.revealed === null) return state;
  return { ...state, index: state.index + 1, revealed: null };
}

export function isQuizFinished(state: QuizState): boolean {
  return state.revealed === null && state.index >= state.cards.length;
}

export function summarizeQuiz(results: QuizResult[]): {
  correct: number;
  wrong: number;
  misses: QuizResult[];
} {
  const misses = results.filter((r) => !r.correct);
  return { correct: results.length - misses.length, wrong: misses.length, misses };
}
