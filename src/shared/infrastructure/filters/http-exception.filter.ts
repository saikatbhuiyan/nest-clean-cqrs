import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Logger } from '@nestjs/common';
import type { Response } from 'express';
import { fail, type ApiErrorEnvelope } from '../dto/api-response.dto.js';
import { getCurrentCorrelationContext } from '../logging/correlation-context.js';
import type { TimedRequest } from '../types/request.types.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<TimedRequest>();
    const correlationContext = getCurrentCorrelationContext();
    const correlationId =
      correlationContext?.correlationId ??
      (request.headers['x-correlation-id'] as string | undefined) ??
      'unknown';

    let status: number;
    let errorCode: string;
    let message: string;
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      errorCode = HttpStatus[status]?.toLowerCase() ?? 'unknown_error';

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const resp = exceptionResponse as Record<string, unknown>;
        message = (resp.message as string) ?? exception.message;
        if (Array.isArray(resp.message)) {
          details = resp.message;
          message = 'Validation failed';
          errorCode = 'validation_error';
        }
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = 'internal_server_error';
      message = 'An unexpected error occurred';

      this.logger.error({
        msg: `Unhandled exception: ${exception.message}`,
        ...correlationContext,
        error: exception.message,
        stack: exception.stack,
        path: request.url,
        method: request.method,
      });
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = 'internal_server_error';
      message = 'An unexpected error occurred';
    }

    if (status >= 500) {
      this.logger.error({
        msg: `[${status}] ${request.method} ${request.url} - ${message}`,
        ...correlationContext,
        statusCode: status,
        errorCode,
        errorMessage: message,
        path: request.url,
        method: request.method,
      });
    }

    const body: ApiErrorEnvelope = fail(
      {
        code: errorCode,
        message,
        ...(details !== undefined ? { details } : {}),
      },
      { correlationId, path: request.url },
    );

    response.status(status).json(body);
  }
}
