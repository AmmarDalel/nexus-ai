/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from 'src/app.module';
import { HttpExceptionFilter } from 'src/common/filters/http-exception.filter';
import { SuccessResponseInterceptor } from 'src/common/interceptors/success-response.interceptor';
import { TrimPipe } from 'src/common/pipes/trim.pipe';
import { setupSwagger } from 'src/modules/config/swagger.config';

/* -------------------------------------------------------------------------- */
/*                                 Bootstrap                                  */
/* -------------------------------------------------------------------------- */

async function bootstrap() {
  // rawBody : nécessaire pour vérifier la signature HMAC des webhooks Meta.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
    bufferLogs: true,
  });
  const config = app.get(ConfigService);

  app.use(cookieParser());
  app.set('trust proxy', 1);
  app.use(helmet());
  app.setGlobalPrefix(config.getOrThrow<string>('app.globalPrefix'), { exclude: ['health'] });
  app.enableCors({ origin: config.getOrThrow<string[]>('app.corsOrigins'), credentials: true });
  app.useGlobalPipes(
    new TrimPipe(),
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(config));
  app.useGlobalInterceptors(new SuccessResponseInterceptor(app.get(Reflector)));
  app.enableShutdownHooks();
  setupSwagger(app);

  const port = config.getOrThrow<number>('app.port');
  await app.listen(port);
  Logger.log(`API Nexus AI prête sur http://localhost:${port} (docs : /docs)`, 'Bootstrap');
}

void bootstrap();
