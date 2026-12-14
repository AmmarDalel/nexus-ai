import { Module } from '@nestjs/common';
import { AuthModule } from 'src/modules/auth/auth.module';
import { InboxGateway } from './inbox.gateway';

@Module({ imports: [AuthModule], providers: [InboxGateway] })
export class RealtimeModule {}
