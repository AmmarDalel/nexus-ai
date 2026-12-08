/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentPlatformAdmin } from 'src/common/decorators/current-user.decorator';
import { PlatformRoute } from 'src/common/decorators/platform-route.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { PLATFORM_TENANT_ROUTES as R } from 'src/utils/constants/routes/workspace.constant';
import type { PlatformAdminUser } from 'src/utils/interfaces/auth-user.interface';
import {
  ChangePlanBodyDto,
  CreateWorkspaceBodyDto,
  DeactivateWorkspaceBodyDto,
  ExceptionalAccessBodyDto,
  GetPlatformWorkspacesQueryDto,
  SuspendWorkspaceBodyDto,
} from '../dto/requests/platform-workspace.dto';
import {
  GetPlatformWorkspacesResponseDto,
  PlatformWorkspaceDetailDto,
  PlatformWorkspaceItemDto,
} from '../dto/responses/workspace.dto';
import { PlatformTenantService } from '../services/platform-tenant.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Platform · Workspaces')
@Controller(R.BASE)
@PlatformRoute()
export class PlatformTenantController {
  constructor(private readonly tenants: PlatformTenantService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: GetPlatformWorkspacesResponseDto })
  findAll(@Query() query: GetPlatformWorkspacesQueryDto) {
    return this.tenants.findAll(query);
  }

  @Get(R.FIND_ONE.path)
  @HttpCode(R.FIND_ONE.status)
  @ResponseMessage(R.FIND_ONE.responseMessage)
  @SwaggerResponse({ ...R.FIND_ONE, type: PlatformWorkspaceDetailDto })
  findOne(@Param('id') id: string): Promise<PlatformWorkspaceDetailDto> {
    return this.tenants.findOne(id);
  }

  @Post(R.CREATE.path)
  @HttpCode(R.CREATE.status)
  @ResponseMessage(R.CREATE.responseMessage)
  @SwaggerResponse({ ...R.CREATE, type: PlatformWorkspaceItemDto })
  create(
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
    @Body() dto: CreateWorkspaceBodyDto,
  ): Promise<PlatformWorkspaceItemDto> {
    return this.tenants.create(admin.adminId, dto);
  }

  @Patch(R.CHANGE_PLAN.path)
  @HttpCode(R.CHANGE_PLAN.status)
  @ResponseMessage(R.CHANGE_PLAN.responseMessage)
  @SwaggerResponse({ ...R.CHANGE_PLAN, type: PlatformWorkspaceDetailDto })
  changePlan(
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
    @Param('id') id: string,
    @Body() dto: ChangePlanBodyDto,
  ) {
    return this.tenants.changePlan(admin.adminId, id, dto);
  }

  @Post(R.SUSPEND.path)
  @HttpCode(R.SUSPEND.status)
  @ResponseMessage(R.SUSPEND.responseMessage)
  @SwaggerResponse({ ...R.SUSPEND, type: PlatformWorkspaceDetailDto })
  suspend(
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
    @Param('id') id: string,
    @Body() dto: SuspendWorkspaceBodyDto,
  ) {
    return this.tenants.suspend(admin.adminId, id, dto);
  }

  @Post(R.REACTIVATE.path)
  @HttpCode(R.REACTIVATE.status)
  @ResponseMessage(R.REACTIVATE.responseMessage)
  @SwaggerResponse({ ...R.REACTIVATE, type: PlatformWorkspaceDetailDto })
  reactivate(@CurrentPlatformAdmin() admin: PlatformAdminUser, @Param('id') id: string) {
    return this.tenants.reactivate(admin.adminId, id);
  }

  @Post(R.DEACTIVATE.path)
  @HttpCode(R.DEACTIVATE.status)
  @ResponseMessage(R.DEACTIVATE.responseMessage)
  @SwaggerResponse({ ...R.DEACTIVATE, type: PlatformWorkspaceDetailDto })
  deactivate(
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
    @Param('id') id: string,
    @Body() dto: DeactivateWorkspaceBodyDto,
  ) {
    return this.tenants.deactivate(admin.adminId, id, dto);
  }

  @Post(R.EXCEPTIONAL_ACCESS.path)
  @HttpCode(R.EXCEPTIONAL_ACCESS.status)
  @ResponseMessage(R.EXCEPTIONAL_ACCESS.responseMessage)
  @SwaggerResponse({ ...R.EXCEPTIONAL_ACCESS })
  exceptionalAccess(
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
    @Param('id') id: string,
    @Body() dto: ExceptionalAccessBodyDto,
  ) {
    return this.tenants.grantExceptionalAccess(admin.adminId, id, dto);
  }
}
