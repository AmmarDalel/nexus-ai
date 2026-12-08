/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from 'src/modules/database/database.service';
import { addDays } from 'src/utils/helpers/crypto.helper';

/* -------------------------------------------------------------------------- */
/*                                    Task                                    */
/* -------------------------------------------------------------------------- */

/** Purge nocturne des jetons expirés. Ne fait jamais tomber l'application. */
@Injectable()
export class AuthTokensCleanupTask {
  private readonly logger = new Logger(AuthTokensCleanupTask.name);

  constructor(private readonly db: DatabaseService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async run() {
    try {
      const now = new Date();
      const [tokens, refresh] = await this.db.$transaction([
        this.db.authToken.deleteMany({ where: { expiresAt: { lt: addDays(now, -7) } } }),
        this.db.refreshToken.deleteMany({ where: { expiresAt: { lt: now } } }),
      ]);
      this.logger.log(`Purge : ${tokens.count} jetons, ${refresh.count} refresh tokens`);
    } catch (e) {
      this.logger.warn(`Purge échouée : ${(e as Error).message}`);
    }
  }
}
