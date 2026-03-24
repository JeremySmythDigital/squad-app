import { test, describe } from 'node:test';
import assert from 'node:assert';
import { getCategoryForType } from './icalGenerator.ts';

describe('getCategoryForType', () => {
  test('returns GAME for "game" type', () => {
    assert.strictEqual(getCategoryForType('game'), 'GAME');
  });

  test('returns PRACTICE for "practice" type', () => {
    assert.strictEqual(getCategoryForType('practice'), 'PRACTICE');
  });

  test('returns EVENT for any other type', () => {
    assert.strictEqual(getCategoryForType('meeting'), 'EVENT');
    assert.strictEqual(getCategoryForType('party'), 'EVENT');
    assert.strictEqual(getCategoryForType(''), 'EVENT');
  });
});
