/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from 'src/modules/database/database.service';

/* -------------------------------------------------------------------------- */
/*                                    Task                                    */
/* -------------------------------------------------------------------------- */

/** Chaque heure : les essais arrivés à échéance passent en PAST_DUE. */
@Injectable()
export class TrialExpirationTask {
  private readonly logger = new Logger(TrialExpirationTask.name);

  constructor(private readonly db: DatabaseService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async run() {
    try {
      const { count } = await this.db.tenant.updateMany({
        where: { status: 'TRIAL', trialEndsAt: { lt: new Date() } },
        data: { status: 'PAST_DUE' },
      });
      if (count) this.logger.log(`${count} essai(s) expiré(s)`);
    } catch (e) {
      this.logger.warn(`Expiration des essais échouée : ${(e as Error).message}`);
    }
  }
}
