/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  type CallHandler,
  type ExecutionContext,
  HttpException,
  Injectable,
  type NestInterceptor,
  PayloadTooLargeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { WORKSPACE_LOGO } from '@nexus/shared';
import type { Observable } from 'rxjs';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { WORKSPACE_LOGO_FIELD } from 'src/utils/constants/workspace.constant';

/* -------------------------------------------------------------------------- */
/*                                 Interceptor                                */
/* -------------------------------------------------------------------------- */

const ACCEPTED_TYPES: ReadonlySet<string> = new Set(WORKSPACE_LOGO.mimeTypes);

/**
 * Reads one logo file into memory, bounded by multer itself: the upload is cut as soon as it
 * exceeds the limit, before it is buffered. Multer's generic errors become catalogued ones.
 */
const MulterLogoInterceptor = FileInterceptor(WORKSPACE_LOGO_FIELD, {
  limits: { fileSize: WORKSPACE_LOGO.maxBytes, files: 1, fields: 0, parts: 1 },
  // Early, cheap refusal of what is clearly not an image; LogoImageService checks the real bytes.
  fileFilter: (_req, file, accept) =>
    ACCEPTED_TYPES.has(file.mimetype)
      ? accept(null, true)
      : accept(new AppException(ERRORS.workspace.logoUnsupported), false),
});

@Injectable()
export class LogoUploadInterceptor implements NestInterceptor {
  private readonly multer = new MulterLogoInterceptor();

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    try {
      return await this.multer.intercept(context, next);
    } catch (e) {
      if (e instanceof AppException) throw e;
      if (e instanceof PayloadTooLargeException)
        throw new AppException(ERRORS.workspace.logoTooLarge);
      // Unexpected field, extra parts, malformed multipart: no usable logo in the request.
      if (e instanceof HttpException) throw new AppException(ERRORS.workspace.logoRequired);
      throw e;
    }
  }
}
