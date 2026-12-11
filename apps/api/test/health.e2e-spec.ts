import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from 'src/app.module';
import { configureApp } from 'src/app.setup';

// Requires the local infrastructure (pnpm infra:up) and apps/api/.env.test.
describe('Health (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('GET /health is public and returns the success envelope', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect((res.body as { success: boolean }).success).toBe(true);
  });
});
