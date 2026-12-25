/* -------------------------------------------------------------------------- */
/*                                  Contract                                  */
/* -------------------------------------------------------------------------- */

/**
 * Public object storage behind a CDN. Domains depend on this contract, never on a provider: the
 * provider is chosen once, in StorageModule. Keys are always prefixed by the workspace id and end
 * with the file extension (`<workspaceId>/logo/<uuid>.webp`).
 */
export abstract class ObjectStorageService {
  /** Stores a file under a key that must not exist yet; its type comes from the key's extension. */
  abstract put(key: string, body: Buffer): Promise<void>;

  /** Idempotent: removing a missing object succeeds. */
  abstract remove(key: string): Promise<void>;

  /** Absolute public URL of a stored object; pure, no network call. */
  abstract publicUrl(key: string): string;
}
