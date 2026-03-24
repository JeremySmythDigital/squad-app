import { describe, it } from 'node:test';
import assert from 'node:assert';
import { formatDateForICal } from './icalGenerator.ts';

describe('formatDateForICal', () => {
  it('should format a standard UTC date correctly', () => {
    // 2023-10-05T14:30:00.000Z
    const date = new Date(Date.UTC(2023, 9, 5, 14, 30, 0));
    const result = formatDateForICal(date);
    assert.strictEqual(result, '20231005T143000Z');
  });

  it('should format a date and strip milliseconds correctly', () => {
    // 2023-10-05T14:30:00.123Z
    const date = new Date(Date.UTC(2023, 9, 5, 14, 30, 0, 123));
    const result = formatDateForICal(date);
    assert.strictEqual(result, '20231005T143000Z');
  });

  it('should correctly pad single-digit months, days, hours, minutes, and seconds', () => {
    // 2024-02-09T08:05:07.000Z
    const date = new Date(Date.UTC(2024, 1, 9, 8, 5, 7));
    const result = formatDateForICal(date);
    assert.strictEqual(result, '20240209T080507Z');
  });

  it('should correctly handle a leap year date', () => {
    // 2024-02-29T12:00:00.000Z
    const date = new Date(Date.UTC(2024, 1, 29, 12, 0, 0));
    const result = formatDateForICal(date);
    assert.strictEqual(result, '20240229T120000Z');
  });

  it('should correctly handle end of year dates', () => {
    // 2023-12-31T23:59:59.000Z
    const date = new Date(Date.UTC(2023, 11, 31, 23, 59, 59));
    const result = formatDateForICal(date);
    assert.strictEqual(result, '20231231T235959Z');
  });

  it('should accurately convert from a local timezone date to UTC in the format string', () => {
    // Construct a date using the string parser, which might be treated as local time
    // depending on the environment if no Z is present, but using a specific offset
    // makes it deterministic: 2023-01-01T00:00:00-05:00 should be 2023-01-01T05:00:00Z
    const date = new Date('2023-01-01T00:00:00-05:00');
    const result = formatDateForICal(date);
    assert.strictEqual(result, '20230101T050000Z');
  });
});
