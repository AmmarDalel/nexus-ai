/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentPlatformAdmin } from 'src/common/decorators/current-user.decorator';
import { PlatformRoute } from 'src/common/decorators/platform-route.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { PLATFORM_AI_PROVIDER_ROUTES as R } from 'src/utils/constants/routes/ai.constant';
import type { PlatformAdminUser } from 'src/utils/interfaces/auth-user.interface';
import { UpdateAiProviderBodyDto } from '../dto/requests/ai.dto';
import { AiProviderDto } from '../dto/responses/ai.dto';
import { PlatformAiProviderService } from '../services/platform-ai-provider.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Platform · AI providers')
@Controller(R.BASE)
@PlatformRoute()
export class PlatformAiProviderController {
  constructor(private readonly providers: PlatformAiProviderService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: AiProviderDto, isArray: true })
  findAll(): Promise<AiProviderDto[]> {
    return this.providers.findAll();
  }

  @Patch(R.UPDATE.path)
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: AiProviderDto })
  update(
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
    @Param('provider') provider: string,
    @Body() dto: UpdateAiProviderBodyDto,
  ): Promise<AiProviderDto> {
    return this.providers.update(admin.adminId, provider, dto);
  }
}
