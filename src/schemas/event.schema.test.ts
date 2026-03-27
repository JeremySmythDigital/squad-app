import { describe, it } from 'node:test';
import assert from 'node:assert';
import { eventSchema } from './event.schema.ts';

describe('eventSchema URL Validation Test', () => {
  const baseEvent = {
    title: 'Test Event',
    type: 'game',
    startTime: '2025-01-01T10:00:00Z',
  };

  it('should accept a valid URL', () => {
    const event = { ...baseEvent, locationUrl: 'https://example.com' };
    const result = eventSchema.safeParse(event);
    assert.strictEqual(result.success, true);
  });

  it('should accept an empty string', () => {
    const event = { ...baseEvent, locationUrl: '' };
    const result = eventSchema.safeParse(event);
    assert.strictEqual(result.success, true);
  });

  it('should accept when locationUrl is completely omitted', () => {
    const event = { ...baseEvent };
    const result = eventSchema.safeParse(event);
    assert.strictEqual(result.success, true);
  });

  it('should reject an invalid URL string', () => {
    const event = { ...baseEvent, locationUrl: 'not-a-url' };
    const result = eventSchema.safeParse(event);
    assert.strictEqual(result.success, false);
    if (!result.success) {
      assert.strictEqual(result.error.issues[0].message, 'Please enter a valid URL');
    }
  });
});
