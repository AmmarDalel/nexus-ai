/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { WORKSPACE_LOGO } from '@nexus/shared';
import sharp, { type Metadata } from 'sharp';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import {
  WORKSPACE_LOGO_MAX_INPUT_PIXELS,
  WORKSPACE_LOGO_WEBP_QUALITY,
} from 'src/utils/constants/workspace.constant';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const ACCEPTED_FORMATS: ReadonlySet<Metadata['format']> = new Set(['png', 'jpeg', 'webp']);

const DECODE_OPTIONS = {
  limitInputPixels: WORKSPACE_LOGO_MAX_INPUT_PIXELS,
  // Truncated or corrupt files are refused instead of being rendered half-decoded.
  failOn: 'error',
  autoOrient: true,
} as const;

/**
 * Turns an uploaded file into the stored logo. The format is read from the decoded image, never
 * from the file name or the declared type, and the output is a fresh encoding: metadata (GPS,
 * camera, comments) and anything appended to the original file do not survive.
 */
@Injectable()
export class LogoImageService {
  async encode(input: Buffer): Promise<Buffer> {
    const { width, height } = await this.inspect(input);
    if (Math.min(width, height) < WORKSPACE_LOGO.minPixels)
      throw new AppException(ERRORS.workspace.logoTooSmall);

    const size = WORKSPACE_LOGO.outputPixels;
    return (
      sharp(input, DECODE_OPTIONS)
        // "contain": a wide wordmark is fitted whole, never cropped; the margin stays transparent.
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: WORKSPACE_LOGO_WEBP_QUALITY })
        .toBuffer()
    );
  }

  /** Displayed dimensions (EXIF orientation applied) of a PNG, JPEG or WebP image. */
  private async inspect(input: Buffer): Promise<{ width: number; height: number }> {
    let metadata: Metadata;
    try {
      metadata = await sharp(input, DECODE_OPTIONS).metadata();
    } catch {
      throw new AppException(ERRORS.workspace.logoUnsupported);
    }
    if (!ACCEPTED_FORMATS.has(metadata.format))
      throw new AppException(ERRORS.workspace.logoUnsupported);
    return metadata.autoOrient;
  }
}
