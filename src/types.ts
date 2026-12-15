export const BOX_NUMBERS = [1, 2, 3, 4, 5] as const;
export type BoxNumber = (typeof BOX_NUMBERS)[number];

export interface Deck {
  id: string;
  name: string;
}

export interface ClozeInfo {
  noteId: string;
  text: string;
  key: string;
}

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  box: BoxNumber;
  nextReview: number;
  cloze: ClozeInfo | null;
}

export interface Settings {
  testMode: boolean;
}

export interface StudySession {
  deckId: string;
  queue: string[];
  index: number;
  correct: number;
  wrong: number;
  changed: number;
  timed: boolean;
  timedOut: number;
  startedAt: number;
  finishedAt: number | null;
}

export interface AppData {
  decks: Deck[];
  cards: Flashcard[];
  session: StudySession | null;
  settings: Settings;
}

export function createEmptyData(): AppData {
  return { decks: [], cards: [], session: null, settings: { testMode: false } };
}
