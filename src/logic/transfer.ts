import { isRecord, parseCard, parseDeck } from '../schema';
import type { AppData, Deck, Flashcard } from '../types';

const EXPORT_VERSION = 1;

interface ExportFile {
  version: typeof EXPORT_VERSION;
  decks: Deck[];
  cards: Flashcard[];
}

export type ImportResult =
  | { ok: true; decks: Deck[]; cards: Flashcard[] }
  | { ok: false; error: string };

export type MergeResult = { ok: true; data: AppData } | { ok: false; error: string };

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

export function exportJson(data: AppData): string {
  const file: ExportFile = { version: EXPORT_VERSION, decks: data.decks, cards: data.cards };
  return JSON.stringify(file, null, 2);
}

export function parseImport(text: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail('فایل JSON معتبر نیست.');
  }
  if (!isRecord(raw) || raw.version !== EXPORT_VERSION) {
    return fail('قالب یا نسخه فایل پشتیبانی نمی‌شود.');
  }
  if (!Array.isArray(raw.decks) || !Array.isArray(raw.cards)) {
    return fail('فایل باید فهرست مجموعه‌ها و کارت‌ها را داشته باشد.');
  }

  const decks: Deck[] = [];
  const deckIds = new Set<string>();
  const deckNames = new Set<string>();
  for (const item of raw.decks) {
    const deck = parseDeck(item);
    if (deck === null) return fail('یکی از مجموعه‌ها نامعتبر است.');
    const nameKey = deck.name.trim().toLowerCase();
    if (deckIds.has(deck.id) || deckNames.has(nameKey)) {
      return fail('فایل مجموعه تکراری دارد.');
    }
    deckIds.add(deck.id);
    deckNames.add(nameKey);
    decks.push(deck);
  }

  const cards: Flashcard[] = [];
  const cardIds = new Set<string>();
  for (const item of raw.cards) {
    const card = parseCard(item, 0, true);
    if (card === null) return fail('یکی از کارت‌ها نامعتبر است.');
    if (cardIds.has(card.id)) return fail('فایل کارت تکراری دارد.');
    if (!deckIds.has(card.deckId)) return fail('یکی از کارت‌ها به مجموعه‌ای ناموجود اشاره می‌کند.');
    cardIds.add(card.id);
    cards.push(card);
  }

  return { ok: true, decks, cards };
}

export function mergeImport(
  data: AppData,
  imported: { decks: Deck[]; cards: Flashcard[] },
): MergeResult {
  const importedDeckIds = new Set(imported.decks.map((d) => d.id));
  const importedCardIds = new Set(imported.cards.map((c) => c.id));

  const decks = [...data.decks.filter((d) => !importedDeckIds.has(d.id)), ...imported.decks];
  const names = new Set<string>();
  for (const deck of decks) {
    const key = deck.name.trim().toLowerCase();
    if (names.has(key)) return fail(`نام مجموعه «${deck.name}» با مجموعه دیگری تکراری می‌شود.`);
    names.add(key);
  }

  const cards = [...data.cards.filter((c) => !importedCardIds.has(c.id)), ...imported.cards];
  return { ok: true, data: { ...data, decks, cards } };
}
