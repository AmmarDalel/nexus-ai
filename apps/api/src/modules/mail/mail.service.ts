/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { QUEUES } from 'src/utils/constants/queues.constant';
import type { MailData, MailTemplateKey } from './templates';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface MailJob {
  to: string;
  template: MailTemplateKey;
  data: unknown;
}

/** Fire-and-forget: sending goes through the "mail" queue, so an SMTP outage never fails the request. */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@InjectQueue(QUEUES.MAIL) private readonly queue: Queue<MailJob>) {}

  async send<K extends MailTemplateKey>(to: string, template: K, data: MailData<K>): Promise<void> {
    try {
      await this.queue.add(template, { to, template, data });
    } catch (e) {
      this.logger.warn(`Email "${String(template)}" not queued: ${(e as Error).message}`);
    }
  }
}
