import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request, { type Response, type Test as SuperTest } from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from 'src/app.module';
import { configureApp } from 'src/app.setup';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { RedisService } from 'src/modules/redis/redis.service';
import { ObjectStorageService } from 'src/modules/storage/object-storage.service';
import { InMemoryStorage } from './in-memory-storage';

/* -------------------------------------------------------------------------- */
/*                                  Harness                                   */
/* -------------------------------------------------------------------------- */

// Requires the local infrastructure (pnpm infra:up) and apps/api/.env.test (nexus_test database).
// Runs the real HTTP pipeline (configureApp) on a wiped database. Only the external providers are
// replaced: the mail queue, so that tests read the links and codes that would have been emailed,
// and the CDN storage, held in memory.

export interface SentMail {
  to: string;
  template: string;
  data: Record<string, unknown>;
}

export interface E2eApp {
  app: NestExpressApplication;
  db: DatabaseService;
  /** HTTP client acting from the given IP (trust proxy), see newIp. */
  call: (
    ip: string,
  ) => Record<'get' | 'post' | 'put' | 'patch' | 'delete', (url: string) => SuperTest>;
  lastMail: (to: string, template: string) => SentMail;
  storage: InMemoryStorage;
  resetRateLimits: () => Promise<unknown>;
}

export async function startE2eApp(): Promise<E2eApp> {
  const outbox: SentMail[] = [];
  const storage = new InMemoryStorage();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MailService)
    .useValue({
      send: (to: string, template: string, data: Record<string, unknown>) => {
        outbox.push({ to, template, data });
        return Promise.resolve();
      },
    })
    .overrideProvider(ObjectStorageService)
    .useValue(storage)
    .compile();

  const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
  configureApp(app);
  await app.init();

  const db = app.get(DatabaseService);
  const redis = app.get(RedisService).client;
  const [row] = await db.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
  if (row?.name !== 'nexus_test') {
    await app.close();
    throw new Error(`Refusing to wipe "${row?.name}": e2e tests need the nexus_test database`);
  }
  await db.$executeRawUnsafe(
    'TRUNCATE "Workspace", "User", "PlatformAdmin", "AuditLog" RESTART IDENTITY CASCADE',
  );
  await redis.flushdb();

  const server = app.getHttpServer() as App;
  return {
    app,
    db,
    call: (ip) => {
      const agent = request(server);
      const from = (t: SuperTest) => t.set('X-Forwarded-For', ip);
      return {
        get: (url) => from(agent.get(url)),
        post: (url) => from(agent.post(url)),
        put: (url) => from(agent.put(url)),
        patch: (url) => from(agent.patch(url)),
        delete: (url) => from(agent.delete(url)),
      };
    },
    lastMail: (to, template) => {
      const mail = [...outbox].reverse().find((m) => m.to === to && m.template === template);
      if (!mail) throw new Error(`No "${template}" mail sent to ${to}`);
      return mail;
    },
    storage,
    resetRateLimits: () => redis.flushdb(),
  };
}

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

export const ORIGIN = 'http://localhost:5173';
export const ADMIN_ORIGIN = 'http://localhost:5174';
export const PASSWORD = 'Lumen-2026!';

let ipCounter = 0;
/** Each actor gets its own client IP, so the per-IP throttles do not interfere between tests. */
export const newIp = () => `203.0.113.${++ipCounter}`;

export const bearer = (token: string) => `Bearer ${token}`;

/** Payload of the success envelope. */
export const dataOf = (res: Response) => (res.body as { data: Record<string, unknown> }).data;

export function expectError(res: Response, error: { code: number; status: number }) {
  expect({
    status: res.status,
    code: (res.body as { error?: { code: number } }).error?.code,
  }).toEqual({ status: error.status, code: error.code });
}

/** Token of the link in an emailed message. */
export function tokenFrom(mail: SentMail): string {
  const token = new URL(String(mail.data.url)).searchParams.get('token');
  if (!token) throw new Error('Mail link without token');
  return token;
}

/** Full Set-Cookie header of the given cookie. */
export function cookieOf(res: Response, name: string): string {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
  const cookie = raw?.find((c) => c.startsWith(`${name}=`));
  if (!cookie) throw new Error(`No ${name} cookie in the response`);
  return cookie;
}

/** "name=value" of a Set-Cookie header, to send back as Cookie. */
export const pair = (setCookie: string) => setCookie.split(';')[0]!;
