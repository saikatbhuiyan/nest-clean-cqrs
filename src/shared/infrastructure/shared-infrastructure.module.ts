import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { CorrelationIdMiddleware } from './middleware/correlation-id.middleware.js';
import { LoggingInterceptor } from './interceptors/logging.interceptor.js';
import { TransformInterceptor } from './interceptors/transform.interceptor.js';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';
import { GracefulShutdownService } from './lifecycle/graceful-shutdown.service.js';

@Module({
  providers: [
    LoggingInterceptor,
    TransformInterceptor,
    HttpExceptionFilter,
    GracefulShutdownService,
  ],
  exports: [
    LoggingInterceptor,
    TransformInterceptor,
    HttpExceptionFilter,
    GracefulShutdownService,
  ],
})
export class SharedInfrastructureModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
