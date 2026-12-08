/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponseDto } from 'src/common/dto/pagination-response.dto';
import { AiMode, Channel, ConversationStatus, Priority } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class RefDto {
  id: string;
  name: string;
}

export class ConversationItemDto {
  id: string;
  @ApiProperty({ enum: Channel }) channel: Channel;
  @ApiProperty({ enum: ConversationStatus }) status: ConversationStatus;
  @ApiProperty({ enum: Priority }) priority: Priority;
  @ApiProperty({ enum: AiMode }) aiMode: AiMode;
  subject: string | null;
  lastMessageAt: string;
  lastMessagePreview: string | null;
  contact: RefDto;
  assignee: RefDto | null;
}

export class ConversationDetailDto extends ConversationItemDto {
  summary: string | null;
  channelName: string;
  firstResponseAt: string | null;
  createdAt: string;
}

export class GetConversationsResponseDto extends PaginatedResponseDto(ConversationItemDto) {}
