/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CONFIGS } from 'src/modules/config';
import { validateEnv } from 'src/modules/config/env.validation';

// Socle
import { AuditModule } from 'src/modules/audit/audit.module';
import { CryptoModule } from 'src/modules/crypto/crypto.module';
import { DatabaseModule } from 'src/modules/database/database.module';
import { HealthModule } from 'src/modules/health/health.module';
import { MailModule } from 'src/modules/mail/mail.module';
import { QueueModule } from 'src/modules/queue/queue.module';
import { RealtimeModule } from 'src/modules/realtime/realtime.module';
import { RedisModule } from 'src/modules/redis/redis.module';
import { StorageModule } from 'src/modules/storage/storage.module';

// Domaines métier
import { AIEngineModule } from 'src/modules/ai-engine/ai-engine.module';
import { AnalyticsModule } from 'src/modules/analytics/analytics.module';
import { AuthModule } from 'src/modules/auth/auth.module';
import { AutomationModule } from 'src/modules/automation/automation.module';
import { ChannelsModule } from 'src/modules/channels/channels.module';
import { ContactsModule } from 'src/modules/contacts/contacts.module';
import { ConversationsModule } from 'src/modules/conversations/conversations.module';
import { IntegrationsModule } from 'src/modules/integrations/integrations.module';
import { KnowledgeBaseModule } from 'src/modules/knowledge-base/knowledge-base.module';
import { MessagesModule } from 'src/modules/messages/messages.module';
import { NotificationsModule } from 'src/modules/notifications/notifications.module';
import { TenantsModule } from 'src/modules/tenants/tenants.module';
import { UsersModule } from 'src/modules/users/users.module';
import { WebhooksModule } from 'src/modules/webhooks/webhooks.module';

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
    // Limite large pour toute l'API ; les routes sensibles (auth, widget) la resserrent avec @Throttle.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),

    DatabaseModule,
    RedisModule,
    QueueModule,
    CryptoModule,
    MailModule,
    StorageModule,
    AuditModule,
    RealtimeModule,
    HealthModule,

    AuthModule,
    TenantsModule,
    UsersModule,
    IntegrationsModule,
    ChannelsModule,
    WebhooksModule,
    ContactsModule,
    ConversationsModule,
    MessagesModule,
    AIEngineModule,
    KnowledgeBaseModule,
    AutomationModule,
    AnalyticsModule,
    NotificationsModule,
  ],
  providers: [
    // Ordre important : limite de débit, puis authentification, puis permissions.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
