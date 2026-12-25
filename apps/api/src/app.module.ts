/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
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
import { RedisThrottlerStorage } from 'src/modules/redis/redis-throttler.storage';
import { RedisService } from 'src/modules/redis/redis.service';
import { StorageModule } from 'src/modules/storage/storage.module';

// Business modules
import { AuditModule } from 'src/modules/audit/audit.module';
import { AuthModule } from 'src/modules/auth/auth.module';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { MembersModule } from 'src/modules/members/members.module';
import { WorkspaceModule } from 'src/modules/workspace/workspace.module';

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
    // Generous limit for the whole API; sensitive routes tighten it with @Throttle. Counters live in
    // Redis: shared by every instance and kept across restarts.
    ThrottlerModule.forRootAsync({
      inject: [RedisService],
      useFactory: (redis: RedisService) => ({
        throttlers: [{ ttl: 60_000, limit: 300 }],
        storage: new RedisThrottlerStorage(redis),
      }),
    }),

    DatabaseModule,
    RedisModule,
    QueueModule,
    CryptoModule,
    MailModule,
    StorageModule,
    RealtimeModule,
    HealthModule,
    AuditModule,

    AuthModule,
    MembersModule,
    WorkspaceModule,
  ],
  // Order matters: rate limit, then identity (secure by default), then permissions.
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
