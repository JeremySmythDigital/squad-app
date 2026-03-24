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

export const QUEUE_KEY = 'squad_offline_queue';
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

  getFailed(): QueuedOperation[] {
    return this.queue.filter((op) => op.status === 'failed');
  }

  resetFailed(): void {
    this.queue = this.queue.map((op) =>
      op.status === 'failed'
        ? {
            ...op,
            status: 'pending',
            retryCount: 0,
            error: undefined,
          }
        : op
    );
    this.save();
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
