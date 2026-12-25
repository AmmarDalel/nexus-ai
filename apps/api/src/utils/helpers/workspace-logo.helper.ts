/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Builds the public URL of a stored object (see ObjectStorageService.publicUrl). */
export type PublicUrlResolver = (key: string) => string;

/**
 * Storage key of a logo, always under its workspace's prefix. The file name is a new random UUID
 * on every upload, so the URL changes and the image can be cached forever.
 */
export function workspaceLogoKey(workspaceId: string, fileId: string): string {
  return `${workspaceId}/logo/${fileId}.webp`;
}

export function workspaceLogoUrl(
  logoKey: string | null,
  publicUrl: PublicUrlResolver,
): string | null {
  return logoKey ? publicUrl(logoKey) : null;
}
