/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_AUTOMATION_ROUTES as R } from 'src/utils/constants/routes/automation.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { CreateWorkflowBodyDto, UpdateWorkflowBodyDto } from '../dto/requests/workflow.dto';
import { ExecutionDto, WorkflowDto } from '../dto/responses/workflow.dto';
import { AutomationService } from '../services/automation.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Automations')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('automations:manage')
export class WorkspaceAutomationController {
  constructor(private readonly automations: AutomationService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: WorkflowDto, isArray: true })
  findAll(@CurrentUser() user: AuthUser): Promise<WorkflowDto[]> {
    return this.automations.findAll(user);
  }

  @Post(R.CREATE.path)
  @HttpCode(R.CREATE.status)
  @ResponseMessage(R.CREATE.responseMessage)
  @SwaggerResponse({ ...R.CREATE, type: WorkflowDto })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateWorkflowBodyDto): Promise<WorkflowDto> {
    return this.automations.create(user, dto);
  }

  @Patch(R.UPDATE.path)
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: WorkflowDto })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateWorkflowBodyDto,
  ): Promise<WorkflowDto> {
    return this.automations.update(user, id, dto);
  }

  @Delete(R.REMOVE.path)
  @HttpCode(R.REMOVE.status)
  @ResponseMessage(R.REMOVE.responseMessage)
  @SwaggerResponse({ ...R.REMOVE })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.automations.remove(user, id);
  }

  @Get(R.EXECUTIONS.path)
  @HttpCode(R.EXECUTIONS.status)
  @ResponseMessage(R.EXECUTIONS.responseMessage)
  @SwaggerResponse({ ...R.EXECUTIONS, type: ExecutionDto, isArray: true })
  executions(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<ExecutionDto[]> {
    return this.automations.executions(user, id);
  }
}
