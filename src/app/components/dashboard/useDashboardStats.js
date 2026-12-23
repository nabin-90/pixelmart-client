"use client";

import { useEffect, useState } from "react";

import { apiGet } from "@/lib/api-client";

/**
 * Fetches one dashboard-statistics endpoint with the nonce/retry
 * pattern used across dashboard pages. Previous data stays visible
 * (dimmed by callers via `isCurrent`) while a refresh is in flight.
 */
export function useDashboardStats(path) {
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  const requestKey = `${path}#${nonce}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(path, { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, data: data ?? null, error: null });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            data: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load statistics.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [path, requestKey]);

  return {
    data: isCurrent ? result.data : null,
    hasPreviousData: result.data !== null,
    error: isCurrent ? result.error : null,
    isLoading: !isCurrent && result.data === null,
    isCurrent,
    retry: () => setNonce((n) => n + 1),
  };
}
