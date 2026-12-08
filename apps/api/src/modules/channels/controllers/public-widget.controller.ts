/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from 'src/common/decorators/public.decorator';
import { AppException } from 'src/common/exceptions/app.exception';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { PUBLIC_WIDGET_ROUTES as R } from 'src/utils/constants/routes/channel.constant';
import { WidgetMessageBodyDto } from '../dto/requests/channel.dto';
import { ChannelsService } from '../services/channels.service';
import { InboundQueueService } from '../services/inbound-queue.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

/** API publique du widget de chat intégré au site du client. */
@ApiTags('Public · Widget')
@Controller(R.BASE)
@Public()
@Throttle({ default: { ttl: 60_000, limit: 30 } })
export class PublicWidgetController {
  constructor(
    private readonly channels: ChannelsService,
    private readonly inbound: InboundQueueService,
  ) {}

  @Post(R.POST_MESSAGE.path)
  @HttpCode(R.POST_MESSAGE.status)
  @ResponseMessage(R.POST_MESSAGE.responseMessage)
  @SwaggerResponse({ ...R.POST_MESSAGE })
  async postMessage(
    @Param('publicKey') publicKey: string,
    @Body() dto: WidgetMessageBodyDto,
  ): Promise<void> {
    const c = await this.channels.findByExternal('WEB_CHAT', publicKey);
    if (!c) throw new AppException(ERRORS.channel.widgetNotFound);
    if (c.status !== 'CONNECTED') throw new AppException(ERRORS.channel.widgetDisabled);
    await this.inbound.enqueue('WEB_CHAT', { publicKey, ...dto });
  }
}
