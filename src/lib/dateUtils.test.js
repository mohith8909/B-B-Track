import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { safeParseDate, formatDate, formatRelative, isOverdue, calculateDays } from './dateUtils';

describe('safeParseDate', () => {
  it('returns null for falsy input', () => {
    expect(safeParseDate(null)).toBeNull();
    expect(safeParseDate(undefined)).toBeNull();
    expect(safeParseDate('')).toBeNull();
  });

  it('parses ISO date strings', () => {
    const result = safeParseDate('2024-06-15');
    expect(result).toBeInstanceOf(Date);
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(5); // June = 5
    expect(result.getDate()).toBe(15);
  });

  it('parses full ISO datetime strings', () => {
    const result = safeParseDate('2024-01-01T12:00:00.000Z');
    expect(result).toBeInstanceOf(Date);
    expect(result.getUTCHours()).toBe(12);
  });

  it('handles Date objects directly', () => {
    const date = new Date(2024, 0, 15);
    const result = safeParseDate(date);
    expect(result).toBeInstanceOf(Date);
    expect(result.getFullYear()).toBe(2024);
  });

  it('handles Firestore-like timestamps with seconds/nanoseconds', () => {
    const ts = { seconds: 1700000000, nanoseconds: 500000000 };
    const result = safeParseDate(ts);
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(1700000000 * 1000 + 500);
  });

  it('handles Firestore-like timestamps with only seconds', () => {
    const ts = { seconds: 1700000000 };
    const result = safeParseDate(ts);
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(1700000000 * 1000);
  });

  it('handles objects with toDate() method', () => {
    const ts = { toDate: () => new Date(2024, 5, 1) };
    const result = safeParseDate(ts);
    expect(result).toBeInstanceOf(Date);
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(5);
  });

  it('returns null for invalid date strings', () => {
    expect(safeParseDate('not-a-date')).toBeNull();
  });
});

describe('formatDate', () => {
  it('formats a valid ISO date with default format', () => {
    const result = formatDate('2024-06-15');
    expect(result).toBe('15 Jun 2024');
  });

  it('formats a valid date with custom format', () => {
    const result = formatDate('2024-01-01', 'yyyy-MM-dd');
    expect(result).toBe('2024-01-01');
  });

  it('returns dash for null/undefined input', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
  });

  it('returns dash for invalid date string', () => {
    expect(formatDate('garbage')).toBe('—');
  });
});

describe('formatRelative', () => {
  it('returns a relative string for a recent date', () => {
    const recent = new Date(Date.now() - 3600 * 1000).toISOString(); // 1 hour ago
    const result = formatRelative(recent);
    expect(result).toContain('ago');
  });

  it('returns "Recent" for null input', () => {
    expect(formatRelative(null)).toBe('Recent');
  });

  it('returns "Recent" for invalid date', () => {
    expect(formatRelative('invalid')).toBe('Recent');
  });
});

describe('isOverdue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns true when due date is in the past and status is active', () => {
    expect(isOverdue('2024-06-01', 'in_progress')).toBe(true);
  });

  it('returns false when due date is in the future', () => {
    expect(isOverdue('2024-12-31', 'in_progress')).toBe(false);
  });

  it('returns false when status is completed', () => {
    expect(isOverdue('2024-06-01', 'completed')).toBe(false);
  });

  it('returns false when status is cancelled', () => {
    expect(isOverdue('2024-06-01', 'cancelled')).toBe(false);
  });

  it('returns false for null due date', () => {
    expect(isOverdue(null, 'in_progress')).toBe(false);
  });

  it('returns false for invalid due date', () => {
    expect(isOverdue('not-a-date', 'in_progress')).toBe(false);
  });
});

describe('calculateDays', () => {
  it('returns inclusive day count between two dates', () => {
    expect(calculateDays('2024-06-01', '2024-06-10')).toBe(10);
  });

  it('returns 1 when start equals end', () => {
    expect(calculateDays('2024-06-01', '2024-06-01')).toBe(1);
  });

  it('returns 0 when start is after end', () => {
    expect(calculateDays('2024-06-10', '2024-06-01')).toBe(0);
  });

  it('returns 0 for null inputs', () => {
    expect(calculateDays(null, '2024-06-01')).toBe(0);
    expect(calculateDays('2024-06-01', null)).toBe(0);
    expect(calculateDays(null, null)).toBe(0);
  });

  it('returns 0 for invalid date strings', () => {
    expect(calculateDays('bad', 'also-bad')).toBe(0);
  });

  it('works with Firestore-like timestamps', () => {
    const start = { seconds: 1717200000 }; // 2024-06-01 approx
    const end = { seconds: 1717200000 + 86400 * 5 }; // 5 days later
    const result = calculateDays(start, end);
    expect(result).toBe(6); // inclusive
  });
});
