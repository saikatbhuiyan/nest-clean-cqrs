import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { CorrelationIdMiddleware } from './middleware/correlation-id.middleware.js';
import { LoggingInterceptor } from './interceptors/logging.interceptor.js';
import { TransformInterceptor } from './interceptors/transform.interceptor.js';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';

@Module({
  providers: [LoggingInterceptor, TransformInterceptor, HttpExceptionFilter],
  exports: [LoggingInterceptor, TransformInterceptor, HttpExceptionFilter],
})
export class SharedInfrastructureModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
