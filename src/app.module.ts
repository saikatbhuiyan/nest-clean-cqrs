import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { SharedInfrastructureModule } from './shared/infrastructure/shared-infrastructure.module.js';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        autoLogging: false,
        quietReqLogger: true,
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: true },
              }
            : undefined,
      },
    }),
    SharedInfrastructureModule,
  ],
})
export class AppModule {}
