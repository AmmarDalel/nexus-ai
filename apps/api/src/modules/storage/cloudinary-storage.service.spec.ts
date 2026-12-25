import type { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiOptions, type UploadResponseCallback } from 'cloudinary';
import { CloudinaryStorageService } from './cloudinary-storage.service';
import { StorageUnavailableError } from './storage.errors';

jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    url: jest.fn(),
    uploader: { upload_stream: jest.fn(), destroy: jest.fn() },
  },
}));

const sdk = jest.mocked(cloudinary);
const KEY = '5b1c8f0e-2d4a-4f6b-9c1e-7a3d2b9f0c11/logo/0f8fad5b-d9cb-469f-a165-70867728950e.webp';
const PUBLIC_ID =
  'nexus/test/5b1c8f0e-2d4a-4f6b-9c1e-7a3d2b9f0c11/logo/0f8fad5b-d9cb-469f-a165-70867728950e';

const CONFIG: Record<string, string> = {
  'storage.cloudName': 'nexus-ai',
  'storage.apiKey': 'key',
  'storage.apiSecret': 'secret',
  'storage.folder': 'nexus/test',
};
const config = { getOrThrow: (path: string) => CONFIG[path] } as unknown as ConfigService;

/** Makes the next upload answer through the SDK callback, as the real stream does. */
function nextUpload(error?: unknown) {
  const end = jest.fn();
  sdk.uploader.upload_stream.mockImplementationOnce(((
    _options: UploadApiOptions,
    callback: UploadResponseCallback,
  ) => ({
    end: (body: Buffer) => {
      end(body);
      callback(error as never);
    },
  })) as never);
  return end;
}

describe('CloudinaryStorageService', () => {
  let storage: CloudinaryStorageService;

  beforeEach(() => {
    jest.clearAllMocks();
    storage = new CloudinaryStorageService(config);
  });

  it('configures the SDK once, over HTTPS only', () => {
    expect(sdk.config).toHaveBeenCalledWith({
      cloud_name: 'nexus-ai',
      api_key: 'key',
      api_secret: 'secret',
      secure: true,
    });
  });

  it('builds the CDN URL under the environment folder, with the key extension as format', () => {
    sdk.url.mockReturnValueOnce('https://res.cloudinary.com/x.webp');

    expect(storage.publicUrl(KEY)).toBe('https://res.cloudinary.com/x.webp');
    expect(sdk.url).toHaveBeenCalledWith(PUBLIC_ID, {
      resource_type: 'image',
      type: 'upload',
      format: 'webp',
    });
  });

  it('uploads the buffer without overwriting and without an unhandled SDK promise', async () => {
    const end = nextUpload();
    const body = Buffer.from('webp');

    await storage.put(KEY, body);

    expect(end).toHaveBeenCalledWith(body);
    expect(sdk.uploader.upload_stream).toHaveBeenCalledWith(
      expect.objectContaining({
        public_id: PUBLIC_ID,
        format: 'webp',
        overwrite: false,
        disable_promises: true,
      }),
      expect.any(Function),
    );
  });

  it.each([
    ['throttled', { http_code: 420, message: 'Rate limit' }],
    ['too many requests', { http_code: 429, message: 'Too many' }],
    ['timed out', { http_code: 499, name: 'TimeoutError', message: 'Request Timeout' }],
    ['down', { http_code: 503, message: 'Unavailable' }],
    ['unreachable', Object.assign(new Error('getaddrinfo ENOTFOUND'), { code: 'ENOTFOUND' })],
  ])('reports a provider that is %s as unavailable', async (_case, error) => {
    nextUpload(error);
    await expect(storage.put(KEY, Buffer.from('webp'))).rejects.toBeInstanceOf(
      StorageUnavailableError,
    );
  });

  it('keeps a configuration error a server error, not a retryable outage', async () => {
    nextUpload({ http_code: 401, message: 'Invalid Signature' });

    const error = storage.put(KEY, Buffer.from('webp'));
    await expect(error).rejects.not.toBeInstanceOf(StorageUnavailableError);
    await expect(error).rejects.toThrow(/Invalid Signature \[401\]/);
  });

  it('deletes the asset and purges it from the CDN cache', async () => {
    sdk.uploader.destroy.mockResolvedValueOnce({ result: 'not found' });

    await expect(storage.remove(KEY)).resolves.toBeUndefined();
    expect(sdk.uploader.destroy).toHaveBeenCalledWith(PUBLIC_ID, {
      resource_type: 'image',
      type: 'upload',
      invalidate: true,
    });
  });

  it('reads the status of nested SDK errors', async () => {
    sdk.uploader.destroy.mockRejectedValueOnce({ error: { http_code: 500, message: 'Boom' } });
    await expect(storage.remove(KEY)).rejects.toBeInstanceOf(StorageUnavailableError);
  });

  it('refuses a key without extension', () => {
    expect(() => storage.publicUrl('workspace/logo/file')).toThrow(/without extension/);
  });
});
