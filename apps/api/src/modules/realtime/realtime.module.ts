import { Global, Module } from '@nestjs/common';
import { InboxGateway } from './inbox.gateway';
import { RealtimeService } from './realtime.service';

@Global()
@Module({ providers: [InboxGateway, RealtimeService], exports: [RealtimeService] })
export class RealtimeModule {}
