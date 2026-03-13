# Task 005: Offline Sync Architecture

## Requirement Reference
- **Spec**: REQ-009 (Offline PWA behavior)
- **Plan**: Components Breakdown - Offline sync engine

## Test Specifications (Write First)

```typescript
// tests/hooks/useOfflineSync.test.ts
import { renderHook, act } from '@testing-library/react';
import { useOfflineSync } from '../src/hooks/useOfflineSync';

describe('useOfflineSync', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should detect online/offline status', () => {
    const { result } = renderHook(() => useOfflineSync());

    expect(result.current.isOnline).toBe(navigator.onLine);

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current.isOnline).toBe(false);

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(result.current.isOnline).toBe(true);
  });

  it('should queue operations when offline', () => {
    const { result } = renderHook(() => useOfflineSync());

    // Go offline
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });

    act(() => {
      result.current.queueOperation({
        type: 'create',
        table: 'event_rsvps',
        data: { event_id: '123', status: 'attending' },
      });
    });

    expect(result.current.pendingCount).toBe(1);
    expect(localStorage.getItem('offline_queue')).toContain('event_rsvps');
  });

  it('should sync queued operations when back online', async () => {
    const mockSync = jest.fn().mockResolvedValue({ success: true });
    const { result } = renderHook(() => useOfflineSync({ onSync: mockSync }));

    // Queue some operations
    act(() => {
      window.dispatchEvent(new Event('offline'));
      result.current.queueOperation({
        type: 'create',
        table: 'events',
        data: { title: 'Test Event' },
      });
      result.current.queueOperation({
        type: 'update',
        table: 'teams',
        data: { name: 'Updated Team' },
      });
    });

    // Go back online
    act(() => {
      window.dispatchEvent(new Event('online'));
    });

    await waitFor(() => {
      expect(mockSync).toHaveBeenCalledTimes(2);
      expect(result.current.pendingCount).toBe(0);
    });
  });

  it('should handle sync failures gracefully', async () => {
    const mockSync = jest.fn()
      .mockResolvedValueOnce({ success: true })
      .mockRejectedValueOnce(new Error('Sync failed'));
    const { result } = renderHook(() => useOfflineSync({ onSync: mockSync }));

    act(() => {
      window.dispatchEvent(new Event('offline'));
      result.current.queueOperation({ type: 'create', table: 'events', data: {} });
      result.current.queueOperation({ type: 'update', table: 'teams', data: {} });
    });

    act(() => {
      window.dispatchEvent(new Event('online'));
    });

    await waitFor(() => {
      expect(result.current.failedCount).toBe(1);
      expect(result.current.pendingCount).toBe(0);
    });
  });

  it('should persist queue across page reloads', () => {
    // First session
    const { result, unmount } = renderHook(() => useOfflineSync());

    act(() => {
      window.dispatchEvent(new Event('offline'));
      result.current.queueOperation({
        type: 'create',
        table: 'events',
        data: { title: 'Queued Event' },
      });
    });

    unmount();

    // Second session (simulating page reload)
    const { result: result2 } = renderHook(() => useOfflineSync());

    expect(result2.current.pendingCount).toBe(1);
  });
});

// tests/utils/offlineQueue.test.ts
import { OfflineQueue } from '../src/utils/offlineQueue';

describe('OfflineQueue', () => {
  let queue: OfflineQueue;

  beforeEach(() => {
    localStorage.clear();
    queue = new OfflineQueue();
  });

  it('should add operations to queue', () => {
    queue.add({
      id: '1',
      type: 'create',
      table: 'events',
      data: { title: 'Test' },
      timestamp: Date.now(),
    });

    expect(queue.size()).toBe(1);
  });

  it('should get all pending operations', () => {
    queue.add({ id: '1', type: 'create', table: 'events', data: {}, timestamp: 1 });
    queue.add({ id: '2', type: 'update', table: 'teams', data: {}, timestamp: 2 });

    const operations = queue.getAll();
    expect(operations).toHaveLength(2);
    expect(operations[0].timestamp).toBeLessThan(operations[1].timestamp);
  });

  it('should remove completed operations', () => {
    queue.add({ id: '1', type: 'create', table: 'events', data: {}, timestamp: 1 });

    queue.remove('1');

    expect(queue.size()).toBe(0);
  });

  it('should mark failed operations for retry', () => {
    queue.add({ id: '1', type: 'create', table: 'events', data: {}, timestamp: 1 });

    queue.markFailed('1, 'Network error');

    const operations = queue.getAll();
    expect(operations[0].retryCount).toBe(1);
    expect(operations[0].error).toBe('Network error');
  });

  it('should respect max retry limit', () => {
    queue.add({ id: '1', type: 'create', table: 'events', data: {}, timestamp: 1 });

    for (let i = 0; i < 5; i++) {
      queue.markFailed('1', `Attempt ${i + 1}`);
    }

    const operations = queue.getAll();
    expect(operations[0].retryCount).toBeLessThanOrEqual(3);
    expect(operations[0].status).toBe('failed');
  });
});
```

## Implementation Guidance

### Step 1: Create Offline Queue Utility

Create file: `src/utils/offlineQueue.ts`

```typescript
export interface QueuedOperation {
  id: string;
  type: 'create' | 'update' | 'delete';
  table: string;
  data: Record<string, unknown>;
  timestamp: number;
  retryCount?: number;
  maxRetries?: number;
  error?: string;
  status?: 'pending' | 'syncing' | 'failed' | 'completed';
}

const QUEUE_KEY = 'offline_queue';
const MAX_RETRIES = 3;

export class OfflineQueue {
  private queue: QueuedOperation[] = [];

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      const stored = localStorage.getItem(QUEUE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
      this.queue = [];
    }
  }

  private save(): void {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  }

  add(operation: Omit<QueuedOperation, 'id' | 'status' | 'retryCount'>): string {
    const id = `op-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const queuedOp: QueuedOperation = {
      ...operation,
      id,
      status: 'pending',
      retryCount: 0,
      maxRetries: MAX_RETRIES,
    };
    this.queue.push(queuedOp);
    this.save();
    return id;
  }

  remove(id: string): void {
    this.queue = this.queue.filter((op) => op.id !== id);
    this.save();
  }

  markSyncing(id: string): void {
    const op = this.queue.find((o) => o.id === id);
    if (op) {
      op.status = 'syncing';
      this.save();
    }
  }

  markCompleted(id: string): void {
    this.queue = this.queue.filter((op) => op.id !== id);
    this.save();
  }

  markFailed(id: string, error: string): void {
    const op = this.queue.find((o) => o.id === id);
    if (op) {
      op.retryCount = (op.retryCount || 0) + 1;
      op.error = error;
      op.status = op.retryCount >= (op.maxRetries || MAX_RETRIES) ? 'failed' : 'pending';
      this.save();
    }
  }

  getAll(): QueuedOperation[] {
    return [...this.queue].sort((a, b) => a.timestamp - b.timestamp);
  }

  getPending(): QueuedOperation[] {
    return this.queue.filter((op) => op.status === 'pending');
  }

  size(): number {
    return this.queue.length;
  }

  clear(): void {
    this.queue = [];
    this.save();
  }
}

// Singleton instance
let queueInstance: OfflineQueue | null = null;

export function getOfflineQueue(): OfflineQueue {
  if (!queueInstance) {
    queueInstance = new OfflineQueue();
  }
  return queueInstance;
}
```

### Step 2: Create Offline Sync Hook

Create file: `src/hooks/useOfflineSync.ts`

```typescript
import { useState, useEffect, useCallback } from 'react';
import { getOfflineQueue, QueuedOperation } from '../utils/offlineQueue';
import { useToastActions } from './useToastActions';

interface SyncOptions {
  onSync?: (operation: QueuedOperation) => Promise<void>;
  onSyncComplete?: () => void;
  onSyncError?: (error: Error) => void;
}

export function useOfflineSync(options: SyncOptions = {}) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const queue = getOfflineQueue();
  const toast = useToastActions();

  const updateCounts = useCallback(() => {
    const all = queue.getAll();
    setPendingCount(all.filter((op) => op.status === 'pending').length);
    setFailedCount(all.filter((op) => op.status === 'failed').length);
  }, [queue]);

  useEffect(() => {
    updateCounts();

    const handleOnline = () => {
      setIsOnline(true);
      // Auto-sync when coming back online
      if (queue.getPending().length > 0) {
        sync();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [updateCounts]);

  const queueOperation = useCallback(
    (operation: Omit<QueuedOperation, 'id' | 'timestamp' | 'status' | 'retryCount'>) => {
      if (isOnline) {
        // Try to execute immediately if online
        return executeNow(operation);
      } else {
        // Queue for later
        queue.add({
          ...operation,
          timestamp: Date.now(),
        });
        updateCounts();
        toast.info('Changes saved offline. Will sync when connected.');
        return Promise.resolve();
      }
    },
    [isOnline, queue, updateCounts, toast]
  );

  const executeNow = async (
    operation: Omit<QueuedOperation, 'id' | 'timestamp' | 'status' | 'retryCount'>
): Promise<void> => {
    if (options.onSync) {
      try {
        await options.onSync({
          ...operation,
          id: 'temp',
          timestamp: Date.now(),
        });
        options.onSyncComplete?.();
      } catch (error) {
        options.onSyncError?.(error as Error);
        throw error;
      }
    }
  };

  const sync = useCallback(async () => {
    if (isSyncing || !isOnline) return;

    const pending = queue.getPending();
    if (pending.length === 0) return;

    setIsSyncing(true);
    toast.info(`Syncing ${pending.length} changes...`);

    for (const operation of pending) {
      try {
        queue.markSyncing(operation.id);

        if (options.onSync) {
          await options.onSync(operation);
        }

        queue.markCompleted(operation.id);
      } catch (error) {
        queue.markFailed(operation.id, (error as Error).message);
      }
    }

    setIsSyncing(false);
    updateCounts();

    const failed = queue.getAll().filter((op) => op.status === 'failed');
    if (failed.length > 0) {
      toast.error(`${failed.length} changes failed to sync. Will retry later.`);
    } else {
      toast.success('All changes synced!');
    }
  }, [isSyncing, isOnline, queue, updateCounts, toast, options]);

  const retryFailed = useCallback(async () => {
    // Reset failed items to pending
    const all = queue.getAll();
    for (const op of all) {
      if (op.status === 'failed') {
        (op as QueuedOperation & { status: string }).status = 'pending';
        op.retryCount = 0;
      }
    }
    localStorage.setItem('offline_queue', JSON.stringify(all));

    // Then sync
    await sync();
  }, [queue, sync]);

  return {
    isOnline,
    isSyncing,
    pendingCount,
    failedCount,
    queueOperation,
    sync,
    retryFailed,
    clearQueue: () => {
      queue.clear();
      updateCounts();
    },
  };
}
```

### Step 3: Create Online Status Component

Create file: `src/components/common/OfflineIndicator.tsx`

```typescript
import { useOfflineSync } from '../hooks/useOfflineSync';

export function OfflineIndicator() {
  const { isOnline, isSyncing, pendingCount } = useOfflineSync();

  if (isOnline && !isSyncing && pendingCount === 0) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {!isOnline && (
        <div className="bg-amber-500 text-white text-center py-2 text-sm">
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 15.536a5 5 0 010-7.072m0 0L12.707 12.707M12 12l-2.828 2.828m0 0a5 5 0 01-7.072 0m7.072 0l2.828-2.828"
              />
            </svg>
            You're offline. Changes will sync when connected.
          </span>
        </div>
      )}
      {isSyncing && (
        <div className="bg-primary text-white text-center py-2 text-sm">
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Syncing {pendingCount} change{pendingCount !== 1 ? 's' : ''}...
          </span>
        </div>
      )}
    </div>
  );
}
```

### Step 4: Create Offline Wrapper for Data Operations

Create file: `src/hooks/useOfflineMutation.ts`

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useOfflineSync } from './useOfflineSync';
import { QueuedOperation } from '../utils/offlineQueue';

interface OfflineMutationOptions<TData, TVariables> {
  mutationFn: (variables: TVariables) => Promise<TData>;
  queryKey?: unknown[];
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables) => void;
  offlineConfig: {
    table: string;
    type: 'create' | 'update' | 'delete';
    getQueueData: (variables: TVariables) => Record<string, unknown>;
  };
}

export function useOfflineMutation<TData, TVariables>(
  options: OfflineMutationOptions<TData, TVariables>
) {
  const { queueOperation } = useOfflineSync();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: TVariables) => {
      // Try online first
      return options.mutationFn(variables);
    },
    onSuccess: (data, variables) => {
      // Invalidate relevant queries
      if (options.queryKey) {
        queryClient.invalidateQueries({ queryKey: options.queryKey });
      }
      options.onSuccess?.(data, variables);
    },
    onError: (error, variables) => {
      // Check if it's a network error
      if (error.message === 'Network request failed' || !navigator.onLine) {
        // Queue for later
        queueOperation({
          type: options.offlineConfig.type,
          table: options.offlineConfig.table,
          data: options.offlineConfig.getQueueData(variables),
        });

        // Optimistically update cache
        if (options.queryKey) {
          // Could add optimistic update here
        }

        return;
      }

      options.onError?.(error, variables);
    },
  });
}
```

### Step 5: Add OfflineIndicator to App

```typescript
// src/App.tsx
import { OfflineIndicator } from './components/common/OfflineIndicator';

function MainApp() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <OfflineIndicator />
      <main className="flex-1 pb-20">
        {/* Routes */}
      </main>
    </div>
  );
}
```

### Step 6: Service Worker Update for Offline Caching

Update `vite.config.ts` to enhance PWA caching:

```typescript
VitePWA({
  // ... existing config
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/.*/i,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'supabase-cache',
          networkTimeoutSeconds: 10,
          expiration: {
            maxEntries: 100,
            maxAgeSeconds: 60 * 60, // 1 hour
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /^https:\/\/.*\.supabase\.co\/auth\/.*/i,
        handler: 'NetworkOnly', // Don't cache auth requests
      },
    ],
  },
}),
```

## Acceptance Criteria
- [ ] OfflineQueue utility class created
- [ ] useOfflineSync hook with online/offline detection
- [ ] Queue operations when offline
- [ ] Auto-sync when back online
- [ ] Retry failed operations (max 3 retries)
- [ ] Persist queue across page reloads (localStorage)
- [ ] OfflineIndicator component
- [ ] useOfflineMutation for offline-aware mutations
- [ ] Service worker caching configuration
- [ ] Tests pass for offline queue and sync

## Dependencies
- Requires: task-002 (React Query setup)
- Blocks: task-006 and beyond (all write operations)