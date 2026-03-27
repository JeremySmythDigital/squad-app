import { test, describe } from 'node:test';
import assert from 'node:assert';
import { eventSchema } from './event.schema.ts';

describe('eventSchema', () => {
  describe('title validation', () => {
    const validBaseEvent = {
      type: 'game',
      startTime: '2023-10-10T10:00:00Z',
    };

    test('accepts title with exactly 2 characters', () => {
      const event = { ...validBaseEvent, title: 'AB' };
      const result = eventSchema.safeParse(event);
      assert.strictEqual(result.success, true);
    });

    test('accepts title with exactly 100 characters', () => {
      const event = { ...validBaseEvent, title: 'A'.repeat(100) };
      const result = eventSchema.safeParse(event);
      assert.strictEqual(result.success, true);
    });

    test('accepts title between 2 and 100 characters', () => {
      const event = { ...validBaseEvent, title: 'Valid Title' };
      const result = eventSchema.safeParse(event);
      assert.strictEqual(result.success, true);
    });

    test('rejects title with less than 2 characters', () => {
      const event = { ...validBaseEvent, title: 'A' };
      const result = eventSchema.safeParse(event);
      assert.strictEqual(result.success, false);
      if (!result.success) {
        assert.strictEqual(result.error.issues[0].message, 'Title must be at least 2 characters');
      }
    });

    test('rejects empty title', () => {
      const event = { ...validBaseEvent, title: '' };
      const result = eventSchema.safeParse(event);
      assert.strictEqual(result.success, false);
      if (!result.success) {
        assert.strictEqual(result.error.issues[0].message, 'Title must be at least 2 characters');
      }
    });

    test('rejects title with more than 100 characters', () => {
      const event = { ...validBaseEvent, title: 'A'.repeat(101) };
      const result = eventSchema.safeParse(event);
      assert.strictEqual(result.success, false);
      if (!result.success) {
        assert.strictEqual(result.error.issues[0].message, 'Title must be less than 100 characters');
      }
    });
  });
});
