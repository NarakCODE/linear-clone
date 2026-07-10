export type TelemetryEvent = {
  name: string;
  properties?: Record<string, unknown>;
  timestamp: string;
};

type LogLevel = "debug" | "error" | "info" | "warn";

function emit(level: LogLevel, event: TelemetryEvent) {
  if (process.env.NODE_ENV === "production" && level === "debug") {
    return;
  }

  const payload = {
    ...event,
    source: "tempo-web",
  };

  if (level === "error") {
    console.error("[tempo]", payload);
    return;
  }

  if (level === "warn") {
    console.warn("[tempo]", payload);
    return;
  }

  console.info("[tempo]", payload);
}

export function logEvent(name: string, properties?: Record<string, unknown>) {
  emit("info", {
    name,
    properties,
    timestamp: new Date().toISOString(),
  });
}

export function logError(error: unknown, properties?: Record<string, unknown>) {
  const normalizedError =
    error instanceof Error
      ? {
          message: error.message,
          name: error.name,
          stack: error.stack,
        }
      : {
          message: String(error),
        };

  emit("error", {
    name: "error",
    properties: {
      ...properties,
      error: normalizedError,
    },
    timestamp: new Date().toISOString(),
  });
}

export function logApiFailure(
  path: string,
  error: { code: string; message: string; requestId: string; status: number },
) {
  logError(error, {
    code: error.code,
    path,
    requestId: error.requestId,
    status: error.status,
  });
}
