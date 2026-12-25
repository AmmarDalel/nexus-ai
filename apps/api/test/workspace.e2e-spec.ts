import sharp from 'sharp';
import { StorageUnavailableError } from 'src/modules/storage/storage.errors';
import { ERRORS } from 'src/utils/constants/errors.constant';
import {
  bearer,
  dataOf,
  type E2eApp,
  expectError,
  newIp,
  PASSWORD,
  startE2eApp,
  tokenFrom,
} from './support/e2e';

let e2e: E2eApp;
const call = (ip: string) => e2e.call(ip);

beforeAll(async () => {
  e2e = await startE2eApp();
});

afterAll(() => e2e.app.close());

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const ip = newIp();

/** Signs a new Owner up and returns their access token. */
async function signUpOwner(email: string, workspaceName: string): Promise<string> {
  await call(ip).post('/api/auth/sign-up').send({
    name: 'Inès Moreau',
    email,
    password: PASSWORD,
    workspaceName,
    teamSize: 'SIZE_11_50',
    sector: 'ONLINE_EDUCATION',
  });
  const res = await call(ip)
    .post('/api/auth/verify-email')
    .send({ token: tokenFrom(e2e.lastMail(email, 'verifyEmail')) });
  expect(res.status).toBe(200);
  return dataOf(res).accessToken as string;
}

async function inviteAgent(ownerToken: string, email: string): Promise<string> {
  await call(ip)
    .post('/api/workspace/invitations')
    .set('Authorization', bearer(ownerToken))
    .send({ email, role: 'AGENT' });
  const res = await call(ip)
    .post('/api/invitations/accept')
    .send({
      token: tokenFrom(e2e.lastMail(email, 'invitation')),
      name: 'Sami Agent',
      password: PASSWORD,
    });
  expect(res.status).toBe(200);
  return dataOf(res).accessToken as string;
}

const image = (format: 'png' | 'jpeg', size: number) =>
  sharp({
    create: { width: size, height: size, channels: 3, background: { r: 79, g: 70, b: 229 } },
  })
    .toFormat(format)
    .toBuffer();

const uploadLogo = (token: string, file: Buffer, filename: string, contentType: string) =>
  call(ip)
    .put('/api/workspace/logo')
    .set('Authorization', bearer(token))
    .attach('file', file, { filename, contentType });

/* -------------------------------------------------------------------------- */
/*                                   Specs                                    */
/* -------------------------------------------------------------------------- */

describe('Workspace settings (e2e)', () => {
  let ownerToken: string;
  let otherOwnerToken: string;
  let agentToken: string;
  let logoUrl: string;

  beforeAll(async () => {
    ownerToken = await signUpOwner('ines@academie-lumen.fr', 'Académie Lumen');
    otherOwnerToken = await signUpOwner('lea@atelier-nord.fr', 'Atelier Nord');
    agentToken = await inviteAgent(ownerToken, 'sami@academie-lumen.fr');
  });

  it('returns the settings with the defaults and the trial subscription', async () => {
    const res = await call(ip).get('/api/workspace').set('Authorization', bearer(ownerToken));

    expect(res.status).toBe(200);
    expect(dataOf(res)).toMatchObject({
      name: 'Académie Lumen',
      logoUrl: null,
      sector: 'ONLINE_EDUCATION',
      teamSize: 'SIZE_11_50',
      timezone: 'Europe/Paris',
      defaultLocale: 'fr',
      website: null,
      supportEmail: null,
      subscription: { status: 'TRIAL' },
    });
  });

  it('refuses an Agent, who cannot manage the workspace', async () => {
    const res = await call(ip).get('/api/workspace').set('Authorization', bearer(agentToken));
    expectError(res, ERRORS.nest.accessDenied);
    const patch = await call(ip)
      .patch('/api/workspace')
      .set('Authorization', bearer(agentToken))
      .send({ name: 'Taken over' });
    expectError(patch, ERRORS.nest.accessDenied);
  });

  it('updates the general information, normalizing and auditing only the changed fields', async () => {
    const res = await call(ip)
      .patch('/api/workspace')
      .set('Authorization', bearer(ownerToken))
      .send({
        name: '  Académie Lumen Pro ',
        timezone: 'Africa/Casablanca',
        defaultLocale: 'en',
        website: 'https://academie-lumen.fr',
        supportEmail: 'Support@Academie-Lumen.fr',
        sector: 'ONLINE_EDUCATION',
      });

    expect(res.status).toBe(200);
    expect(dataOf(res)).toMatchObject({
      name: 'Académie Lumen Pro',
      timezone: 'Africa/Casablanca',
      defaultLocale: 'en',
      website: 'https://academie-lumen.fr',
      supportEmail: 'support@academie-lumen.fr',
    });
    const log = await e2e.db.auditLog.findFirst({
      where: { action: 'workspace.updated' },
      orderBy: { createdAt: 'desc' },
    });
    expect(log?.metadata).toEqual({
      fields: ['name', 'timezone', 'defaultLocale', 'website', 'supportEmail'],
    });
  });

  it('clears an optional field with null or an empty string, never a required one', async () => {
    const res = await call(ip)
      .patch('/api/workspace')
      .set('Authorization', bearer(ownerToken))
      .send({ website: '', supportEmail: null });
    expect(res.status).toBe(200);
    expect(dataOf(res)).toMatchObject({ website: null, supportEmail: null });

    const required = await call(ip)
      .patch('/api/workspace')
      .set('Authorization', bearer(ownerToken))
      .send({ name: null });
    expectError(required, ERRORS.nest.validation);
  });

  it('rejects invalid values and unknown fields', async () => {
    for (const body of [
      { name: 'Lumen https://evil.example' },
      { timezone: 'Europe/Atlantis' },
      { defaultLocale: 'de' },
      { website: 'javascript:alert(1)' },
      { supportEmail: 'not-an-email' },
      { status: 'ACTIVE' },
      { logoKey: 'other/logo/x.webp' },
    ]) {
      const res = await call(ip)
        .patch('/api/workspace')
        .set('Authorization', bearer(ownerToken))
        .send(body);
      expectError(res, ERRORS.nest.validation);
    }
  });

  it('re-encodes an uploaded logo to WebP and stores it under the workspace prefix', async () => {
    const res = await uploadLogo(ownerToken, await image('png', 640), 'logo.png', 'image/png');

    expect(res.status).toBe(200);
    logoUrl = dataOf(res).logoUrl as string;
    const own = await call(ip).get('/api/workspace').set('Authorization', bearer(ownerToken));
    const workspaceId = dataOf(own).id as string;
    expect(logoUrl).toMatch(
      new RegExp(`^https://storage\\.test/${workspaceId}/logo/[0-9a-f-]{36}\\.webp$`),
    );

    const meta = await sharp(e2e.storage.read(logoUrl)).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 512, height: 512 });
  });

  it('replaces the logo under a new URL and deletes the previous file', async () => {
    const res = await uploadLogo(ownerToken, await image('jpeg', 300), 'logo.jpg', 'image/jpeg');
    expect(res.status).toBe(200);
    expect(dataOf(res).logoUrl).not.toBe(logoUrl);

    expect(e2e.storage.read(logoUrl)).toBeUndefined();
    logoUrl = dataOf(res).logoUrl as string;
    expect(e2e.storage.read(logoUrl)).toBeDefined();
  });

  it('answers 503 and keeps the current logo when the storage provider is down', async () => {
    jest
      .spyOn(e2e.storage, 'put')
      .mockRejectedValueOnce(new StorageUnavailableError('unavailable'));

    const res = await uploadLogo(ownerToken, await image('png', 256), 'logo.png', 'image/png');
    expectError(res, ERRORS.storage.storageUnavailable);
    const own = await call(ip).get('/api/workspace').set('Authorization', bearer(ownerToken));
    expect(dataOf(own).logoUrl).toBe(logoUrl);
  });

  it('refuses files that are not a usable image', async () => {
    expectError(
      await uploadLogo(ownerToken, Buffer.from('<svg/>'), 'logo.svg', 'image/svg+xml'),
      ERRORS.workspace.logoUnsupported,
    );
    expectError(
      await uploadLogo(ownerToken, Buffer.from('not a png'), 'logo.png', 'image/png'),
      ERRORS.workspace.logoUnsupported,
    );
    expectError(
      await uploadLogo(ownerToken, await image('png', 64), 'logo.png', 'image/png'),
      ERRORS.workspace.logoTooSmall,
    );
    expectError(
      await uploadLogo(ownerToken, Buffer.alloc(2 * 1024 * 1024 + 1), 'logo.png', 'image/png'),
      ERRORS.workspace.logoTooLarge,
    );
    expectError(
      await call(ip).put('/api/workspace/logo').set('Authorization', bearer(ownerToken)),
      ERRORS.workspace.logoRequired,
    );
  });

  it('isolates tenants: another Owner only ever sees their own workspace', async () => {
    const res = await call(ip).get('/api/workspace').set('Authorization', bearer(otherOwnerToken));
    expect(dataOf(res)).toMatchObject({ name: 'Atelier Nord', logoUrl: null });

    await call(ip)
      .patch('/api/workspace')
      .set('Authorization', bearer(otherOwnerToken))
      .send({ name: 'Atelier Nord Studio' });
    const own = await call(ip).get('/api/workspace').set('Authorization', bearer(ownerToken));
    expect(dataOf(own)).toMatchObject({ name: 'Académie Lumen Pro' });
  });

  it('exposes the logo URL in the session and removes it', async () => {
    const session = await call(ip).get('/api/auth/me').set('Authorization', bearer(ownerToken));
    expect(dataOf(session).workspace).toMatchObject({ logoUrl });

    const res = await call(ip)
      .delete('/api/workspace/logo')
      .set('Authorization', bearer(ownerToken));
    expect(res.status).toBe(200);
    expect(dataOf(res).logoUrl).toBeNull();
    expect(e2e.storage.read(logoUrl)).toBeUndefined();
  });
});
