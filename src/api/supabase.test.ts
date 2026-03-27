import { describe, it } from 'node:test';
import assert from 'node:assert';
import { handleSupabaseError } from './supabase.ts';

describe('handleSupabaseError', () => {
  it('should return the error unaltered if it is an instance of Error', () => {
    const error = new Error('Original error message');
    const result = handleSupabaseError(error, 'fetch data');

    assert.strictEqual(result, error);
    assert.strictEqual(result.message, 'Original error message');
  });

  it('should return a new Error with the operation and message if error is an object with a message', () => {
    const error = { message: 'Some object error' };
    const result = handleSupabaseError(error, 'fetch data');

    assert.strictEqual(result instanceof Error, true);
    assert.strictEqual(result.message, 'Failed to fetch data: Some object error');
  });

  it('should return a new Error with just the operation if error is an unknown type', () => {
    const error = 'Just a string error';
    const result = handleSupabaseError(error, 'fetch data');

    assert.strictEqual(result instanceof Error, true);
    assert.strictEqual(result.message, 'Failed to fetch data');
  });

  it('should return a new Error with just the operation if error is null', () => {
    const result = handleSupabaseError(null, 'fetch data');

    assert.strictEqual(result instanceof Error, true);
    assert.strictEqual(result.message, 'Failed to fetch data');
  });
});
