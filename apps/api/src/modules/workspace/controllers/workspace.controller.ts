/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentClient, CurrentUser } from 'src/common/decorators/current-auth.decorator';
import { RequirePermissions } from 'src/common/decorators/require-permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_ROUTES } from 'src/utils/constants/routes/workspace.constant';
import { WORKSPACE_LOGO_FIELD, WORKSPACE_THROTTLE } from 'src/utils/constants/workspace.constant';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import { UpdateWorkspaceRequestDto } from '../dto/requests/update-workspace.dto';
import { WorkspaceSettingsResponseDto } from '../dto/responses/workspace-settings.dto';
import { LogoUploadInterceptor } from '../interceptors/logo-upload.interceptor';
import { WorkspaceService } from '../services/workspace.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Workspace')
@ApiBearerAuth()
@Controller(WORKSPACE_ROUTES.BASE)
@RequirePermissions('workspace:manage')
export class WorkspaceController {
  constructor(private readonly workspaces: WorkspaceService) {}

  @Get(WORKSPACE_ROUTES.DETAIL.path)
  @ResponseMessage(WORKSPACE_ROUTES.DETAIL.responseMessage)
  @SwaggerResponse({ ...WORKSPACE_ROUTES.DETAIL, type: WorkspaceSettingsResponseDto })
  findSettings(@CurrentUser() auth: WorkspaceAuth): Promise<WorkspaceSettingsResponseDto> {
    return this.workspaces.findSettings(auth);
  }

  @Patch(WORKSPACE_ROUTES.UPDATE.path)
  @ResponseMessage(WORKSPACE_ROUTES.UPDATE.responseMessage)
  @SwaggerResponse({ ...WORKSPACE_ROUTES.UPDATE, type: WorkspaceSettingsResponseDto })
  update(
    @CurrentUser() auth: WorkspaceAuth,
    @Body() dto: UpdateWorkspaceRequestDto,
    @CurrentClient() client: ClientMeta,
  ): Promise<WorkspaceSettingsResponseDto> {
    return this.workspaces.update(auth, dto, client);
  }

  @Put(WORKSPACE_ROUTES.UPDATE_LOGO.path)
  @Throttle(WORKSPACE_THROTTLE.LOGO_UPLOAD)
  @UseInterceptors(LogoUploadInterceptor)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: [WORKSPACE_LOGO_FIELD],
      properties: { [WORKSPACE_LOGO_FIELD]: { type: 'string', format: 'binary' } },
    },
  })
  @ResponseMessage(WORKSPACE_ROUTES.UPDATE_LOGO.responseMessage)
  @SwaggerResponse({ ...WORKSPACE_ROUTES.UPDATE_LOGO, type: WorkspaceSettingsResponseDto })
  updateLogo(
    @CurrentUser() auth: WorkspaceAuth,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentClient() client: ClientMeta,
  ): Promise<WorkspaceSettingsResponseDto> {
    return this.workspaces.updateLogo(auth, file, client);
  }

  @Delete(WORKSPACE_ROUTES.REMOVE_LOGO.path)
  @ResponseMessage(WORKSPACE_ROUTES.REMOVE_LOGO.responseMessage)
  @SwaggerResponse({ ...WORKSPACE_ROUTES.REMOVE_LOGO, type: WorkspaceSettingsResponseDto })
  removeLogo(
    @CurrentUser() auth: WorkspaceAuth,
    @CurrentClient() client: ClientMeta,
  ): Promise<WorkspaceSettingsResponseDto> {
    return this.workspaces.removeLogo(auth, client);
  }
}
