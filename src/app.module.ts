import { Module } from '@nestjs/common';
import { LoggingModule } from './shared/infrastructure/logging/logging.module.js';
import { SharedInfrastructureModule } from './shared/infrastructure/shared-infrastructure.module.js';

@Module({
  imports: [
    LoggingModule.forRoot({ serviceName: 'clean-app' }),
    SharedInfrastructureModule,
  ],
})
export class AppModule {}
