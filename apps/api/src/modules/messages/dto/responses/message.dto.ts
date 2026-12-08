/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { MessageStatus, SenderType } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class MessageItemDto {
  id: string;
  @ApiProperty({ enum: SenderType }) senderType: SenderType;
  senderName: string | null;
  body: string | null;
  @ApiProperty({ enum: MessageStatus }) status: MessageStatus;
  isInternalNote: boolean;
  aiConfidence: number | null;
  createdAt: string;
}
