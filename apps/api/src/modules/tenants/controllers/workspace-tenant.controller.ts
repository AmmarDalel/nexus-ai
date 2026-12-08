/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_TENANT_ROUTES as R } from 'src/utils/constants/routes/workspace.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { TransferOwnershipBodyDto } from '../dto/requests/transfer-ownership.dto';
import { UpdateWorkspaceBodyDto } from '../dto/requests/update-workspace.dto';
import { WorkspaceDto } from '../dto/responses/workspace.dto';
import { WorkspaceTenantService } from '../services/workspace-tenant.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Workspace')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
export class WorkspaceTenantController {
  constructor(private readonly tenants: WorkspaceTenantService) {}

  @Get(R.GET.path)
  @HttpCode(R.GET.status)
  @ResponseMessage(R.GET.responseMessage)
  @SwaggerResponse({ ...R.GET, type: WorkspaceDto })
  get(@CurrentUser() user: AuthUser): Promise<WorkspaceDto> {
    return this.tenants.get(user);
  }

  @Patch(R.UPDATE.path)
  @Permissions('workspace:manage')
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: WorkspaceDto })
  update(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateWorkspaceBodyDto,
  ): Promise<WorkspaceDto> {
    return this.tenants.update(user, dto);
  }

  @Post(R.TRANSFER_OWNERSHIP.path)
  @Permissions('workspace:transfer')
  @HttpCode(R.TRANSFER_OWNERSHIP.status)
  @ResponseMessage(R.TRANSFER_OWNERSHIP.responseMessage)
  @SwaggerResponse({ ...R.TRANSFER_OWNERSHIP })
  transfer(@CurrentUser() user: AuthUser, @Body() dto: TransferOwnershipBodyDto): Promise<void> {
    return this.tenants.transferOwnership(user, dto.membershipId);
  }
}
