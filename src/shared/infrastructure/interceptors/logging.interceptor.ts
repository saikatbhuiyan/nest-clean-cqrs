import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { CORRELATION_ID_HEADER } from '../middleware/correlation-id.middleware.js';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const correlationId = request.headers[CORRELATION_ID_HEADER] as
      string | undefined;
    const now = Date.now();
    const { method, url } = request;

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - now;
          this.logger.log({
            msg: `[${method}] ${url} - ${response.statusCode} - ${duration}ms`,
            correlationId,
            method,
            url,
            statusCode: response.statusCode,
            duration,
            type: 'response',
          });
        },
        error: (error: Error) => {
          const duration = Date.now() - now;
          this.logger.error({
            msg: `[${method}] ${url} - ERROR - ${duration}ms`,
            correlationId,
            method,
            url,
            error: error.message,
            stack: error.stack,
            duration,
            type: 'error',
          });
        },
      }),
    );
  }
}
