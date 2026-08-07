import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { LoggingInterceptor } from './shared/infrastructure/interceptors/logging.interceptor.js';
import { TransformInterceptor } from './shared/infrastructure/interceptors/transform.interceptor.js';
import { HttpExceptionFilter } from './shared/infrastructure/filters/http-exception.filter.js';
import { GracefulShutdownService } from './shared/infrastructure/lifecycle/graceful-shutdown.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));
  app.enableCors();
  app.enableShutdownHooks();

  const shutdown = app.get(GracefulShutdownService);
  shutdown.enableForceExitTimeout();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      stopAtFirstError: true,
    }),
  );

  app.useGlobalInterceptors(
    app.get(LoggingInterceptor),
    app.get(TransformInterceptor),
  );

  app.useGlobalFilters(app.get(HttpExceptionFilter));

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
