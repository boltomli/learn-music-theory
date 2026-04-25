import { useState, useEffect, useCallback, useRef } from 'react';

const HEALTH_ENDPOINT = 'http://localhost:5000/api/health';
const CHECK_INTERVAL_MS = 30_000; // re-check every 30 seconds
const FETCH_TIMEOUT_MS = 5_000; // 5-second timeout per request

export interface UseBackendResult {
  /** Whether the backend is currently reachable. */
  backendOnline: boolean;
  /** True while the initial health check is in flight. */
  loading: boolean;
  /** Manually trigger a re-check. */
  recheck: () => void;
}

async function fetchHealth(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const res = await fetch(HEALTH_ENDPOINT, {
      signal: controller.signal,
      mode: 'cors',
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return data?.status === 'ok';
    }
    return false;
  } catch {
    // Network error, timeout, or abort — backend is unreachable
    return false;
  }
}

/**
 * Checks /api/health on mount and periodically to detect backend availability.
 * Sets backendOnline to true when the backend responds, false otherwise.
 */
export function useBackend(): UseBackendResult {
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const runCheck = async () => {
      const ok = await fetchHealth();
      if (mountedRef.current) {
        setBackendOnline(ok);
        setLoading(false);
      }
    };

    // Initial check
    runCheck();

    // Periodic re-check
    const intervalId = setInterval(() => {
      runCheck();
    }, CHECK_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      clearInterval(intervalId);
    };
  }, []);

  const recheck = useCallback(() => {
    setLoading(true);
    fetchHealth().then((ok) => {
      setBackendOnline(ok);
      setLoading(false);
    });
  }, []);

  return { backendOnline, loading, recheck };
}

export default useBackend;
