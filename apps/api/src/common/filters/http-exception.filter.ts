/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { ApiErrorResponseBody } from '@nexus/shared';
import type { Request, Response } from 'express';
import { ThrottlerException } from '@nestjs/throttler';
import { isMappableError } from 'src/common/exceptions/mappable-error';
import { REFRESH_TOKEN_COOKIE } from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { isNotFoundError, isUniqueConstraintError } from 'src/utils/helpers/prisma.helper';

/* -------------------------------------------------------------------------- */
/*                                   Filter                                   */
/* -------------------------------------------------------------------------- */

interface Resolved {
  status: number;
  code: number;
  message: string;
  errors?: string[];
  headers?: Record<string, string>;
}

/** Intercepte tout et renvoie toujours la même enveloppe d'erreur. */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpException');

  constructor(private readonly config: ConfigService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();
    const r = this.resolve(exception);
    const isDev = this.config.get<string>('app.env') === 'development';

    const line = `${req.method} ${req.originalUrl} → ${r.status} [${r.code}]`;
    if (r.status >= 500)
      this.logger.error(line, exception instanceof Error ? exception.stack : undefined);
    else this.logger.warn(line);

    // Refresh refusé : on efface le cookie pour éviter les boucles de refresh côté client.
    if (
      r.status === Number(HttpStatus.UNAUTHORIZED) &&
      req.originalUrl.includes('/auth/refresh-tokens')
    ) {
      res.clearCookie(REFRESH_TOKEN_COOKIE, {
        path: `/${this.config.get<string>('app.globalPrefix')}/auth`,
      });
    }
    for (const [k, v] of Object.entries(r.headers ?? {})) res.setHeader(k, v);

    const body: ApiErrorResponseBody = {
      success: false,
      error: {
        status: r.status,
        code: r.code,
        message: r.message,
        ...(r.errors ? { errors: r.errors } : {}),
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
        ...(isDev && exception instanceof Error && r.status >= 500
          ? { stack: exception.stack }
          : {}),
      },
    };
    res.status(r.status).json(body);
  }

  private resolve(exception: unknown): Resolved {
    if (exception instanceof ThrottlerException) {
      return {
        status: 429,
        code: ERRORS.nest.tooManyRequests.code,
        message: ERRORS.nest.tooManyRequests.message,
      };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse() as
        string | { message?: string | string[]; code?: number };
      if (typeof res === 'object' && Array.isArray(res.message)) {
        return {
          status: 400,
          code: ERRORS.nest.validation.code,
          message: ERRORS.nest.validation.message,
          errors: res.message,
        };
      }
      if (typeof res === 'object' && typeof res.code === 'number') {
        return { status, code: res.code, message: String(res.message) };
      }
      if (status === 404)
        return { status, code: ERRORS.nest.notFound.code, message: ERRORS.nest.notFound.message };
      if (status === 403)
        return {
          status,
          code: ERRORS.nest.accessDenied.code,
          message: ERRORS.nest.accessDenied.message,
        };
      return {
        status,
        code: status,
        message: typeof res === 'string' ? res : String(res.message ?? exception.message),
      };
    }
    if (isMappableError(exception)) {
      const def = exception.toErrorDefinition();
      const headers = exception.retryAfterSeconds
        ? { 'Retry-After': String(exception.retryAfterSeconds) }
        : undefined;
      return { status: def.status, code: def.code, message: def.message, headers };
    }
    // Erreurs Prisma oubliées par un service : jamais de 500 pour un doublon ou une ligne absente.
    if (isUniqueConstraintError(exception))
      return { status: 409, code: 409, message: 'Resource already exists' };
    if (isNotFoundError(exception))
      return { status: 404, code: ERRORS.nest.notFound.code, message: 'Resource not found' };
    return {
      status: 500,
      code: ERRORS.nest.unexpectedError.code,
      message: ERRORS.nest.unexpectedError.message,
    };
  }
}
