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

/** Fire-and-forget : l'envoi passe par la file « mail », une panne SMTP ne fait jamais échouer la requête. */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@InjectQueue(QUEUES.MAIL) private readonly queue: Queue<MailJob>) {}

  async send<K extends MailTemplateKey>(to: string, template: K, data: MailData<K>): Promise<void> {
    try {
      await this.queue.add(template, { to, template, data });
    } catch (e) {
      this.logger.warn(`Email « ${template} » non mis en file : ${(e as Error).message}`);
    }
  }
}
