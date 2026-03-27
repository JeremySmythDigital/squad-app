import { test } from 'node:test';
import assert from 'node:assert';
import { escapeICalText } from './icalGenerator.ts';

test('escapeICalText', async (t) => {
  await t.test('returns normal string without changes', () => {
    assert.strictEqual(escapeICalText('Hello World'), 'Hello World');
  });

  await t.test('escapes backslashes', () => {
    assert.strictEqual(escapeICalText('C:\\Documents'), 'C:\\\\Documents');
    assert.strictEqual(escapeICalText('a\\b\\c'), 'a\\\\b\\\\c');
  });

  await t.test('escapes semicolons', () => {
    assert.strictEqual(escapeICalText('Hello;World'), 'Hello\\;World');
  });

  await t.test('escapes commas', () => {
    assert.strictEqual(escapeICalText('Hello, World'), 'Hello\\, World');
  });

  await t.test('escapes newlines', () => {
    assert.strictEqual(escapeICalText('Hello\nWorld'), 'Hello\\nWorld');
    assert.strictEqual(escapeICalText('Line 1\nLine 2\nLine 3'), 'Line 1\\nLine 2\\nLine 3');
  });

  await t.test('handles multiple special characters in the same string', () => {
    assert.strictEqual(
      escapeICalText('Hello,\nWorld; This is a test\\'),
      'Hello\\,\\nWorld\\; This is a test\\\\'
    );
  });
});
