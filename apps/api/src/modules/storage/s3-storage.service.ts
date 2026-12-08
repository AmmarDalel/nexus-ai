/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  CreateBucketCommand,
  GetObjectCommand,
  HeadBucketCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageObjectNotFoundError, StorageUnavailableError } from './storage.errors';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Provider-agnostic object storage (S3, RustFS, MinIO, Supabase…). Keys are always prefixed by the tenant. */
@Injectable()
export class S3StorageService implements OnApplicationBootstrap {
  private readonly logger = new Logger(S3StorageService.name);
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly isProduction: boolean;

  constructor(config: ConfigService) {
    this.isProduction = config.get<string>('app.env') === 'production';
    this.bucket = config.getOrThrow<string>('storage.bucket');
    this.s3 = new S3Client({
      region: config.getOrThrow<string>('storage.region'),
      endpoint: config.get<string>('storage.endpoint'),
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.getOrThrow<string>('storage.accessKey'),
        secretAccessKey: config.getOrThrow<string>('storage.secretKey'),
      },
    });
  }

  /** Outside production, creates the bucket if missing (local docker compose storage). */
  async onApplicationBootstrap() {
    if (this.isProduction) return;
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch {
      try {
        await this.s3.send(new CreateBucketCommand({ Bucket: this.bucket }));
        this.logger.log(`Bucket "${this.bucket}" created`);
      } catch (e) {
        this.logger.warn(`Storage unavailable: ${(e as Error).message}`);
      }
    }
  }

  key(tenantId: string, ...parts: string[]) {
    return [tenantId, ...parts].join('/');
  }

  async put(key: string, body: Buffer, contentType?: string) {
    try {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
      return key;
    } catch (e) {
      throw this.translate(e, key);
    }
  }

  signedUrl(key: string, expiresIn = 900) {
    return getSignedUrl(this.s3, new GetObjectCommand({ Bucket: this.bucket, Key: key }), {
      expiresIn,
    });
  }

  private translate(e: unknown, key: string) {
    if (e instanceof NoSuchKey) return new StorageObjectNotFoundError(key);
    if (
      e instanceof S3ServiceException &&
      (e.$metadata.httpStatusCode === 503 || e.name === 'SlowDown')
    ) {
      return new StorageUnavailableError(key, { cause: e });
    }
    return e;
  }
}
