# Task 003: Toast Notification System

## Requirement Reference
- **Spec**: REQ-006 (Announcements), Error Handling Strategy
- **Plan**: Components Breakdown - Toast System

## Test Specifications (Write First)

```typescript
// tests/components/Toast.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider, useToast } from '../src/providers/ToastProvider';

function TestComponent() {
  const { showToast } = useToast();
  return (
    <div>
      <button onClick={() => showToast({ message: 'Success!', type: 'success' })}>
        Show Success
      </button>
      <button onClick={() => showToast({ message: 'Error!', type: 'error' })}>
        Show Error
      </button>
    </div>
  );
}

describe('Toast System', () => {
  it('should show success toast', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    expect(await screen.findByText('Success!')).toBeInTheDocument();
  });

  it('should show error toast with correct styling', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Error'));
    const toast = await screen.findByText('Error!');
    expect(toast).toBeInTheDocument();
    expect(toast.closest('.toast')).toHaveClass('toast-error');
  });

  it('should auto-dismiss after duration', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    expect(await screen.findByText('Success!')).toBeInTheDocument();

    // Wait for auto-dismiss (default 5 seconds, use shorter for test)
    await waitFor(() => {
      expect(screen.queryByText('Success!')).not.toBeInTheDocument();
    }, { timeout: 6000 });
  });

  it('should allow manual dismissal', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    const toast = await screen.findByText('Success!');
    const closeBtn = toast.closest('.toast')?.querySelector('.toast-close');
    fireEvent.click(closeBtn!);

    await waitFor(() => {
      expect(screen.queryByText('Success!')).not.toBeInTheDocument();
    });
  });

  it('should stack multiple toasts', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));

    expect(await screen.findByText('Success!')).toBeInTheDocument();
    expect(screen.getByText('Error!')).toBeInTheDocument();
  });
});
```

## Implementation Guidance

### Step 1: Create Toast Types

Create file: `src/types/toast.ts`

```typescript
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}
```

### Step 2: Create Toast Context

Create file: `src/providers/ToastProvider.tsx`

```typescript
import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Toast, ToastType } from '../types/toast';

interface ToastContextType {
  toasts: Toast[];
  showToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

let toastId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `toast-${++toastId}`;
    const newToast: Toast = {
      ...toast,
      id,
      duration: toast.duration ?? 5000,
    };

    setToasts((prev) => [...prev, newToast]);

    // Auto-dismiss
    if (newToast.duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, newToast.duration);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  const typeStyles: Record<ToastType, string> = {
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-amber-500 text-white',
    info: 'bg-blue-600 text-white',
  };

  const icons: Record<ToastType, React.ReactNode> = {
    success: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    info: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 max-w-sm w-full px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg animate-slide-up ${typeStyles[toast.type]}`}
        >
          {icons[toast.type]}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => onDismiss(toast.id)}
            className="toast-close p-1 hover:bg-white/20 rounded"
            aria-label="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
```

### Step 3: Add Animation Styles

Add to `src/index.css`:

```css
@keyframes slide-up {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.animate-slide-up {
  animation: slide-up 0.3s ease-out;
}
```

### Step 4: Create Convenience Hooks

Create file: `src/hooks/useToastActions.ts`

```typescript
import { useToast } from '../providers/ToastProvider';

export function useToastActions() {
  const { showToast } = useToast();

  return {
    success: (message: string) => showToast({ message, type: 'success' }),
    error: (message: string) => showToast({ message, type: 'error' }),
    warning: (message: string) => showToast({ message, type: 'warning' }),
    info: (message: string) => showToast({ message, type: 'info' }),
  };
}
```

### Step 5: Update App.tsx

```typescript
// src/App.tsx
import { ToastProvider } from './providers/ToastProvider';

function App() {
  return (
    <AuthProvider>
      <QueryProvider>
        <ToastProvider>
          <TeamProvider>
            <MainApp />
          </TeamProvider>
        </ToastProvider>
      </QueryProvider>
    </AuthProvider>
  );
}
```

### Step 6: Usage Example

```typescript
// In any component
import { useToastActions } from '../hooks/useToastActions';

function MyComponent() {
  const toast = useToastActions();

  const handleSave = async () => {
    try {
      await saveData();
      toast.success('Changes saved successfully!');
    } catch (err) {
      toast.error('Failed to save. Please try again.');
    }
  };
}
```

## Acceptance Criteria
- [ ] ToastProvider created with context
- [ ] useToast hook for programmatic toasts
- [ ] useToastActions convenience hook
- [ ] Four toast types: success, error, warning, info
- [ ] Auto-dismiss with configurable duration
- [ ] Manual dismiss button
- [ ] Stacked toasts support
- [ ] Slide-up animation
- [ ] Mobile-optimized positioning (above bottom nav)
- [ ] Tests pass for all toast functionality

## Dependencies
- Requires: None
- Blocks: All subsequent tasks (used for error handling)