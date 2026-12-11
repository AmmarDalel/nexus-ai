/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { RedisService } from 'src/modules/redis/redis.service';
import { MAIL_RECIPIENT_QUOTA } from 'src/utils/constants/mail.constant';
import { QUEUES } from 'src/utils/constants/queues.constant';
import { sha256 } from 'src/utils/helpers/token.helper';
import type { MailData, MailTemplateKey } from './templates';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface MailJob {
  to: string;
  template: MailTemplateKey;
  data: unknown;
}

/**
 * Templates subject to the per-recipient quota. Not capped: notices to an account's owner about its
 * own security (password changed) and platform codes (only sent after a valid password).
 */
const RECIPIENT_CAPPED_TEMPLATES: ReadonlySet<MailTemplateKey> = new Set([
  'verifyEmail',
  'accountExists',
  'resetPassword',
  'invitation',
]);

/** Fire-and-forget: sending goes through the "mail" queue, so an SMTP outage never fails the request. */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    @InjectQueue(QUEUES.MAIL) private readonly queue: Queue<MailJob>,
    private readonly redis: RedisService,
  ) {}

  /**
   * An email over the recipient quota is dropped silently: callers answer the same either way, so
   * the quota reveals nothing about the address.
   */
  async send<K extends MailTemplateKey>(to: string, template: K, data: MailData<K>): Promise<void> {
    try {
      if (RECIPIENT_CAPPED_TEMPLATES.has(template) && !(await this.withinRecipientQuota(to))) {
        this.logger.warn(`Email "${String(template)}" dropped: recipient quota reached`);
        return;
      }
      // Emails carry single-use links and codes: never keep them in Redis once sent.
      await this.queue.add(
        template,
        { to, template, data },
        { removeOnComplete: true, removeOnFail: { age: 24 * 3600 } },
      );
    } catch (e) {
      this.logger.warn(`Email "${String(template)}" not queued: ${(e as Error).message}`);
    }
  }

  /** Fixed window per recipient. The address is hashed: no personal data in Redis keys. */
  private async withinRecipientQuota(to: string): Promise<boolean> {
    const key = `mail:recipient-quota:${sha256(to.toLowerCase())}`;
    const [[, sent]] = (await this.redis.client
      .multi()
      .incr(key)
      .expire(key, MAIL_RECIPIENT_QUOTA.windowSeconds, 'NX')
      .exec()) as [[Error | null, number]];
    return sent <= MAIL_RECIPIENT_QUOTA.limit;
  }
}
