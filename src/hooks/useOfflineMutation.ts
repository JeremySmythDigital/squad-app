import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useOfflineSync } from './useOfflineSync';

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
        return;
      }

      options.onError?.(error, variables);
    },
  });
}
