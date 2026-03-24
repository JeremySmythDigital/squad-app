import { test, describe } from 'node:test';
import assert from 'node:assert';
import { handleSupabaseError } from './supabase.ts';

describe('handleSupabaseError', () => {
  const operation = 'fetch data';

  test('should return the original Error if error is an instance of Error', () => {
    const error = new Error('Original error');
    const result = handleSupabaseError(error, operation);
    assert.strictEqual(result, error);
  });

  test('should return a new Error with message if error is an object with a message', () => {
    const error = { message: 'Object error' };
    const result = handleSupabaseError(error, operation);
    assert.ok(result instanceof Error);
    assert.strictEqual(result.message, `Failed to ${operation}: Object error`);
  });

  test('should return a default Error if error is an object without a message', () => {
    const error = { code: 500 };
    const result = handleSupabaseError(error, operation);
    assert.ok(result instanceof Error);
    assert.strictEqual(result.message, `Failed to ${operation}`);
  });

  test('should return a default Error if error is a string', () => {
    const error = 'String error';
    const result = handleSupabaseError(error, operation);
    assert.ok(result instanceof Error);
    assert.strictEqual(result.message, `Failed to ${operation}`);
  });

  test('should return a default Error if error is null', () => {
    const error = null;
    const result = handleSupabaseError(error, operation);
    assert.ok(result instanceof Error);
    assert.strictEqual(result.message, `Failed to ${operation}`);
  });

  test('should return a default Error if error is undefined', () => {
    const error = undefined;
    const result = handleSupabaseError(error, operation);
    assert.ok(result instanceof Error);
    assert.strictEqual(result.message, `Failed to ${operation}`);
  });
});
