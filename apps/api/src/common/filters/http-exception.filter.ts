/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { ApiErrorResponseBody } from '@nexus/shared';
import type { Request, Response } from 'express';
import { ThrottlerException } from '@nestjs/throttler';
import { AppException } from 'src/common/exceptions/app.exception';
import { isMappableError } from 'src/common/exceptions/mappable-error';
import { AUTH_COOKIES } from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { authCookieOptions } from 'src/utils/helpers/auth-cookie.helper';
import { prismaErrorDefinition } from 'src/utils/helpers/prisma.helper';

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

/** Catches everything and always returns the same error envelope. */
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

    for (const [k, v] of Object.entries(r.headers ?? {})) res.setHeader(k, v);
    if (r.code === ERRORS.auth.sessionExpired.code) this.clearRefreshCookie(req, res);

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

  /** A dead refresh token must not be sent again: the client goes back to the sign-in page. */
  private clearRefreshCookie(req: Request, res: Response) {
    const realm = req.path.includes(`/${AUTH_COOKIES.PLATFORM.path}/`) ? 'PLATFORM' : 'WORKSPACE';
    res.clearCookie(
      AUTH_COOKIES[realm].name,
      authCookieOptions(realm, {
        globalPrefix: this.config.getOrThrow<string>('app.globalPrefix'),
        secure: this.config.getOrThrow<boolean>('auth.secureCookies'),
      }),
    );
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
        const retryAfter =
          exception instanceof AppException ? exception.retryAfterSeconds : undefined;
        const headers = retryAfter ? { 'Retry-After': String(retryAfter) } : undefined;
        return { status, code: res.code, message: String(res.message), headers };
      }
      if (status === 404)
        return { status, code: ERRORS.nest.notFound.code, message: ERRORS.nest.notFound.message };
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
    const prismaError = prismaErrorDefinition(exception);
    if (prismaError)
      return { status: prismaError.status, code: prismaError.code, message: prismaError.message };
    return {
      status: 500,
      code: ERRORS.nest.unexpectedError.code,
      message: ERRORS.nest.unexpectedError.message,
    };
  }
}
