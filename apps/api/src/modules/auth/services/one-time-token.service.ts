/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { ONE_TIME_TOKEN_TTL_MINUTES } from 'src/utils/constants/app-security.constant';
import { ERRORS, type ErrorDefinition } from 'src/utils/constants/errors.constants';
import type { AuthTokenType } from 'src/utils/enums';
import { addMinutes, randomCode, randomToken, sha256 } from 'src/utils/helpers/crypto.helper';
import type { AuthToken, Prisma } from 'src/utils/types';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Liens et codes à usage unique (vérification d'email, lien de connexion, réinitialisation). Seul le hash est stocké. */
@Injectable()
export class OneTimeTokenService {
  constructor(private readonly db: DatabaseService) {}

  async issueLink(
    type: AuthTokenType,
    userId: string,
    data?: Prisma.InputJsonValue,
  ): Promise<string> {
    const raw = randomToken();
    await this.db.authToken.create({
      data: {
        type,
        userId,
        data,
        tokenHash: sha256(raw),
        expiresAt: addMinutes(new Date(), ONE_TIME_TOKEN_TTL_MINUTES[type]),
      },
    });
    return raw;
  }

  /** Code à 6 chiffres lié à un sujet (utilisateur ou admin plateforme) ; un seul code actif à la fois. */
  async issueCode(type: AuthTokenType, subjectId: string): Promise<string> {
    const code = randomCode();
    await this.db.$transaction([
      this.db.authToken.updateMany({
        where: { type, email: subjectId, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.db.authToken.create({
        data: {
          type,
          email: subjectId,
          tokenHash: sha256(`${subjectId}:${code}`),
          expiresAt: addMinutes(new Date(), ONE_TIME_TOKEN_TTL_MINUTES[type]),
        },
      }),
    ]);
    return code;
  }

  consumeLink(type: AuthTokenType, raw: string) {
    return this.consume(type, sha256(raw), ERRORS.auth.invalidOrExpiredLink);
  }

  consumeCode(type: AuthTokenType, subjectId: string, code: string) {
    return this.consume(type, sha256(`${subjectId}:${code}`), ERRORS.auth.invalidCode);
  }

  private async consume(
    type: AuthTokenType,
    tokenHash: string,
    error: ErrorDefinition,
  ): Promise<AuthToken> {
    const t = await this.db.authToken.findUnique({ where: { tokenHash } });
    if (!t || t.type !== type || t.usedAt || t.expiresAt < new Date())
      throw new AppException(error);
    // updateMany conditionnel : deux requêtes simultanées ne consomment jamais deux fois le même jeton.
    const { count } = await this.db.authToken.updateMany({
      where: { id: t.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (count === 0) throw new AppException(error);
    return t;
  }
}
