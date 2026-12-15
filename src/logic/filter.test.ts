import { describe, expect, it } from 'vitest';
import { filterCards } from './filter';
import { createCard } from './leitner';

describe('filterCards', () => {
  const due = { ...createCard('1', 'd', 'Capital of France', 'Paris', 0), nextReview: 0 };
  const later = { ...createCard('2', 'd', 'Capital of Iran', 'Tehran', 0), nextReview: 500 };

  it('searches question and answer ignoring case', () => {
    expect(filterCards([due, later], 'paris', 'all', 100)).toEqual([due]);
    expect(filterCards([due, later], 'CAPITAL', 'all', 100)).toHaveLength(2);
  });

  it('combines the search with the status filter', () => {
    expect(filterCards([due, later], 'capital', 'due', 100)).toEqual([due]);
    expect(filterCards([due, later], 'capital', 'notDue', 100)).toEqual([later]);
    expect(filterCards([due, later], 'paris', 'notDue', 100)).toEqual([]);
  });
});
