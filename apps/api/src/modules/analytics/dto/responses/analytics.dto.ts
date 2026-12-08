/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { Channel } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class RangeDto {
  from: string;
  to: string;
}

export class ConversationCountsDto {
  total: number;
  open: number;
  pending: number;
  resolved: number;
}

export class MessageCountsDto {
  received: number;
  sent: number;
}

export class WorkspaceCountsDto {
  total: number;
  active: number;
  trial: number;
  suspended: number;
}

export class ChannelCountDto {
  @ApiProperty({ enum: Channel }) channel: Channel;
  conversations: number;
}

export class AiStatsDto {
  autoReplies: number;
  /** Part des conversations résolues sans intervention humaine */
  resolutionRate: number;
  /** Part des conversations où un humain a répondu */
  transferRate: number;
}

export class WorkspaceAnalyticsDto {
  range: RangeDto;
  conversations: ConversationCountsDto;
  messages: MessageCountsDto;
  ai: AiStatsDto;
  firstResponseSeconds: number | null;
  @ApiProperty({ type: [ChannelCountDto] }) byChannel: ChannelCountDto[];
}

export class PlatformOverviewDto {
  workspaces: WorkspaceCountsDto;
  users: number;
  mrrCents: number;
  aiConversations30d: number;
  aiCostMicros30d: number;
}

export class AiUsageRowDto {
  day: string;
  provider: string;
  model: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  costMicros: number;
  errors: number;
}
