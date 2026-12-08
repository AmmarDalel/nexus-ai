/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Post, Query, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiExcludeController } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Channel } from '@nexus/shared';
import type { Request } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { RawResponse, ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { AppException } from 'src/common/exceptions/app.exception';
import { ChannelRegistry } from 'src/modules/channels/services/channel.registry';
import { InboundQueueService } from 'src/modules/channels/services/inbound-queue.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { WEBHOOK_META_ROUTES as R } from 'src/utils/constants/routes/channel.constant';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

const META_OBJECTS: Record<string, Channel> = {
  instagram: 'INSTAGRAM',
  page: 'MESSENGER',
  whatsapp_business_account: 'WHATSAPP',
};

/** Webhooks Meta : signature vérifiée, mise en file, réponse 200 immédiate (Meta exige < 20 s). */
@ApiExcludeController()
@Controller(R.BASE)
@Public()
@SkipThrottle()
export class WebhookMetaController {
  constructor(
    private readonly config: ConfigService,
    private readonly registry: ChannelRegistry,
    private readonly inbound: InboundQueueService,
  ) {}

  /** Vérification de l'abonnement : Meta attend hub.challenge en texte brut. */
  @Get(R.VERIFY.path)
  @RawResponse()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ): string {
    if (mode === 'subscribe' && token === this.config.getOrThrow<string>('meta.verifyToken'))
      return challenge;
    throw new AppException(ERRORS.nest.accessDenied);
  }

  @Post(R.RECEIVE.path)
  @HttpCode(R.RECEIVE.status)
  @ResponseMessage(R.RECEIVE.responseMessage)
  async receive(@Req() req: Request, @Body() body: Record<string, unknown>): Promise<void> {
    const channel = META_OBJECTS[typeof body.object === 'string' ? body.object : ''];
    if (!channel) return;
    if (!(await this.registry.get(channel).verifyWebhook(req)))
      throw new AppException(ERRORS.channel.invalidWebhookSignature);
    await this.inbound.enqueue(channel, body);
  }
}
