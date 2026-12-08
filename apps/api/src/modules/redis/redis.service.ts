/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Cache et coordination (verrous, états OAuth) : jamais de stockage principal. */
@Injectable()
export class RedisService implements OnModuleDestroy {
  readonly client: Redis;

  constructor(config: ConfigService) {
    this.client = new Redis(config.getOrThrow<string>('database.redisUrl'), {
      maxRetriesPerRequest: null,
    });
  }

  /** Verrou court, par exemple pour sérialiser les messages d'un même contact. */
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
