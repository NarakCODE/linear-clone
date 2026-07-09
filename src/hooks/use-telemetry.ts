"use client";

import { useCallback } from "react";

import { logError, logEvent } from "@/lib/tempo/telemetry";

export function useTelemetry(scope?: string) {
  const track = useCallback(
    (name: string, properties?: Record<string, unknown>) => {
      logEvent(name, {
        ...properties,
        scope,
      });
    },
    [scope],
  );

  const trackError = useCallback(
    (error: unknown, properties?: Record<string, unknown>) => {
      logError(error, {
        ...properties,
        scope,
      });
    },
    [scope],
  );

  return {
    track,
    trackError,
  };
}
