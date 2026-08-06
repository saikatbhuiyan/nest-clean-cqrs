import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { Observable, map } from 'rxjs';
import {
  SKIP_RESPONSE_WRAP_KEY,
  RESPONSE_MESSAGE_KEY,
} from '../decorators/response.decorator.js';
import type { CorrelatedRequest } from '../types/request.types.js';
import { ok } from '../dto/api-response.dto.js';
import type { ApiEnvelope } from '../dto/api-response.dto.js';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiEnvelope<T> | T
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiEnvelope<T> | T> {
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_RESPONSE_WRAP_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skip) return next.handle();

    const http = context.switchToHttp();
    const request = http.getRequest<CorrelatedRequest>();
    const response = http.getResponse<Response>();

    const correlationId =
      request.correlationId ??
      (request.headers['x-correlation-id'] as string | undefined) ??
      'unknown';

    const startTime: bigint | undefined = request._startTime;

    const customMessage = this.reflector.getAllAndOverride<string>(
      RESPONSE_MESSAGE_KEY,
      [context.getHandler(), context.getClass()],
    );

    return next.handle().pipe(
      map((data) => {
        if (isAlreadyWrapped(data)) return data as ApiEnvelope<T>;

        const durationMs = startTime
          ? `${(Number(process.hrtime.bigint() - startTime) / 1_000_000).toFixed(1)}ms`
          : undefined;

        return ok(data, {
          correlationId,
          message: customMessage ?? defaultMessage(response.statusCode),
          statusCode: response.statusCode,
          duration: durationMs,
        });
      }),
    );
  }
}

function isAlreadyWrapped(data: unknown): data is ApiEnvelope<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'success' in data &&
    'correlationId' in data &&
    'timestamp' in data
  );
}

function defaultMessage(statusCode: number): string {
  const messages: Record<number, string> = {
    200: 'OK',
    201: 'Created',
    202: 'Accepted',
    204: 'No Content',
  };
  return messages[statusCode] ?? 'OK';
}
