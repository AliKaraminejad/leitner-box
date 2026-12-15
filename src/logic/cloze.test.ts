import { describe, expect, it } from 'vitest';
import { buildClozeCards, parseCloze } from './cloze';

function ids() {
  let n = 0;
  return () => `new-${(n += 1)}`;
}

describe('parseCloze', () => {
  it('finds each blank', () => {
    const parsed = parseCloze('پایتخت [[ایران]] [[تهران]] است');
    expect(parsed.ok && parsed.blanks.map((b) => b.answer)).toEqual(['ایران', 'تهران']);
  });

  it.each(['بدون جای خالی', 'باز [[تهران', 'بسته تهران]]', 'خالی [[ ]]', 'تو در تو [[a [[b]] ]]'])(
    'rejects %s',
    (text) => {
      expect(parseCloze(text).ok).toBe(false);
    },
  );
});

describe('buildClozeCards', () => {
  it('keeps existing cards, adds new blanks and drops removed ones', () => {
    const first = parseCloze('A [[x]] B [[y]]');
    if (!first.ok) throw new Error('parse failed');
    const created = buildClozeCards('n', 'd', 'A [[x]] B [[y]]', first.blanks, [], 0, ids());
    const kept = { ...created[0]!, box: 4 as const, nextReview: 777 };

    const second = parseCloze('A [[x]] B [[z]]');
    if (!second.ok) throw new Error('parse failed');
    const next = buildClozeCards('n', 'd', 'A [[x]] B [[z]]', second.blanks, [kept, created[1]!], 5, ids());

    expect(next).toHaveLength(2);
    expect(next[0]?.id).toBe(kept.id);
    expect(next[0]?.box).toBe(4);
    expect(next[0]?.nextReview).toBe(777);
    expect(next[1]?.answer).toBe('z');
    expect(next[1]?.box).toBe(1);
  });
});
