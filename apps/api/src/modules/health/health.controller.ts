/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constants';
import { DatabaseService } from 'src/modules/database/database.service';
import { RedisService } from 'src/modules/redis/redis.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Health')
@Controller('health')
@SkipThrottle()
export class HealthController {
  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  @ResponseMessage(SUCCESS_MESSAGES.common.HEALTH)
  async check() {
    const [database, cache] = await Promise.allSettled([
      this.db.$queryRaw`SELECT 1`,
      this.redis.client.ping(),
    ]);
    return {
      status: database.status === 'fulfilled' && cache.status === 'fulfilled' ? 'ok' : 'degraded',
      database: database.status === 'fulfilled' ? 'up' : 'down',
      redis: cache.status === 'fulfilled' ? 'up' : 'down',
    };
  }
}
