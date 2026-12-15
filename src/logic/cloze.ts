import type { Flashcard } from '../types';
import { createCard } from './leitner';

const OPEN = '[[';
const CLOSE = ']]';
const HIDDEN = '[...]';

export interface ClozeBlank {
  answer: string;
  key: string;
  start: number;
  end: number;
}

export type ClozeParse = { ok: true; blanks: ClozeBlank[] } | { ok: false; error: string };

function fail(error: string): ClozeParse {
  return { ok: false, error };
}

export function parseCloze(text: string): ClozeParse {
  const blanks: ClozeBlank[] = [];
  const seen = new Map<string, number>();
  let cursor = 0;

  for (;;) {
    const open = text.indexOf(OPEN, cursor);
    if (open === -1) {
      if (text.indexOf(CLOSE, cursor) !== -1) return fail('علامت ]] بدون [[ مربوطه آمده است.');
      break;
    }
    if (text.slice(cursor, open).includes(CLOSE)) {
      return fail('علامت ]] بدون [[ مربوطه آمده است.');
    }
    const close = text.indexOf(CLOSE, open + OPEN.length);
    if (close === -1) return fail('یک جای خالی بسته نشده است.');
    const inner = text.slice(open + OPEN.length, close);
    if (inner.includes(OPEN)) return fail('یک جای خالی بسته نشده است.');
    const answer = inner.trim();
    if (answer === '') return fail('جای خالی نباید خالی باشد.');
    const count = (seen.get(answer) ?? 0) + 1;
    seen.set(answer, count);
    blanks.push({ answer, key: `${answer}#${count}`, start: open, end: close + CLOSE.length });
    cursor = close + CLOSE.length;
  }

  if (blanks.length === 0) return fail('متن باید دست‌کم یک جای خالی به شکل [[...]] داشته باشد.');
  return { ok: true, blanks };
}

export function renderQuestion(text: string, blanks: ClozeBlank[], hiddenIndex: number): string {
  let result = '';
  let cursor = 0;
  blanks.forEach((blank, i) => {
    result += text.slice(cursor, blank.start);
    result += i === hiddenIndex ? HIDDEN : blank.answer;
    cursor = blank.end;
  });
  return result + text.slice(cursor);
}

export function buildClozeCards(
  noteId: string,
  deckId: string,
  text: string,
  blanks: ClozeBlank[],
  existing: Flashcard[],
  now: number,
  makeId: () => string,
): Flashcard[] {
  const byKey = new Map<string, Flashcard>();
  for (const card of existing) {
    if (card.cloze) byKey.set(card.cloze.key, card);
  }

  return blanks.map((blank, i) => {
    const question = renderQuestion(text, blanks, i);
    const cloze = { noteId, text, key: blank.key };
    const old = byKey.get(blank.key);
    if (old) return { ...old, question, answer: blank.answer, cloze };
    return { ...createCard(makeId(), deckId, question, blank.answer, now), cloze };
  });
}
