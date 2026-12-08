/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/* -------------------------------------------------------------------------- */
/*                                  Swagger                                   */
/* -------------------------------------------------------------------------- */

export function setupSwagger(app: INestApplication) {
  if (process.env.NODE_ENV === 'production') return;
  const config = new DocumentBuilder()
    .setTitle('Nexus AI API')
    .setDescription(
      'AI-powered omnichannel customer support: API for customer workspaces and the Nexus AI console',
    )
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, config));
}
