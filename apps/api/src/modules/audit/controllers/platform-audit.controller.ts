/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Controller, Get, HttpCode, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PlatformRoute } from 'src/common/decorators/platform-route.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { PLATFORM_AUDIT_ROUTES } from 'src/utils/constants/routes/audit.constant';
import { GetAuditLogsQueryDto } from '../dto/requests/get-audit-logs.dto';
import { AuditService } from '../services/audit.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Platform · Audit')
@Controller(PLATFORM_AUDIT_ROUTES.BASE)
@PlatformRoute()
export class PlatformAuditController {
  constructor(private readonly audit: AuditService) {}

  @Get(PLATFORM_AUDIT_ROUTES.FIND_ALL.path)
  @HttpCode(PLATFORM_AUDIT_ROUTES.FIND_ALL.status)
  @ResponseMessage(PLATFORM_AUDIT_ROUTES.FIND_ALL.responseMessage)
  @SwaggerResponse(PLATFORM_AUDIT_ROUTES.FIND_ALL)
  findAll(@Query() query: GetAuditLogsQueryDto) {
    return this.audit.findAll(query);
  }
}
