/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ChannelConnection } from 'src/utils/types';
import type { ChannelDto } from './dto/responses/channel.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

/** Les jetons chiffrés ne sortent jamais de l'API. */
export const mapConnectionToChannelDto = (c: ChannelConnection): ChannelDto => ({
  id: c.id,
  channel: c.channel,
  externalAccountId: c.externalAccountId,
  displayName: c.displayName,
  status: c.status,
  lastError: c.lastError,
  connectedAt: c.connectedAt.toISOString(),
});
