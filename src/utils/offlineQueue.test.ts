import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { OfflineQueue, type QueuedOperation } from './offlineQueue.ts';

const mockStorage = new Map<string, string>();
global.localStorage = {
  getItem(key: string) {
    return mockStorage.get(key) || null;
  },
  setItem(key: string, value: string) {
    mockStorage.set(key, value);
  },
  removeItem(key: string) {
    mockStorage.delete(key);
  },
  clear() {
    mockStorage.clear();
  },
  key(index: number) {
    return Array.from(mockStorage.keys())[index] || null;
  },
  get length() {
    return mockStorage.size;
  }
} as unknown as Storage;

describe('OfflineQueue', () => {
  beforeEach(() => {
    mockStorage.clear();
  });

  describe('add', () => {
    test('should generate a unique id, add operation with correct defaults, and save to localStorage', () => {
      const queue = new OfflineQueue();
      const timestamp = Date.now();
      const operation = {
        type: 'create' as const,
        table: 'users',
        data: { name: 'Test' },
        timestamp,
      };

      const id = queue.add(operation);

      assert.ok(id.startsWith('op-'));

      const pending = queue.getPending();
      assert.strictEqual(pending.length, 1);

      const addedOp = pending[0];
      assert.strictEqual(addedOp.id, id);
      assert.strictEqual(addedOp.status, 'pending');
      assert.strictEqual(addedOp.retryCount, 0);
      assert.strictEqual(addedOp.maxRetries, 3);
      assert.strictEqual(addedOp.type, 'create');
      assert.strictEqual(addedOp.table, 'users');
      assert.deepStrictEqual(addedOp.data, { name: 'Test' });

      // Check if it saved to localStorage
      const stored = mockStorage.get('squad_offline_queue');
      assert.ok(stored);
      const parsedStored = JSON.parse(stored);
      assert.strictEqual(parsedStored.length, 1);
      assert.strictEqual(parsedStored[0].id, id);
      assert.strictEqual(parsedStored[0].status, 'pending');
    });

    test('should add multiple operations successfully', () => {
      const queue = new OfflineQueue();

      const id1 = queue.add({
        type: 'create' as const,
        table: 'users',
        data: { name: 'Test 1' },
        timestamp: Date.now(),
      });

      const id2 = queue.add({
        type: 'update' as const,
        table: 'users',
        data: { name: 'Test 2' },
        timestamp: Date.now() + 100,
      });

      assert.notStrictEqual(id1, id2);

      const pending = queue.getPending();
      assert.strictEqual(pending.length, 2);

      const all = queue.getAll();
      assert.strictEqual(all.length, 2);
      // getAll sorts by timestamp
      assert.strictEqual(all[0].id, id1);
      assert.strictEqual(all[1].id, id2);

      const stored = mockStorage.get('squad_offline_queue');
      assert.ok(stored);
      const parsedStored = JSON.parse(stored);
      assert.strictEqual(parsedStored.length, 2);
    });

    test('should handle save failures gracefully without throwing', () => {
      const queue = new OfflineQueue();

      // Override setItem to throw an error
      const originalSetItem = global.localStorage.setItem;
      global.localStorage.setItem = () => {
        throw new Error('Storage quota exceeded');
      };

      // Mock console.error to prevent it from cluttering the test output
      const originalConsoleError = console.error;
      let errorLogged = false;
      console.error = () => {
        errorLogged = true;
      };

      try {
        const id = queue.add({
          type: 'create' as const,
          table: 'users',
          data: { name: 'Test 1' },
          timestamp: Date.now(),
        });

        // The operation should still be added to the in-memory queue
        assert.ok(id);
        assert.strictEqual(queue.size(), 1);
        assert.ok(errorLogged);
      } finally {
        // Restore original functions
        global.localStorage.setItem = originalSetItem;
        console.error = originalConsoleError;
      }
    });
  });
});
