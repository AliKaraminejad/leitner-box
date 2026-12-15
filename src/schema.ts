import type { BoxNumber, ClozeInfo, Deck, Flashcard } from './types';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export function isBoxNumber(value: unknown): value is BoxNumber {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function parseDeck(value: unknown): Deck | null {
  if (!isRecord(value)) return null;
  const { id, name } = value;
  if (!isNonEmptyString(id) || !isNonEmptyString(name)) return null;
  return { id, name };
}

interface ClozeReading {
  valid: boolean;
  cloze: ClozeInfo | null;
}

function readCloze(value: unknown): ClozeReading {
  if (value === undefined || value === null) return { valid: true, cloze: null };
  if (!isRecord(value)) return { valid: false, cloze: null };
  const { noteId, text, key } = value;
  if (!isNonEmptyString(noteId) || !isNonEmptyString(text) || !isNonEmptyString(key)) {
    return { valid: false, cloze: null };
  }
  return { valid: true, cloze: { noteId, text, key } };
}

export function parseCard(value: unknown, now: number, strict: boolean): Flashcard | null {
  if (!isRecord(value)) return null;
  const { id, deckId, question, answer, box, nextReview, cloze } = value;
  if (!isNonEmptyString(id) || !isNonEmptyString(deckId)) return null;
  if (!isNonEmptyString(question) || !isNonEmptyString(answer)) return null;
  if (strict && (!isBoxNumber(box) || !isFiniteNumber(nextReview))) return null;
  const reading = readCloze(cloze);
  if (strict && !reading.valid) return null;
  return {
    id,
    deckId,
    question,
    answer,
    box: isBoxNumber(box) ? box : 1,
    nextReview: isFiniteNumber(nextReview) ? nextReview : now,
    cloze: reading.cloze,
  };
}

export function parseList<T>(value: unknown, parse: (item: unknown) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  const result: T[] = [];
  for (const item of value) {
    const parsed = parse(item);
    if (parsed !== null) result.push(parsed);
  }
  return result;
}
