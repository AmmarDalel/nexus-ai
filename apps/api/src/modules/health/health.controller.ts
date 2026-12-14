/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from 'src/common/decorators/auth.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { DatabaseService } from 'src/modules/database/database.service';
import { RedisService } from 'src/modules/redis/redis.service';
import { HEALTH_ROUTES } from 'src/utils/constants/routes/health.constant';
import { type DependencyStatus, HealthResponseDto } from './dto/responses/health.dto';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Health')
@Controller(HEALTH_ROUTES.BASE)
@SkipThrottle()
@Public()
export class HealthController {
  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
  ) {}

  @Get(HEALTH_ROUTES.CHECK.path)
  @ResponseMessage(HEALTH_ROUTES.CHECK.responseMessage)
  @SwaggerResponse({
    ...HEALTH_ROUTES.CHECK,
    type: HealthResponseDto,
  })
  async check(): Promise<HealthResponseDto> {
    const [database, cache] = await Promise.allSettled([
      this.db.$queryRaw`SELECT 1`,
      this.redis.client.ping(),
    ]);
    const isUp = (result: PromiseSettledResult<unknown>): DependencyStatus =>
      result.status === 'fulfilled' ? 'up' : 'down';

    return {
      status: database.status === 'fulfilled' && cache.status === 'fulfilled' ? 'ok' : 'degraded',
      database: isUp(database),
      redis: isUp(cache),
    };
  }
}
