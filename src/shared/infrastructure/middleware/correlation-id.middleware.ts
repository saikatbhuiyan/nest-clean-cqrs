import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Response, NextFunction } from 'express';
import {
  resolveCorrelationContext,
  runWithCorrelationContext,
} from '../logging/correlation-context.js';
import type { CorrelatedRequest } from '../types/request.types.js';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: CorrelatedRequest, res: Response, next: NextFunction): void {
    const context = resolveCorrelationContext(req.headers);

    req.correlationId = context.correlationId;
    req.traceId = context.traceId;
    req._startTime = process.hrtime.bigint();
    req.headers['x-correlation-id'] = context.correlationId;

    res.setHeader('x-correlation-id', context.correlationId);
    res.setHeader('x-trace-id', context.traceId);

    runWithCorrelationContext(context, next);
  }
}
