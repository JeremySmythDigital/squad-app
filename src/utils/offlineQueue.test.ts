import { test, describe, beforeEach, mock } from 'node:test';
import * as assert from 'node:assert';
import { OfflineQueue } from './offlineQueue.ts';

describe('OfflineQueue - markFailed', () => {
  let queue: OfflineQueue;

  beforeEach(() => {
    // Reset the localStorage mock before each test
    global.localStorage = {
      getItem: mock.fn(() => null),
      setItem: mock.fn(),
      removeItem: mock.fn(),
      clear: mock.fn(),
    } as any;

    queue = new OfflineQueue();
  });

  test('should correctly increment retryCount and set error message', () => {
    const id = queue.add({
      type: 'create',
      table: 'test_table',
      data: { name: 'test' },
      timestamp: Date.now(),
    });

    queue.markFailed(id, 'Network error');

    const pending = queue.getPending();
    assert.strictEqual(pending.length, 1);
    assert.strictEqual(pending[0].id, id);
    assert.strictEqual(pending[0].retryCount, 1);
    assert.strictEqual(pending[0].error, 'Network error');
    assert.strictEqual(pending[0].status, 'pending');
  });

  test('should keep status as pending when retryCount is less than maxRetries', () => {
    const id = queue.add({
      type: 'update',
      table: 'test_table',
      data: { name: 'test' },
      timestamp: Date.now(),
    });

    queue.markFailed(id, 'Error 1');
    queue.markFailed(id, 'Error 2');

    const pending = queue.getPending();
    assert.strictEqual(pending.length, 1);
    assert.strictEqual(pending[0].retryCount, 2);
    assert.strictEqual(pending[0].status, 'pending');
    assert.strictEqual(pending[0].error, 'Error 2');
  });

  test('should set status to failed when retryCount reaches maxRetries', () => {
    const id = queue.add({
      type: 'delete',
      table: 'test_table',
      data: { id: '1' },
      timestamp: Date.now(),
    });

    // maxRetries is 3 by default
    queue.markFailed(id, 'Error 1');
    queue.markFailed(id, 'Error 2');
    queue.markFailed(id, 'Error 3'); // 3rd retry should fail

    const pending = queue.getPending();
    assert.strictEqual(pending.length, 0);

    const failed = queue.getFailed();
    assert.strictEqual(failed.length, 1);
    assert.strictEqual(failed[0].id, id);
    assert.strictEqual(failed[0].retryCount, 3);
    assert.strictEqual(failed[0].status, 'failed');
    assert.strictEqual(failed[0].error, 'Error 3');
  });

  test('should set status to failed when retryCount exceeds maxRetries', () => {
    const id = queue.add({
      type: 'create',
      table: 'test_table',
      data: {},
      timestamp: Date.now(),
    });

    // force a higher maxRetries to ensure the >= logic works correctly
    queue.markFailed(id, 'Error 1');
    queue.markFailed(id, 'Error 2');
    queue.markFailed(id, 'Error 3');
    queue.markFailed(id, 'Error 4');

    const failed = queue.getFailed();
    assert.strictEqual(failed.length, 1);
    assert.strictEqual(failed[0].retryCount, 4);
    assert.strictEqual(failed[0].status, 'failed');
  });

  test('should do nothing if operation id is not found', () => {
    const id = queue.add({
      type: 'create',
      table: 'test_table',
      data: {},
      timestamp: Date.now(),
    });

    queue.markFailed('non-existent-id', 'Error');

    const pending = queue.getPending();
    assert.strictEqual(pending.length, 1);
    assert.strictEqual(pending[0].id, id);
    assert.strictEqual(pending[0].retryCount, 0); // Unchanged
    assert.strictEqual(pending[0].error, undefined); // Unchanged
  });
});
