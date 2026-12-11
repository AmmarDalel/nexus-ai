/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from 'src/modules/database/database.service';
import { EXPIRED_CREDENTIALS_RETENTION_DAYS } from 'src/utils/constants/auth.constant';
import { addDays } from 'src/utils/helpers/token.helper';

/* -------------------------------------------------------------------------- */
/*                                    Task                                    */
/* -------------------------------------------------------------------------- */

/** Nightly cleanup: expired credentials and abandoned sign-ups. */
@Injectable()
export class AuthMaintenanceTask {
  private readonly logger = new Logger(AuthMaintenanceTask.name);

  constructor(private readonly db: DatabaseService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async run(): Promise<void> {
    try {
      const expiredBefore = addDays(new Date(), -EXPIRED_CREDENTIALS_RETENTION_DAYS);
      const [sessions, platformSessions, tokens, signUps] = await this.db.$transaction([
        this.db.session.deleteMany({ where: { expiresAt: { lt: expiredBefore } } }),
        this.db.platformSession.deleteMany({ where: { expiresAt: { lt: expiredBefore } } }),
        this.db.oneTimeToken.deleteMany({ where: { expiresAt: { lt: expiredBefore } } }),
        // Useless once expired, and they hold a password hash: deleted without delay.
        this.db.signUpRequest.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
      ]);
      this.logger.log(
        `Purged ${sessions.count + platformSessions.count} sessions, ${tokens.count} tokens, ${signUps.count} abandoned sign-ups`,
      );
    } catch (e) {
      this.logger.error(`Auth maintenance failed: ${(e as Error).message}`);
    }
  }
}
