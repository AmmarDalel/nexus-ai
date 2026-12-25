/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiOptions } from 'cloudinary';
import { STORAGE_UPLOAD_TIMEOUT_MS } from 'src/utils/constants/storage.constant';
import { ObjectStorageService } from './object-storage.service';
import { StorageUnavailableError } from './storage.errors';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

interface CloudinaryAsset {
  publicId: string;
  format: string;
}

/** HTTP statuses Cloudinary uses for throttling (420, 429), timeouts (499) and outages (5xx). */
const isTransientStatus = (status: number) =>
  status === 420 || status === 429 || status === 499 || status >= 500;

/** The SDK rejects with Node errors, `{ message, http_code }` or `{ error: { … } }` objects. */
function httpStatusOf(e: unknown): number | undefined {
  if (typeof e !== 'object' || e === null) return undefined;
  const nested = 'error' in e && typeof e.error === 'object' && e.error !== null ? e.error : e;
  return 'http_code' in nested && typeof nested.http_code === 'number'
    ? nested.http_code
    : undefined;
}

function messageOf(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === 'object' && e !== null) {
    const nested = 'error' in e && typeof e.error === 'object' && e.error !== null ? e.error : e;
    if ('message' in nested && typeof nested.message === 'string') return nested.message;
  }
  return 'Unknown storage error';
}

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/**
 * Cloudinary image storage. Files are already sanitised by the domain (re-encoded, no metadata)
 * and are stored as-is: no transformation is applied on upload or delivery.
 */
@Injectable()
export class CloudinaryStorageService extends ObjectStorageService {
  private readonly folder: string;

  constructor(config: ConfigService) {
    super();
    this.folder = config.getOrThrow<string>('storage.folder');
    // The SDK only reads credentials from its global config; this service is its single owner.
    cloudinary.config({
      cloud_name: config.getOrThrow<string>('storage.cloudName'),
      api_key: config.getOrThrow<string>('storage.apiKey'),
      api_secret: config.getOrThrow<string>('storage.apiSecret'),
      secure: true,
    });
  }

  async put(key: string, body: Buffer): Promise<void> {
    const { publicId, format } = this.asset(key);
    const options: UploadApiOptions = {
      public_id: publicId,
      format,
      resource_type: 'image',
      type: 'upload',
      overwrite: false,
      timeout: STORAGE_UPLOAD_TIMEOUT_MS,
      // Without it the SDK also rejects an internal promise nobody awaits (unhandled rejection).
      disable_promises: true,
    };
    await new Promise<void>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(options, (error) => (error ? reject(this.translate(error, key)) : resolve()))
        .end(body);
    });
  }

  async remove(key: string): Promise<void> {
    try {
      // Resolves with { result: 'not found' } for a missing asset: nothing to do.
      await cloudinary.uploader.destroy(this.asset(key).publicId, {
        resource_type: 'image',
        type: 'upload',
        invalidate: true,
      });
    } catch (e) {
      throw this.translate(e, key);
    }
  }

  publicUrl(key: string): string {
    const { publicId, format } = this.asset(key);
    return cloudinary.url(publicId, { resource_type: 'image', type: 'upload', format });
  }

  /* ------------------------------- Helpers -------------------------------- */

  /** `<workspaceId>/logo/<uuid>.webp` → public id `<folder>/<workspaceId>/logo/<uuid>`, format webp. */
  private asset(key: string): CloudinaryAsset {
    const dot = key.lastIndexOf('.');
    if (dot <= key.lastIndexOf('/') + 1) throw new Error(`Storage key without extension: ${key}`);
    return { publicId: `${this.folder}/${key.slice(0, dot)}`, format: key.slice(dot + 1) };
  }

  private translate(e: unknown, key: string): Error {
    const status = httpStatusOf(e);
    // No HTTP status: the request never completed (DNS, reset connection…).
    if (status === undefined || isTransientStatus(status)) {
      return new StorageUnavailableError(key, { cause: e });
    }
    // Anything else is a bug or a misconfiguration (credentials, quota): a 500, not a retry.
    return new Error(`Cloudinary rejected "${key}": ${messageOf(e)} [${status}]`, { cause: e });
  }
}
