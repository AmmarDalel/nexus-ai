/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { ApiSuccessResponse } from '@nexus/shared';
import type { Response } from 'express';
import { map, type Observable } from 'rxjs';
import {
  RAW_RESPONSE_KEY,
  RESPONSE_MESSAGE_KEY,
} from 'src/common/decorators/response-message.decorator';

/* -------------------------------------------------------------------------- */
/*                                Interceptor                                 */
/* -------------------------------------------------------------------------- */

@Injectable()
export class SuccessResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiSuccessResponse<T> | T
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T> | T> {
    if (context.getType() !== 'http') return next.handle();
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(RAW_RESPONSE_KEY, targets)) return next.handle();

    const message = this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, targets) ?? 'OK';
    const res = context.switchToHttp().getResponse<Response>();
    return next.handle().pipe(
      map((data) => ({
        success: true as const,
        statusCode: res.statusCode,
        message,
        data: (data ?? null) as T,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
