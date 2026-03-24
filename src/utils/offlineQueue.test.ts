import { describe, it, beforeEach } from 'node:test';
import * as assert from 'node:assert';
import { OfflineQueue } from './offlineQueue.ts';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true
});

describe('OfflineQueue.markSyncing', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should change operation status to syncing and save to storage', () => {
    const queue = new OfflineQueue();
    const id = queue.add({
      type: 'create',
      table: 'test_table',
      data: { foo: 'bar' },
      timestamp: Date.now()
    });

    // Mark as syncing
    queue.markSyncing(id);

    // Verify in memory
    const all = queue.getAll();
    const op = all.find(o => o.id === id);
    assert.strictEqual(op?.status, 'syncing');

    // Verify in storage
    const stored = JSON.parse(localStorage.getItem('squad_offline_queue') || '[]');
    const storedOp = stored.find((o: any) => o.id === id);
    assert.strictEqual(storedOp?.status, 'syncing');
  });

  it('should safely ignore non-existent ids without throwing', () => {
    const queue = new OfflineQueue();
    const id = queue.add({
      type: 'create',
      table: 'test_table',
      data: { foo: 'bar' },
      timestamp: Date.now()
    });

    // Call with fake id
    queue.markSyncing('fake-id');

    // Ensure original operation is unchanged
    const all = queue.getAll();
    const op = all.find(o => o.id === id);
    assert.strictEqual(op?.status, 'pending');
  });

  it('should handle empty queue without error', () => {
    const queue = new OfflineQueue();

    // Call with empty queue
    assert.doesNotThrow(() => {
      queue.markSyncing('some-id');
    });

    // Verify still empty
    assert.strictEqual(queue.size(), 0);
  });
});
