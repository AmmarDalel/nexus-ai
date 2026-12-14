/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { CSRF_HEADER } from '@nexus/shared';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { HttpExceptionFilter } from 'src/common/filters/http-exception.filter';
import { SuccessResponseInterceptor } from 'src/common/interceptors/success-response.interceptor';
import { TrimPipe } from 'src/common/pipes/trim.pipe';
import { RealtimeIoAdapter } from 'src/modules/realtime/realtime-io.adapter';
import { HEALTH_ROUTES } from 'src/utils/constants/routes/health.constant';
import type { TrustProxySetting } from 'src/utils/helpers/trust-proxy.helper';

/* -------------------------------------------------------------------------- */
/*                                   Setup                                    */
/* -------------------------------------------------------------------------- */

/** HTTP pipeline shared by the server (main.ts) and the e2e tests: both run the same stack. */
export function configureApp(app: NestExpressApplication): void {
  const config = app.get(ConfigService);

  // Only the configured proxies may set X-Forwarded-For: clients cannot choose their own req.ip.
  app.set('trust proxy', config.getOrThrow<TrustProxySetting>('app.trustProxy'));
  app.use(helmet());
  app.use(cookieParser());
  app.setGlobalPrefix(config.getOrThrow<string>('app.globalPrefix'), {
    exclude: [HEALTH_ROUTES.BASE],
  });
  // Credentials: the refresh cookie. Only our two apps may send them.
  app.enableCors({
    origin: config.getOrThrow<string[]>('app.corsOrigins'),
    credentials: true,
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept-Language', CSRF_HEADER],
    exposedHeaders: ['Retry-After'],
    maxAge: 600,
  });
  app.useWebSocketAdapter(
    new RealtimeIoAdapter(app, config.getOrThrow<string[]>('app.corsOrigins')),
  );
  app.useGlobalPipes(
    new TrimPipe(),
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(config));
  app.useGlobalInterceptors(new SuccessResponseInterceptor(app.get(Reflector)));
}
