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
  const { onSync, onSyncComplete, onSyncError } = options;

  const updateCounts = useCallback(() => {
    const all = queue.getAll();
    setPendingCount(all.filter((op) => op.status === 'pending').length);
    setFailedCount(all.filter((op) => op.status === 'failed').length);
  }, [queue]);

  const executeNow = useCallback(
    async (
      operation: Omit<QueuedOperation, 'id' | 'timestamp' | 'status' | 'retryCount'>
    ): Promise<void> => {
      if (!onSync) return;

      try {
        await onSync({
          ...operation,
          id: 'temp',
          timestamp: Date.now(),
        } as QueuedOperation);
        onSyncComplete?.();
      } catch (error) {
        onSyncError?.(error as Error);
        throw error;
      }
    },
    [onSync, onSyncComplete, onSyncError]
  );

  const sync = useCallback(async () => {
    if (isSyncing || !isOnline) return;

    const pending = queue.getPending();
    if (pending.length === 0) return;

    setIsSyncing(true);
    toast.info(`Syncing ${pending.length} change${pending.length !== 1 ? 's' : ''}...`);

    try {
      for (const operation of pending) {
        try {
          queue.markSyncing(operation.id);

          if (onSync) {
            await onSync(operation);
          }

          queue.markCompleted(operation.id);
        } catch (error) {
          queue.markFailed(operation.id, (error as Error).message);
        }
      }

      updateCounts();

      const failed = queue.getFailed();
      if (failed.length > 0) {
        toast.error(
          `${failed.length} change${failed.length !== 1 ? 's' : ''} failed to sync. Will retry later.`
        );
      } else {
        toast.success('All changes synced!');
        onSyncComplete?.();
      }
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, onSync, onSyncComplete, queue, toast, updateCounts]);

  useEffect(() => {
    updateCounts();

    const handleOnline = () => {
      setIsOnline(true);
      if (queue.getPending().length > 0) {
        void sync();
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
  }, [queue, sync, updateCounts]);

  const queueOperation = useCallback(
    (operation: Omit<QueuedOperation, 'id' | 'timestamp' | 'status' | 'retryCount'>): Promise<void> => {
      if (isOnline) {
        return executeNow(operation);
      }

      queue.add({
        ...operation,
        timestamp: Date.now(),
      });
      updateCounts();
      toast.info('Changes saved offline. Will sync when connected.');
      return Promise.resolve();
    },
    [executeNow, isOnline, queue, toast, updateCounts]
  );

  const retryFailed = useCallback(async () => {
    queue.resetFailed();
    updateCounts();
    await sync();
  }, [queue, sync, updateCounts]);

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
