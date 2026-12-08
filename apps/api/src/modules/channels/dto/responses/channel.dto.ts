/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { Channel, ConnectionStatus } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class ChannelDto {
  id: string;
  @ApiProperty({ enum: Channel }) channel: Channel;
  externalAccountId: string;
  displayName: string;
  @ApiProperty({ enum: ConnectionStatus }) status: ConnectionStatus;
  lastError: string | null;
  connectedAt: string;
}

export class AuthorizeUrlResponseDto {
  url: string;
}
