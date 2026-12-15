import {
  isCount,
  isFiniteNumber,
  isRecord,
  isStringArray,
  parseCard,
  parseDeck,
  parseList,
} from './schema';
import type { AppData, Settings, StudySession } from './types';
import { createEmptyData } from './types';

const STORAGE_KEY = 'leitner-box:v1';

function parseSettings(value: unknown): Settings {
  return { testMode: isRecord(value) && value.testMode === true };
}

function parseSession(
  value: unknown,
  validCardIds: Set<string>,
  deckIds: Set<string>,
  now: number,
): StudySession | null {
  if (!isRecord(value)) return null;
  const { deckId, queue, index, correct, wrong, changed, timed, timedOut, startedAt, finishedAt } =
    value;
  if (typeof deckId !== 'string' || !deckIds.has(deckId)) return null;
  if (!isStringArray(queue) || !isCount(index)) return null;
  if (!isCount(correct) || !isCount(wrong) || !isCount(changed)) return null;
  if (!isFiniteNumber(startedAt)) return null;
  if (finishedAt !== null && !isFiniteNumber(finishedAt)) return null;

  const validQueue = queue.filter((id) => validCardIds.has(id));
  const validIndex = queue.slice(0, index).filter((id) => validCardIds.has(id)).length;
  const finished = finishedAt === null && validIndex >= validQueue.length ? now : finishedAt;

  return {
    deckId,
    queue: validQueue,
    index: validIndex,
    correct,
    wrong,
    changed,
    timed: timed === true,
    timedOut: isCount(timedOut) ? timedOut : 0,
    startedAt,
    finishedAt: finished,
  };
}

export function parseAppData(raw: unknown, now: number): AppData {
  if (!isRecord(raw)) return createEmptyData();

  const decks = parseList(raw.decks, parseDeck);
  const deckIds = new Set(decks.map((d) => d.id));
  const cards = parseList(raw.cards, (item) => parseCard(item, now, false)).filter((c) =>
    deckIds.has(c.deckId),
  );
  const cardIds = new Set(cards.map((c) => c.id));

  return {
    decks,
    cards,
    session: parseSession(raw.session, cardIds, deckIds, now),
    settings: parseSettings(raw.settings),
  };
}

export function loadData(now: number = Date.now()): AppData {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (text === null) return createEmptyData();
    const parsed: unknown = JSON.parse(text);
    return parseAppData(parsed, now);
  } catch {
    return createEmptyData();
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    return;
  }
}
