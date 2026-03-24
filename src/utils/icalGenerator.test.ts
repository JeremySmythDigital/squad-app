import test from 'node:test';
import assert from 'node:assert';
import { getCategoryForType } from './icalGenerator.ts';

test('getCategoryForType', async (t) => {
  await t.test('returns GAME for game type', () => {
    assert.strictEqual(getCategoryForType('game'), 'GAME');
  });

  await t.test('returns PRACTICE for practice type', () => {
    assert.strictEqual(getCategoryForType('practice'), 'PRACTICE');
  });

  await t.test('returns EVENT for default/unknown types', () => {
    assert.strictEqual(getCategoryForType('meeting'), 'EVENT');
    assert.strictEqual(getCategoryForType('social'), 'EVENT');
    assert.strictEqual(getCategoryForType(''), 'EVENT');
    assert.strictEqual(getCategoryForType('unknown'), 'EVENT');
  });
});
