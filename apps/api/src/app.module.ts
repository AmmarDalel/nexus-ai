/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CONFIGS } from 'src/modules/config';
import { validateEnv } from 'src/modules/config/env.validation';

// Infrastructure modules (business modules go below this block)
import { CryptoModule } from 'src/modules/crypto/crypto.module';
import { DatabaseModule } from 'src/modules/database/database.module';
import { HealthModule } from 'src/modules/health/health.module';
import { MailModule } from 'src/modules/mail/mail.module';
import { QueueModule } from 'src/modules/queue/queue.module';
import { RealtimeModule } from 'src/modules/realtime/realtime.module';
import { RedisModule } from 'src/modules/redis/redis.module';
import { StorageModule } from 'src/modules/storage/storage.module';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: `.env.${process.env.NODE_ENV ?? 'development'}`,
      load: CONFIGS,
      validate: validateEnv,
    }),
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    // Generous limit for the whole API; sensitive routes tighten it with @Throttle.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),

    DatabaseModule,
    RedisModule,
    QueueModule,
    CryptoModule,
    MailModule,
    StorageModule,
    RealtimeModule,
    HealthModule,

    // Business modules: tenants, users, channels, conversations, ai-engine…
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
