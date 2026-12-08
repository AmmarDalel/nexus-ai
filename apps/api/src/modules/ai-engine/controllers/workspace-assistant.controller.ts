/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_ASSISTANT_ROUTES as R } from 'src/utils/constants/routes/ai.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { UpdateAssistantBodyDto } from '../dto/requests/ai.dto';
import { AssistantDto } from '../dto/responses/ai.dto';
import { AssistantService } from '../services/assistant.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('AI assistant')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('ai:configure')
export class WorkspaceAssistantController {
  constructor(private readonly assistant: AssistantService) {}

  @Get(R.GET.path)
  @HttpCode(R.GET.status)
  @ResponseMessage(R.GET.responseMessage)
  @SwaggerResponse({ ...R.GET, type: AssistantDto })
  get(@CurrentUser() user: AuthUser): Promise<AssistantDto> {
    return this.assistant.get(user);
  }

  @Patch(R.UPDATE.path)
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: AssistantDto })
  update(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateAssistantBodyDto,
  ): Promise<AssistantDto> {
    return this.assistant.update(user, dto);
  }
}
