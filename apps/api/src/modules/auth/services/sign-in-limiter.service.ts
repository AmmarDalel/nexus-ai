/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { RedisService } from 'src/modules/redis/redis.service';
import {
  SIGN_IN_LOCK_WINDOW_SECONDS,
  SIGN_IN_MAX_FAILURES,
} from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { sha256 } from 'src/utils/helpers/token.helper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export type SignInRealm = 'workspace' | 'platform';

/**
 * Per-account brute-force protection (the per-IP throttler alone is bypassed by rotating IPs):
 * after N failures within the window, the account refuses sign-ins until the window ends.
 */
@Injectable()
export class SignInLimiterService {
  constructor(private readonly redis: RedisService) {}

  async assertAllowed(realm: SignInRealm, email: string): Promise<void> {
    const key = this.key(realm, email);
    const failures = Number(await this.redis.client.get(key));
    if (failures < SIGN_IN_MAX_FAILURES) return;

    const ttl = await this.redis.client.ttl(key);
    throw new AppException(ERRORS.auth.tooManyAttempts, undefined, {
      retryAfterSeconds: ttl > 0 ? ttl : SIGN_IN_LOCK_WINDOW_SECONDS,
    });
  }

  /** Returns true when this failure locks the account. */
  async recordFailure(realm: SignInRealm, email: string): Promise<boolean> {
    const key = this.key(realm, email);
    const [[, failures]] = (await this.redis.client
      .multi()
      .incr(key)
      .expire(key, SIGN_IN_LOCK_WINDOW_SECONDS, 'NX')
      .exec()) as [[Error | null, number]];
    return failures === SIGN_IN_MAX_FAILURES;
  }

  async reset(realm: SignInRealm, email: string): Promise<void> {
    await this.redis.client.del(this.key(realm, email));
  }

  /** The email is hashed: no personal data in Redis keys. */
  private key(realm: SignInRealm, email: string) {
    return `auth:sign-in-failures:${realm}:${sha256(email)}`;
  }
}
