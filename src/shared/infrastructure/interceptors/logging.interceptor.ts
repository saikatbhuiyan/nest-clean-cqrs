import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { getCurrentCorrelationContext } from '../logging/correlation-context.js';
import type { TimedRequest } from '../types/request.types.js';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<TimedRequest>();
    const correlationContext = getCurrentCorrelationContext();
    const startTime = Date.now();
    const { method, url } = request;

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.logger.log({
            msg: `[${method}] ${url} - ${request.res?.statusCode} - ${duration}ms`,
            ...correlationContext,
            method,
            url,
            statusCode: request.res?.statusCode,
            duration,
            type: 'response',
          });
        },
        error: (error: Error) => {
          const duration = Date.now() - startTime;
          this.logger.error({
            msg: `[${method}] ${url} - ERROR - ${duration}ms`,
            ...correlationContext,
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
