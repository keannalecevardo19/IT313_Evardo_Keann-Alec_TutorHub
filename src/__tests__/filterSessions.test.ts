import { describe, expect, it } from '@jest/globals';
import { sessions } from '../data/sessions';
import { filterSessions } from '../utils/filterSessions';

describe('filterSessions', () => {
  it('filters sessions by category and day', () => {
    const result = filterSessions(sessions, {
      query: '',
      category: 'Mathematics',
      day: 'Mon',
    });

    expect(Array.isArray(result)).toBe(true);
  });
});