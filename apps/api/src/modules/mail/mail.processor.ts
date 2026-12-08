/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Job } from 'bullmq';
import { createTransport, type Transporter } from 'nodemailer';
import { QUEUES } from 'src/utils/constants/queues.constant';
import type { MailJob } from './mail.service';
import { MAIL_TEMPLATES } from './templates';

/* -------------------------------------------------------------------------- */
/*                                 Processor                                  */
/* -------------------------------------------------------------------------- */

@Processor(QUEUES.MAIL)
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name);
  private readonly transport: Transporter;
  private readonly from: string;

  constructor(config: ConfigService) {
    super();
    const user = config.get<string>('mail.user');
    this.from = config.getOrThrow<string>('mail.from');
    this.transport = createTransport({
      host: config.getOrThrow<string>('mail.host'),
      port: config.getOrThrow<number>('mail.port'),
      auth: user ? { user, pass: config.get<string>('mail.pass') } : undefined,
    });
  }

  async process(job: Job<MailJob>) {
    const render = MAIL_TEMPLATES[job.data.template] as (d: unknown) => {
      subject: string;
      html: string;
    };
    const { subject, html } = render(job.data.data);
    await this.transport.sendMail({ from: this.from, to: job.data.to, subject, html });
    this.logger.debug(`Email "${String(job.data.template)}" sent`);
  }
}
