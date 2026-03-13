import { useOfflineSync } from '../../hooks/useOfflineSync';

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