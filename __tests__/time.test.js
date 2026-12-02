import { parseTime12, formatTime12 } from '../src/utils/time';

describe('parseTime12', () => {
  test('converts PM and AM times to 24h', () => {
    expect(parseTime12('6:30 PM')).toBe('18:30');
    expect(parseTime12('9:05 am')).toBe('09:05');
  });

  test('handles 12 AM and 12 PM correctly', () => {
    expect(parseTime12('12:00 AM')).toBe('00:00');
    expect(parseTime12('12:00 PM')).toBe('12:00');
  });

  test('returns null for invalid input', () => {
    expect(parseTime12('abc')).toBeNull();
    expect(parseTime12('13:00 PM')).toBeNull();
    expect(parseTime12('5:60 AM')).toBeNull();
  });
});

describe('formatTime12', () => {
  test('converts 24h to 12h with AM/PM', () => {
    expect(formatTime12('18:30')).toBe('6:30 PM');
    expect(formatTime12('00:05')).toBe('12:05 AM');
    expect(formatTime12('12:00')).toBe('12:00 PM');
  });

  test('returns empty string for empty input', () => {
    expect(formatTime12('')).toBe('');
    expect(formatTime12(undefined)).toBe('');
  });
});