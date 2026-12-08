/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Message } from 'src/utils/types';
import type { MessageItemDto } from './dto/responses/message.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export const mapMessageToItemDto = (
  m: Message,
  senderName: string | null = null,
): MessageItemDto => ({
  id: m.id,
  senderType: m.senderType,
  senderName,
  body: m.body,
  status: m.status,
  isInternalNote: m.isInternalNote,
  aiConfidence: m.aiConfidence,
  createdAt: m.createdAt.toISOString(),
});
