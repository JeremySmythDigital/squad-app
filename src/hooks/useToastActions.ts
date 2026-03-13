import { useToast } from './useToast';

export function useToastActions() {
  const { showToast } = useToast();

  return {
    success: (message: string) => showToast({ message, type: 'success' }),
    error: (message: string) => showToast({ message, type: 'error' }),
    warning: (message: string) => showToast({ message, type: 'warning' }),
    info: (message: string) => showToast({ message, type: 'info' }),
  };
}
