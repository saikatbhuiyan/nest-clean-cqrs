import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, map } from 'rxjs';
import { CORRELATION_ID_HEADER } from '../middleware/correlation-id.middleware.js';
import type { ApiSuccessResponse } from '../dto/api-response.dto.js';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiSuccessResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    const correlationId = request.headers[CORRELATION_ID_HEADER] as
      string | undefined;

    return next.handle().pipe(
      map((data) => ({
        success: true as const,
        data,
        meta: {
          correlationId,
          timestamp: new Date().toISOString(),
          path: request.url,
        },
      })),
    );
  }
}
