import { ObjectStorageService } from 'src/modules/storage/object-storage.service';

/* -------------------------------------------------------------------------- */
/*                                   Storage                                  */
/* -------------------------------------------------------------------------- */

const BASE_URL = 'https://storage.test/';

/**
 * Stands in for the CDN provider in e2e tests: no network, no quota, deterministic. Honours the
 * same contract (put refuses an existing key, remove is idempotent) so the domain is fully tested.
 */
export class InMemoryStorage extends ObjectStorageService {
  private readonly objects = new Map<string, Buffer>();

  put(key: string, body: Buffer): Promise<void> {
    if (this.objects.has(key)) return Promise.reject(new Error(`Key already exists: ${key}`));
    this.objects.set(key, Buffer.from(body));
    return Promise.resolve();
  }

  remove(key: string): Promise<void> {
    this.objects.delete(key);
    return Promise.resolve();
  }

  publicUrl(key: string): string {
    return `${BASE_URL}${key}`;
  }

  /** Content behind a public URL, or undefined once deleted. */
  read(url: string): Buffer | undefined {
    return url.startsWith(BASE_URL) ? this.objects.get(url.slice(BASE_URL.length)) : undefined;
  }
}
