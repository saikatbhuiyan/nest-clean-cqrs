export interface ApiEnvelope<T = unknown> {
  success: true;
  data: T;
  correlationId: string;
  timestamp: string;
  message: string;
  statusCode: number;
  duration?: string;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
    [key: string]: unknown;
  };
  correlationId: string;
  timestamp: string;
  path: string;
}

export function ok<T>(
  data: T,
  meta: {
    correlationId: string;
    message: string;
    statusCode: number;
    duration?: string;
  },
): ApiEnvelope<T> {
  return {
    success: true,
    data,
    correlationId: meta.correlationId,
    timestamp: new Date().toISOString(),
    message: meta.message,
    statusCode: meta.statusCode,
    ...(meta.duration ? { duration: meta.duration } : {}),
  };
}

export function fail(
  error: { code: string; message: string; details?: unknown },
  meta: { correlationId: string; path: string },
): ApiErrorEnvelope {
  return {
    success: false,
    error,
    correlationId: meta.correlationId,
    timestamp: new Date().toISOString(),
    path: meta.path,
  };
}
