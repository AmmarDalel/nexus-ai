import { CSRF_HEADER, CSRF_HEADER_VALUE } from '@nexus/shared';
import { PasswordService } from 'src/modules/auth/services/password.service';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { INVITATION_DAILY_LIMIT } from 'src/utils/constants/members.constant';
import {
  ADMIN_ORIGIN,
  bearer,
  cookieOf,
  dataOf,
  type E2eApp,
  expectError,
  newIp,
  ORIGIN,
  pair,
  PASSWORD,
  startE2eApp,
  tokenFrom,
} from './support/e2e';

let e2e: E2eApp;
const call = (ip: string) => e2e.call(ip);
const lastMail = (to: string, template: string) => e2e.lastMail(to, template);

beforeAll(async () => {
  e2e = await startE2eApp();
});

afterAll(() => e2e.app.close());

/* -------------------------------------------------------------------------- */
/*                                   Specs                                    */
/* -------------------------------------------------------------------------- */

describe('Workspace auth (e2e)', () => {
  const ip = newIp();
  const owner = {
    name: 'Inès Moreau',
    email: 'ines@academie-lumen.fr',
    password: PASSWORD,
    workspaceName: 'Académie Lumen',
    teamSize: 'SIZE_11_50',
    sector: 'ONLINE_EDUCATION',
  };
  let accessToken: string;
  let refreshCookie: string;

  it('rejects a weak password at sign-up', async () => {
    const res = await call(ip)
      .post('/api/auth/sign-up')
      .send({ ...owner, password: 'password' });
    expectError(res, ERRORS.nest.validation);
  });

  it('rejects names carrying a link, an address or markup', async () => {
    const res = await call(ip)
      .post('/api/auth/sign-up')
      .send({ ...owner, workspaceName: 'Support https://evil.example' });
    expectError(res, ERRORS.nest.validation);
  });

  let signUpBody: Record<string, unknown>;
  let confirmToken: string;

  it('signs up, emails a confirmation link and creates nothing before it is used', async () => {
    const res = await call(ip).post('/api/auth/sign-up').send(owner);
    expect(res.status).toBe(202);
    expect(dataOf(res)).toEqual({ email: owner.email });
    confirmToken = tokenFrom(lastMail(owner.email, 'verifyEmail'));
    expect(await e2e.db.user.count({ where: { email: owner.email } })).toBe(0);
    const { timestamp: _timestamp, ...body } = res.body as Record<string, unknown>;
    signUpBody = body;
  });

  it('refuses sign-in before the confirmation, revealing it only with the right password', async () => {
    const res = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: owner.email, password: PASSWORD });
    expectError(res, ERRORS.auth.emailNotVerified);

    const wrong = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: owner.email, password: 'Wrong-pass1!' });
    expectError(wrong, ERRORS.auth.invalidCredentials);
  });

  const squatter = { password: 'Squatter-2026!', workspaceName: 'Lumen Bis' };
  let squatterToken: string;

  it('answers a second sign-up of the address identically, without taking over the first', async () => {
    const res = await call(newIp())
      .post('/api/auth/sign-up')
      .send({ ...owner, ...squatter, email: 'INES@academie-lumen.fr' });
    const { timestamp: _timestamp, ...body } = res.body as Record<string, unknown>;

    expect(res.status).toBe(202);
    expect(body).toEqual(signUpBody);
    squatterToken = tokenFrom(lastMail(owner.email, 'verifyEmail'));
    expect(squatterToken).not.toBe(confirmToken);
    expect(await e2e.db.workspace.count({ where: { name: squatter.workspaceName } })).toBe(0);
  });

  it('confirms with its own link: own workspace, own password, hardened refresh cookie', async () => {
    const res = await call(ip).post('/api/auth/verify-email').send({ token: confirmToken });

    expect(res.status).toBe(200);
    expect(dataOf(res).session).toMatchObject({
      role: 'OWNER',
      user: { email: owner.email },
      workspace: { name: owner.workspaceName, status: 'TRIAL' },
    });
    refreshCookie = cookieOf(res, 'nexus_rt');
    expect(refreshCookie).toMatch(/HttpOnly/i);
    expect(refreshCookie).toMatch(/SameSite=Strict/i);
    expect(refreshCookie).toMatch(/Secure/i);
    expect(refreshCookie).toMatch(/Path=\/api\/auth/i);
    accessToken = dataOf(res).accessToken as string;

    const replay = await call(ip).post('/api/auth/verify-email').send({ token: confirmToken });
    expectError(replay, ERRORS.auth.invalidOrExpiredLink);
  });

  it('voids the other pending sign-ups of the address once confirmed', async () => {
    const res = await call(ip).post('/api/auth/verify-email').send({ token: squatterToken });
    expectError(res, ERRORS.auth.invalidOrExpiredLink);

    const signIn = await call(newIp())
      .post('/api/auth/sign-in')
      .send({ email: owner.email, password: squatter.password });
    expectError(signIn, ERRORS.auth.invalidCredentials);
    expect(await e2e.db.workspace.count({ where: { name: squatter.workspaceName } })).toBe(0);
  });

  it('accepts two companies with the same name', async () => {
    // From another IP: sign-up is throttled per IP.
    const twin = await call(newIp())
      .post('/api/auth/sign-up')
      .send({ ...owner, email: 'other@academie-lumen.fr' });
    expect(twin.status).toBe(202);
    const confirmed = await call(newIp())
      .post('/api/auth/verify-email')
      .send({ token: tokenFrom(lastMail('other@academie-lumen.fr', 'verifyEmail')) });
    expect(confirmed.status).toBe(200);
    expect(await e2e.db.workspace.count({ where: { name: owner.workspaceName } })).toBe(2);
  });

  it('serves /me with a bearer token only', async () => {
    const ok = await call(ip).get('/api/auth/me').set('Authorization', bearer(accessToken));
    expect(ok.status).toBe(200);
    expect(dataOf(ok).permissions).toContain('billing:manage');

    expectError(await call(ip).get('/api/auth/me'), ERRORS.nest.unauthorized);
    expectError(
      await call(ip).get('/api/auth/me').set('Authorization', bearer('not.a.jwt')),
      ERRORS.nest.unauthorized,
    );
  });

  it('requires the CSRF header and a trusted origin to refresh', async () => {
    const noHeader = await call(ip)
      .post('/api/auth/refresh')
      .set('Origin', ORIGIN)
      .set('Cookie', pair(refreshCookie));
    expectError(noHeader, ERRORS.auth.invalidOrigin);

    const foreign = await call(ip)
      .post('/api/auth/refresh')
      .set('Origin', 'https://evil.example')
      .set(CSRF_HEADER, CSRF_HEADER_VALUE)
      .set('Cookie', pair(refreshCookie));
    expectError(foreign, ERRORS.auth.invalidOrigin);
  });

  it('rotates the refresh token and revokes the family when an old one is replayed', async () => {
    const refresh = (cookie: string) =>
      call(ip)
        .post('/api/auth/refresh')
        .set('Origin', ORIGIN)
        .set(CSRF_HEADER, CSRF_HEADER_VALUE)
        .set('Cookie', pair(cookie));

    const rotated = await refresh(refreshCookie);
    expect(rotated.status).toBe(200);
    const nextCookie = cookieOf(rotated, 'nexus_rt');
    expect(pair(nextCookie)).not.toBe(pair(refreshCookie));

    // The stolen (previous) token is replayed: the whole family dies, the cookie is cleared.
    const replay = await refresh(refreshCookie);
    expectError(replay, ERRORS.auth.sessionExpired);
    expect(cookieOf(replay, 'nexus_rt')).toMatch(/Expires=Thu, 01 Jan 1970/);

    expectError(await refresh(nextCookie), ERRORS.auth.sessionExpired);
    const me = await call(ip)
      .get('/api/auth/me')
      .set('Authorization', bearer(dataOf(rotated).accessToken as string));
    expectError(me, ERRORS.nest.unauthorized);
  });

  it('signs in again and signs out of the current device', async () => {
    const res = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: owner.email, password: PASSWORD });
    expect(res.status).toBe(200);
    accessToken = dataOf(res).accessToken as string;
    refreshCookie = cookieOf(res, 'nexus_rt');

    const out = await call(ip)
      .post('/api/auth/sign-out')
      .set('Origin', ORIGIN)
      .set(CSRF_HEADER, CSRF_HEADER_VALUE)
      .set('Cookie', pair(refreshCookie));
    expect(out.status).toBe(200);
    expectError(
      await call(ip).get('/api/auth/me').set('Authorization', bearer(accessToken)),
      ERRORS.nest.unauthorized,
    );
  });

  it('resets the password through the emailed link and revokes every session', async () => {
    const signedIn = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: owner.email, password: PASSWORD });
    const oldAccess = dataOf(signedIn).accessToken as string;

    const unknown = await call(ip).post('/api/auth/forgot-password').send({ email: 'nobody@x.io' });
    const known = await call(ip).post('/api/auth/forgot-password').send({ email: owner.email });
    expect([unknown.status, known.status]).toEqual([202, 202]);
    const { timestamp: _t1, ...unknownBody } = unknown.body as Record<string, unknown>;
    const { timestamp: _t2, ...knownBody } = known.body as Record<string, unknown>;
    expect(unknownBody).toEqual(knownBody);

    const token = tokenFrom(lastMail(owner.email, 'resetPassword'));
    const newPassword = 'Lumen-2027!';
    const reset = await call(ip)
      .post('/api/auth/reset-password')
      .send({ token, password: newPassword });
    expect(reset.status).toBe(200);
    // Masked address of the confirmation: same domain, never the full address.
    const { emailHint } = (reset.body as { data: { emailHint: string } }).data;
    expect(emailHint).toContain('•••');
    expect(emailHint.endsWith(owner.email.slice(owner.email.indexOf('@')))).toBe(true);
    expect(emailHint).not.toBe(owner.email);
    expect(lastMail(owner.email, 'passwordChanged')).toBeDefined();

    expectError(
      await call(ip).get('/api/auth/me').set('Authorization', bearer(oldAccess)),
      ERRORS.nest.unauthorized,
    );
    expectError(
      await call(ip).post('/api/auth/sign-in').send({ email: owner.email, password: PASSWORD }),
      ERRORS.auth.invalidCredentials,
    );
    owner.password = newPassword;
  });

  it('locks the account after repeated wrong passwords', async () => {
    await e2e.resetRateLimits(); // independent of the failures above
    const victim = { email: owner.email, password: 'Wrong-pass1!' };
    for (let i = 0; i < 5; i++) {
      expectError(
        await call(newIp()).post('/api/auth/sign-in').send(victim),
        ERRORS.auth.invalidCredentials,
      );
    }
    // Even the right password is refused while locked, from any IP.
    const locked = await call(newIp())
      .post('/api/auth/sign-in')
      .send({ email: owner.email, password: owner.password });
    expectError(locked, ERRORS.auth.tooManyAttempts);
    expect(Number(locked.headers['retry-after'])).toBeGreaterThan(0);
  });

  afterAll(() => e2e.resetRateLimits());
});

describe('Members and invitations (e2e)', () => {
  const ip = newIp();
  let ownerToken: string;
  let adminToken: string;
  let agentToken: string;
  let ownerMemberId: string;
  let agentMemberId: string;

  async function invite(token: string, email: string, role: string): Promise<string> {
    const res = await call(ip)
      .post('/api/workspace/invitations')
      .set('Authorization', bearer(token))
      .send({ email, role });
    expect(res.status).toBe(201);
    return tokenFrom(lastMail(email, 'invitation'));
  }

  async function accept(token: string, name: string): Promise<string> {
    const res = await call(ip)
      .post('/api/invitations/accept')
      .send({ token, name, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(cookieOf(res, 'nexus_rt')).toBeDefined();
    return dataOf(res).accessToken as string;
  }

  beforeAll(async () => {
    const res = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: 'ines@academie-lumen.fr', password: 'Lumen-2027!' });
    expect(res.status).toBe(200);
    ownerToken = dataOf(res).accessToken as string;
  });

  it('invites an Admin, who previews then accepts the invitation', async () => {
    const token = await invite(ownerToken, 'karim@academie-lumen.fr', 'ADMIN');

    const preview = await call(ip).post('/api/invitations/preview').send({ token });
    expect(preview.status).toBe(200);
    expect(dataOf(preview)).toMatchObject({
      email: 'karim@academie-lumen.fr',
      role: 'ADMIN',
      workspaceName: 'Académie Lumen',
    });

    adminToken = await accept(token, 'Karim Haddad');
    expectError(
      await call(ip)
        .post('/api/invitations/accept')
        .send({ token, name: 'Again', password: PASSWORD }),
      ERRORS.auth.invalidOrExpiredLink,
    );
  });

  it('lets an Admin invite an Agent but not another Admin', async () => {
    const res = await call(ip)
      .post('/api/workspace/invitations')
      .set('Authorization', bearer(adminToken))
      .send({ email: 'other-admin@academie-lumen.fr', role: 'ADMIN' });
    expectError(res, ERRORS.member.roleNotManageable);

    agentToken = await accept(await invite(adminToken, 'sami@academie-lumen.fr', 'AGENT'), 'Sami');
  });

  it('refuses to invite an existing member', async () => {
    const res = await call(ip)
      .post('/api/workspace/invitations')
      .set('Authorization', bearer(ownerToken))
      .send({ email: 'sami@academie-lumen.fr', role: 'AGENT' });
    expectError(res, ERRORS.member.emailAlreadyMember);
  });

  it('keeps member management away from Agents', async () => {
    const res = await call(ip)
      .get('/api/workspace/members')
      .set('Authorization', bearer(agentToken));
    expectError(res, ERRORS.nest.accessDenied);
  });

  it('lists the members for an Admin', async () => {
    const res = await call(ip)
      .get('/api/workspace/members')
      .set('Authorization', bearer(adminToken));
    expect(res.status).toBe(200);
    const nodes = dataOf(res).nodes as { id: string; role: string; email: string }[];
    expect(nodes.map((m) => m.role).sort()).toEqual(['ADMIN', 'AGENT', 'OWNER']);
    ownerMemberId = nodes.find((m) => m.role === 'OWNER')!.id;
    agentMemberId = nodes.find((m) => m.role === 'AGENT')!.id;
  });

  it('counts the team for the summary cards', async () => {
    const res = await call(ip)
      .get('/api/workspace/members/summary')
      .set('Authorization', bearer(adminToken));
    expect(res.status).toBe(200);
    expect(dataOf(res)).toEqual({
      active: 3,
      suspended: 0,
      invited: expect.any(Number) as number,
      byRole: { OWNER: 1, ADMIN: 1, SUPERVISOR: 0, AGENT: 1 },
    });
  });

  it('returns one member of the workspace', async () => {
    const res = await call(ip)
      .get(`/api/workspace/members/${agentMemberId}`)
      .set('Authorization', bearer(adminToken));
    expect(res.status).toBe(200);
    expect(dataOf(res)).toMatchObject({
      id: agentMemberId,
      role: 'AGENT',
      email: 'sami@academie-lumen.fr',
    });

    const unknown = await call(ip)
      .get('/api/workspace/members/00000000-0000-4000-8000-000000000000')
      .set('Authorization', bearer(adminToken));
    expectError(unknown, ERRORS.member.memberNotFound);
  });

  it('protects the Owner from Admins', async () => {
    const res = await call(ip)
      .post(`/api/workspace/members/${ownerMemberId}/suspend`)
      .set('Authorization', bearer(adminToken));
    expectError(res, ERRORS.member.roleNotManageable);
  });

  it('suspends an Agent, whose access stops immediately', async () => {
    const res = await call(ip)
      .post(`/api/workspace/members/${agentMemberId}/suspend`)
      .set('Authorization', bearer(adminToken));
    expect(res.status).toBe(200);

    // Sessions are revoked: the previous access token no longer works.
    expectError(
      await call(ip).get('/api/auth/me').set('Authorization', bearer(agentToken)),
      ERRORS.nest.unauthorized,
    );
    expectError(
      await call(ip)
        .post('/api/auth/sign-in')
        .send({ email: 'sami@academie-lumen.fr', password: PASSWORD }),
      ERRORS.auth.accountSuspended,
    );
  });

  it('reactivates the Agent', async () => {
    const res = await call(ip)
      .post(`/api/workspace/members/${agentMemberId}/reactivate`)
      .set('Authorization', bearer(adminToken));
    expect(res.status).toBe(200);
    const signIn = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: 'sami@academie-lumen.fr', password: PASSWORD });
    expect(signIn.status).toBe(200);
  });

  it('tells what happened to a member, without the IP or the device', async () => {
    const res = await call(ip)
      .get(`/api/workspace/members/${agentMemberId}/activity`)
      .set('Authorization', bearer(adminToken));
    expect(res.status).toBe(200);
    const entries = dataOf(res) as unknown as Record<string, unknown>[];

    // Most recent first: signed in again, reactivated and suspended by Karim, joined.
    expect(entries.map((e) => e.type)).toEqual(['SIGNED_IN', 'REACTIVATED', 'SUSPENDED', 'JOINED']);
    expect(entries[1]).toMatchObject({ actorName: 'Karim Haddad' });
    expect(entries[0]).toMatchObject({ actorName: null, fromRole: null, toRole: null });
    expect(Object.keys(entries[0]!).sort()).toEqual([
      'actorName',
      'at',
      'fromRole',
      'id',
      'toRole',
      'type',
    ]);
  });

  it('never exposes another workspace', async () => {
    const other = newIp();
    await call(other).post('/api/auth/sign-up').send({
      name: 'Léa Martin',
      email: 'lea@boutique-nova.fr',
      password: PASSWORD,
      workspaceName: 'Boutique Nova',
      teamSize: 'SIZE_1_10',
      sector: 'ECOMMERCE',
    });
    const verified = await call(other)
      .post('/api/auth/verify-email')
      .send({ token: tokenFrom(lastMail('lea@boutique-nova.fr', 'verifyEmail')) });
    const leaToken = dataOf(verified).accessToken as string;

    const list = await call(other)
      .get('/api/workspace/members')
      .set('Authorization', bearer(leaToken));
    expect((dataOf(list).nodes as unknown[]).length).toBe(1);

    expectError(
      await call(other)
        .get(`/api/workspace/members/${agentMemberId}`)
        .set('Authorization', bearer(leaToken)),
      ERRORS.member.memberNotFound,
    );

    expectError(
      await call(other)
        .get(`/api/workspace/members/${agentMemberId}/activity`)
        .set('Authorization', bearer(leaToken)),
      ERRORS.member.memberNotFound,
    );

    const crossTenant = await call(other)
      .post(`/api/workspace/members/${agentMemberId}/suspend`)
      .set('Authorization', bearer(leaToken));
    expectError(crossTenant, ERRORS.member.memberNotFound);
  });

  it('never tells the inviter that an address has an account elsewhere', async () => {
    // lea@boutique-nova.fr owns another workspace: invited like anyone else.
    const token = await invite(ownerToken, 'lea@boutique-nova.fr', 'AGENT');

    // Only the link holder learns why the invitation cannot be used.
    const preview = await call(ip).post('/api/invitations/preview').send({ token });
    expectError(preview, ERRORS.member.emailAlreadyRegistered);
    const accepted = await call(ip)
      .post('/api/invitations/accept')
      .send({ token, name: 'Léa Martin', password: PASSWORD });
    expectError(accepted, ERRORS.member.emailAlreadyRegistered);
  });

  it('caps the invitations a trial workspace sends per day', async () => {
    const me = await call(ip).get('/api/auth/me').set('Authorization', bearer(ownerToken));
    const workspaceId = (dataOf(me).workspace as { id: string }).id;
    const sent = await e2e.db.invitation.count({ where: { workspaceId } });
    await e2e.db.invitation.createMany({
      data: Array.from({ length: INVITATION_DAILY_LIMIT.TRIAL - sent }, (_, i) => ({
        workspaceId,
        email: `bulk-${i}@academie-lumen.fr`,
        role: 'AGENT' as const,
        tokenHash: `bulk-${i}`,
        expiresAt: new Date(Date.now() + 86_400_000),
      })),
    });

    const res = await call(ip)
      .post('/api/workspace/invitations')
      .set('Authorization', bearer(ownerToken))
      .send({ email: 'one-too-many@academie-lumen.fr', role: 'AGENT' });
    expectError(res, ERRORS.member.invitationLimitReached);
  });
});

describe('Platform auth (e2e)', () => {
  const ip = newIp();
  const email = 'ops@nexus-ai.app';
  let accessToken: string;
  let refreshCookie: string;

  beforeAll(async () => {
    const passwordHash = await e2e.app.get(PasswordService).hash(PASSWORD);
    await e2e.db.platformAdmin.create({ data: { email, name: 'Équipe Nexus', passwordHash } });
  });

  it('refuses a wrong password', async () => {
    const res = await call(ip)
      .post('/api/platform/auth/sign-in')
      .send({ email, password: 'Wrong-pass1!' });
    expectError(res, ERRORS.auth.invalidCredentials);
  });

  it('signs in with password then emailed code', async () => {
    const challenge = await call(ip)
      .post('/api/platform/auth/sign-in')
      .send({ email, password: PASSWORD });
    expect(challenge.status).toBe(200);
    const { challengeId } = dataOf(challenge) as { challengeId: string };
    const code = String(lastMail(email, 'platformSignInCode').data.code);

    const wrongCode = code === '000000' ? '111111' : '000000';
    const wrong = await call(ip)
      .post('/api/platform/auth/verify-code')
      .send({ challengeId, code: wrongCode });
    expectError(wrong, ERRORS.auth.invalidOrExpiredCode);

    const ok = await call(ip).post('/api/platform/auth/verify-code').send({ challengeId, code });
    expect(ok.status).toBe(200);
    expect(dataOf(ok).admin).toMatchObject({ email });
    accessToken = dataOf(ok).accessToken as string;
    refreshCookie = cookieOf(ok, 'nexus_prt');
    expect(refreshCookie).toMatch(/Path=\/api\/platform\/auth/i);

    const replay = await call(ip)
      .post('/api/platform/auth/verify-code')
      .send({ challengeId, code });
    expectError(replay, ERRORS.auth.invalidOrExpiredCode);
  });

  it('serves the console profile and rotates its refresh cookie', async () => {
    const me = await call(ip)
      .get('/api/platform/auth/me')
      .set('Authorization', bearer(accessToken));
    expect(me.status).toBe(200);

    const rotated = await call(ip)
      .post('/api/platform/auth/refresh')
      .set('Origin', ADMIN_ORIGIN)
      .set(CSRF_HEADER, CSRF_HEADER_VALUE)
      .set('Cookie', pair(refreshCookie));
    expect(rotated.status).toBe(200);
  });

  it('keeps the two realms apart', async () => {
    const workspace = await call(ip)
      .post('/api/auth/sign-in')
      .send({ email: 'ines@academie-lumen.fr', password: 'Lumen-2027!' });
    const workspaceToken = dataOf(workspace).accessToken as string;

    expectError(
      await call(ip).get('/api/platform/auth/me').set('Authorization', bearer(workspaceToken)),
      ERRORS.nest.unauthorized,
    );
    expectError(
      await call(ip).get('/api/auth/me').set('Authorization', bearer(accessToken)),
      ERRORS.nest.unauthorized,
    );
  });
});
