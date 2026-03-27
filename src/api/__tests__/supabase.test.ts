import { test, describe, mock, afterEach } from 'node:test';
import assert from 'node:assert';
import { fetchOne } from '../supabase.ts';
import { supabase } from '../../lib/supabase.ts';

describe('supabase api helpers', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  describe('fetchOne', () => {
    test('returns single item when successful', async () => {
      const mockUser = { id: 'user-123', name: 'Alice' };

      // Mock the chained Supabase client methods
      mock.method(supabase, 'from', (table: string) => {
        assert.strictEqual(table, 'users', 'should call from with correct table');
        return {
          select: (columns: string) => {
            assert.strictEqual(columns, '*', 'should select all columns');
            return {
              eq: (col: string, val: string) => {
                assert.strictEqual(col, 'id', 'should filter by id column');
                assert.strictEqual(val, 'user-123', 'should filter by correct id value');
                return {
                  single: async () => ({ data: mockUser, error: null })
                };
              }
            };
          }
        };
      });

      const result = await fetchOne('users', 'user-123');
      assert.deepStrictEqual(result, mockUser, 'should return the mock user data');
    });

    test('returns null and logs error when fetch fails', async () => {
      const mockError = { message: 'Item not found', code: 'PGRST116' };

      // Mock the chained Supabase client methods to return an error
      mock.method(supabase, 'from', (table: string) => {
        return {
          select: (columns: string) => {
            return {
              eq: (col: string, val: string) => {
                return {
                  single: async () => ({ data: null, error: mockError })
                };
              }
            };
          }
        };
      });

      // Mock console.error to intercept the error log and avoid spamming test output
      const consoleMock = mock.method(console, 'error', (msg: string, err: any) => {
        assert.strictEqual(msg, 'Error fetching users:', 'should log correct error prefix');
        assert.deepStrictEqual(err, mockError, 'should log the actual error object');
      });

      const result = await fetchOne('users', 'user-123');

      assert.strictEqual(result, null, 'should return null when error occurs');
      assert.strictEqual(consoleMock.mock.callCount(), 1, 'should log the error exactly once');
    });
  });
});
