/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_COPILOT_ROUTES as R } from 'src/utils/constants/routes/conversation.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { CopilotBodyDto } from '../dto/requests/ai.dto';
import { CopilotResultDto } from '../dto/responses/ai.dto';
import { CopilotService } from '../services/copilot.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Copilot')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('copilot:use')
@Throttle({ default: { ttl: 60_000, limit: 30 } })
export class WorkspaceCopilotController {
  constructor(private readonly copilot: CopilotService) {}

  @Post(R.RUN.path)
  @HttpCode(R.RUN.status)
  @ResponseMessage(R.RUN.responseMessage)
  @SwaggerResponse({ ...R.RUN, type: CopilotResultDto })
  run(
    @CurrentUser() user: AuthUser,
    @Param('conversationId') conversationId: string,
    @Body() dto: CopilotBodyDto,
  ): Promise<CopilotResultDto> {
    return this.copilot.run(user, conversationId, dto);
  }
}
