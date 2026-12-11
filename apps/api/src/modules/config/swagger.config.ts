/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AUTH_COOKIES } from 'src/utils/constants/auth.constant';

/* -------------------------------------------------------------------------- */
/*                                  Swagger                                   */
/* -------------------------------------------------------------------------- */

export function setupSwagger(app: INestApplication) {
  if (app.get(ConfigService).getOrThrow<string>('app.env') === 'production') return;
  const config = new DocumentBuilder()
    .setTitle('Nexus AI API')
    .setDescription(
      'AI-powered omnichannel customer support: API for customer workspaces and the Nexus AI console',
    )
    .setVersion('0.1.0')
    .addBearerAuth()
    .addCookieAuth(AUTH_COOKIES.WORKSPACE.name, undefined, AUTH_COOKIES.WORKSPACE.name)
    .addCookieAuth(AUTH_COOKIES.PLATFORM.name, undefined, AUTH_COOKIES.PLATFORM.name)
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, config));
}
