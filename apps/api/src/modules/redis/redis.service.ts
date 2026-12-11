/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import type { RedisConnection } from 'src/utils/helpers/redis-url.helper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Cache and coordination (locks, OAuth states): never primary storage. */
@Injectable()
export class RedisService implements OnModuleDestroy {
  readonly client: Redis;

  constructor(config: ConfigService) {
    this.client = new Redis({
      ...config.getOrThrow<RedisConnection>('database.redis'),
      maxRetriesPerRequest: null,
    });
  }

  /** Short-lived lock, e.g. to serialize messages from the same contact. */
  async withLock<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T | null> {
    const ok = await this.client.set(`lock:${key}`, '1', 'PX', ttlMs, 'NX');
    if (!ok) return null;
    try {
      return await fn();
    } finally {
      await this.client.del(`lock:${key}`);
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
}
