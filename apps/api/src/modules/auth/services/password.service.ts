/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, type OnModuleInit } from '@nestjs/common';
import { verify } from '@node-rs/argon2';
import { hashPassword } from 'src/utils/helpers/password.helper';
import { randomToken } from 'src/utils/helpers/token.helper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

@Injectable()
export class PasswordService implements OnModuleInit {
  /** Verified when the account does not exist, so that response times do not reveal it. */
  private dummyHash = '';

  async onModuleInit() {
    this.dummyHash = await this.hash(randomToken());
  }

  hash(password: string): Promise<string> {
    return hashPassword(password);
  }

  /** Always performs one hash verification, whether or not a stored hash exists. */
  async verify(storedHash: string | null | undefined, password: string): Promise<boolean> {
    try {
      const valid = await verify(storedHash ?? this.dummyHash, password);
      return valid && !!storedHash;
    } catch {
      return false;
    }
  }
}
