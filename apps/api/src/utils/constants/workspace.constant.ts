/* -------------------------------------------------------------------------- */
/*                                  Workspace                                 */
/* -------------------------------------------------------------------------- */

/** Multipart field that carries the logo file. */
export const WORKSPACE_LOGO_FIELD = 'file';

/** Decoding cap against decompression bombs: a small file may declare a huge image. */
export const WORKSPACE_LOGO_MAX_INPUT_PIXELS = 4096 * 4096;

export const WORKSPACE_LOGO_WEBP_QUALITY = 86;

/** Image processing is costly: a few uploads per member and window are enough. */
export const WORKSPACE_THROTTLE = {
  LOGO_UPLOAD: { default: { limit: 10, ttl: 10 * 60_000 } },
} as const;
