import type { Request } from 'express';

export interface CorrelatedRequest extends Request {
  correlationId: string;
  traceId: string;
  _startTime: bigint;
}

export type TimedRequest = CorrelatedRequest;
