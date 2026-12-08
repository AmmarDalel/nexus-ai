import { Injectable } from '@nestjs/common';
import { InboxGateway, tenantRoom, userRoom } from './inbox.gateway';

@Injectable()
export class RealtimeService {
  constructor(private readonly gateway: InboxGateway) {}

  toTenant(tenantId: string, event: string, payload: unknown) {
    this.gateway.server?.to(tenantRoom(tenantId)).emit(event, payload);
  }

  toUser(userId: string, event: string, payload: unknown) {
    this.gateway.server?.to(userRoom(userId)).emit(event, payload);
  }
}
