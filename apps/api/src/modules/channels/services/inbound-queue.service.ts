/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Channel } from '@nexus/shared';
import type { Queue } from 'bullmq';
import { QUEUES } from 'src/utils/constants/queues.constant';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface InboundJob {
  channel: Channel;
  payload: unknown;
}

/** Webhooks et widget : on met en file et on répond immédiatement ; le traitement se fait dans les workers. */
@Injectable()
export class InboundQueueService {
  constructor(@InjectQueue(QUEUES.INBOUND) private readonly queue: Queue<InboundJob>) {}

  async enqueue(channel: Channel, payload: unknown) {
    await this.queue.add(channel, { channel, payload });
  }
}
