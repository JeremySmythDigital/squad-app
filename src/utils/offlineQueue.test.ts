import test from 'node:test';
import assert from 'node:assert';
import { OfflineQueue, QUEUE_KEY } from './offlineQueue.ts';

// Helper to mock localStorage
const createMockLocalStorage = (initialData: Record<string, string> = {}) => {
  const store = { ...initialData };
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const key in store) delete store[key]; },
    key: (index: number) => Object.keys(store)[index] || null,
    get length() { return Object.keys(store).length; },
    _store: store // for inspection
  };
};

test('OfflineQueue - successfully loading valid JSON from localStorage', () => {
  const originalLocalStorage = global.localStorage;
  const validQueue = [
    {
      id: 'op-123',
      type: 'create' as const,
      table: 'test_table',
      data: { name: 'test' },
      timestamp: Date.now(),
      status: 'pending' as const
    }
  ];

  try {
    global.localStorage = createMockLocalStorage({
      [QUEUE_KEY]: JSON.stringify(validQueue)
    }) as any;

    const queue = new OfflineQueue();
    assert.strictEqual(queue.size(), 1);
    assert.deepStrictEqual(queue.getAll()[0].id, 'op-123');
  } finally {
    global.localStorage = originalLocalStorage;
  }
});

test('OfflineQueue - handling invalid JSON by resetting the queue and logging an error', () => {
  const originalConsoleError = console.error;
  const originalLocalStorage = global.localStorage;

  try {
    let errorLogged = false;
    console.error = (...args: any[]) => {
      if (args[0] === 'Failed to load offline queue:') {
        errorLogged = true;
      }
    };

    global.localStorage = createMockLocalStorage({
      [QUEUE_KEY]: 'this is not json'
    }) as any;

    const queue = new OfflineQueue();
    assert.strictEqual(queue.size(), 0);
    assert.strictEqual(errorLogged, true);
  } finally {
    console.error = originalConsoleError;
    global.localStorage = originalLocalStorage;
  }
});

test('OfflineQueue - handling missing data in localStorage', () => {
  const originalLocalStorage = global.localStorage;

  try {
    global.localStorage = createMockLocalStorage({}) as any;

    const queue = new OfflineQueue();
    assert.strictEqual(queue.size(), 0);
  } finally {
    global.localStorage = originalLocalStorage;
  }
});

test('OfflineQueue - verifying that the save() method correctly persists the queue', () => {
  const originalLocalStorage = global.localStorage;
  const mockLS = createMockLocalStorage({});

  try {
    global.localStorage = mockLS as any;

    const queue = new OfflineQueue();
    queue.add({
      type: 'create',
      table: 'new_table',
      data: { key: 'value' },
      timestamp: Date.now()
    });

    const storedData = mockLS._store[QUEUE_KEY];
    assert.ok(storedData);
    const parsed = JSON.parse(storedData);
    assert.strictEqual(parsed.length, 1);
    assert.strictEqual(parsed[0].table, 'new_table');
  } finally {
    global.localStorage = originalLocalStorage;
  }
});
