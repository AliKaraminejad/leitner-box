import type { Deck } from '../types';

export function validateDeckName(name: string, decks: Deck[], ignoreId?: string): string | null {
  const trimmed = name.trim();
  if (trimmed === '') return 'نام مجموعه نباید خالی باشد.';
  const key = trimmed.toLowerCase();
  const duplicate = decks.some((d) => d.id !== ignoreId && d.name.trim().toLowerCase() === key);
  return duplicate ? 'مجموعه‌ای با این نام وجود دارد.' : null;
}

export function validateCardFields(question: string, answer: string): string | null {
  if (question.trim() === '') return 'سوال نباید خالی باشد.';
  if (answer.trim() === '') return 'پاسخ نباید خالی باشد.';
  return null;
}
