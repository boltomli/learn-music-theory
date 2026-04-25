import { createContext, useContext, type ReactNode } from 'react';
import { useBackend, type UseBackendResult } from '../hooks/useBackend';

const BackendContext = createContext<UseBackendResult>({
  backendOnline: false,
  loading: true,
  recheck: () => {},
});

export function BackendProvider({ children }: { children: ReactNode }) {
  const backend = useBackend();
  return (
    <BackendContext.Provider value={backend}>
      {children}
    </BackendContext.Provider>
  );
}

/**
 * Access the backend availability state from any component.
 *
 * Usage:
 *   const { backendOnline, loading, recheck } = useBackendStatus();
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useBackendStatus(): UseBackendResult {
  return useContext(BackendContext);
}

export default BackendContext;
