/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Processor, WorkerHost } from '@nestjs/bullmq';
import type { Job } from 'bullmq';
import { ConversationsService } from 'src/modules/conversations/services/conversations.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { QUEUES } from 'src/utils/constants/queues.constant';
import type { AiMode, ConversationStatus, Priority } from 'src/utils/enums';
import type { Prisma } from 'src/utils/types';
import type { WorkflowActionDto, WorkflowConditionDto } from '../dto/requests/workflow.dto';
import type { AutomationJob } from '../listeners/automation-dispatcher.listener';

/* -------------------------------------------------------------------------- */
/*                                 Processor                                  */
/* -------------------------------------------------------------------------- */

@Processor(QUEUES.AUTOMATION, { concurrency: 5 })
export class AutomationProcessor extends WorkerHost {
  constructor(
    private readonly db: DatabaseService,
    private readonly conversations: ConversationsService,
  ) {
    super();
  }

  async process(job: Job<AutomationJob>) {
    const { workflowId, tenantId, conversationId, messageId } = job.data;
    const workflow = await this.db.workflow.findFirst({
      where: { id: workflowId, tenantId, enabled: true },
    });
    if (!workflow) return;
    const conversation = await this.db.conversation.findFirst({
      where: { id: conversationId, tenantId },
      include: { contact: true },
    });
    if (!conversation) return;
    const message = messageId
      ? await this.db.message.findUnique({ where: { id: messageId }, select: { body: true } })
      : null;

    const conditions = workflow.conditions as unknown as WorkflowConditionDto[];
    const matches = conditions.every((c) => {
      switch (c.field) {
        case 'channel':
          return conversation.channel === c.value;
        case 'text_contains':
          return (message?.body ?? '').toLowerCase().includes(c.value.toLowerCase());
        case 'contact_tag':
          return conversation.contact.tags.includes(c.value);
        case 'is_new_conversation':
          return String(!!job.data.isNewConversation) === c.value;
      }
    });
    if (!matches) return;

    const execution = await this.db.execution.create({
      data: { tenantId, workflowId, context: job.data as unknown as Prisma.InputJsonValue },
    });
    try {
      for (const a of workflow.actions as unknown as WorkflowActionDto[])
        await this.apply(tenantId, conversationId, conversation.contactId, a);
      await this.db.execution.update({
        where: { id: execution.id },
        data: { status: 'SUCCEEDED', finishedAt: new Date() },
      });
    } catch (e) {
      await this.db.execution.update({
        where: { id: execution.id },
        data: { status: 'FAILED', error: (e as Error).message, finishedAt: new Date() },
      });
    }
  }

  private async apply(
    tenantId: string,
    conversationId: string,
    contactId: string,
    a: WorkflowActionDto,
  ) {
    switch (a.type) {
      case 'assign':
        return this.conversations.assign(tenantId, conversationId, a.value, null);
      case 'set_priority':
        return this.db.conversation.update({
          where: { id: conversationId },
          data: { priority: a.value as Priority },
        });
      case 'set_status':
        return this.db.conversation.update({
          where: { id: conversationId },
          data: { status: a.value as ConversationStatus },
        });
      case 'set_ai_mode':
        return this.db.conversation.update({
          where: { id: conversationId },
          data: { aiMode: a.value as AiMode },
        });
      case 'add_contact_tag':
        return this.db.contact.update({
          where: { id: contactId },
          data: { tags: { push: a.value } },
        });
    }
  }
}
