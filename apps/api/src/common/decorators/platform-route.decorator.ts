/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PlatformJwtAuthGuard } from 'src/common/guards/platform-jwt-auth.guard';

/* -------------------------------------------------------------------------- */
/*                                 Decorator                                  */
/* -------------------------------------------------------------------------- */

export const IS_PLATFORM_KEY = 'isPlatform';

/**
 * Route de la console Nexus AI : le JwtAuthGuard global (espaces clients) s'efface
 * au profit de PlatformJwtAuthGuard, avec un secret distinct.
 */
export const PlatformRoute = () =>
  applyDecorators(
    SetMetadata(IS_PLATFORM_KEY, true),
    UseGuards(PlatformJwtAuthGuard),
    ApiBearerAuth('platform'),
  );
