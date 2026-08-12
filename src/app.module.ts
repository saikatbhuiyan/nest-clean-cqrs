import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DrizzleModule } from './shared/infrastructure/drizzle/drizzle.module.js';
import { MongoModule } from './shared/infrastructure/mongo/mongo.module.js';
import { LoggingModule } from './shared/infrastructure/logging/logging.module.js';
import { SharedInfrastructureModule } from './shared/infrastructure/shared-infrastructure.module.js';

@Module({
  imports: [
    LoggingModule.forRoot({ serviceName: 'clean-app' }),
    SharedInfrastructureModule,
    ConfigModule.forRoot({ isGlobal: true }),
    MongoModule,
    DrizzleModule,
  ],
})
export class AppModule {}
