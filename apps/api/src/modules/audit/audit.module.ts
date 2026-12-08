import { Global, Module } from '@nestjs/common';
import { PlatformAuditController } from './controllers/platform-audit.controller';
import { AuditService } from './services/audit.service';

@Global()
@Module({
  controllers: [PlatformAuditController],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
