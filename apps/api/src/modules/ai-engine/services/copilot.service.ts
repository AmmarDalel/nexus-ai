/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { AIMessage } from '@langchain/core/messages';
import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { ConversationsService } from 'src/modules/conversations/services/conversations.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { CopilotBodyDto } from '../dto/requests/ai.dto';
import type { CopilotResultDto } from '../dto/responses/ai.dto';
import { AiUsageService } from './ai-usage.service';
import { LlmProviderService } from './llm-provider.service';
import { ReplyGraphService } from './reply-graph.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const INSTRUCTIONS: Record<
  Exclude<CopilotBodyDto['action'], 'suggest' | 'summarize'>,
  (lang: string) => string
> = {
  rephrase: () => 'Reformule ce message de façon plus claire et chaleureuse, sans changer le sens.',
  fix: () => 'Corrige l’orthographe et la grammaire de ce message, sans rien changer d’autre.',
  formal: () => 'Réécris ce message sur un ton professionnel et courtois.',
  translate: (lang) => `Traduis ce message en ${lang}, sans commentaire.`,
};

/** Aide à la rédaction pour l'équipe : suggestion, résumé, reformulation, correction, traduction. */
@Injectable()
export class CopilotService {
  constructor(
    private readonly db: DatabaseService,
    private readonly conversations: ConversationsService,
    private readonly graph: ReplyGraphService,
    private readonly llm: LlmProviderService,
    private readonly usage: AiUsageService,
  ) {}

  async run(
    user: AuthUser,
    conversationId: string,
    dto: CopilotBodyDto,
  ): Promise<CopilotResultDto> {
    await this.conversations.findOne(user, conversationId); // contrôle du périmètre
    const assistant = await this.db.agentConfig.findUniqueOrThrow({
      where: { tenantId: user.tenantId },
    });
    const history = await this.history(conversationId);

    if (dto.action === 'suggest') {
      const lastCustomer = [...history].reverse().find((m) => m.role === 'customer')?.content ?? '';
      const r = await this.graph.run({
        tenantId: user.tenantId,
        conversationId,
        question: lastCustomer,
        history,
        assistant,
        autoReply: false,
      });
      return { action: dto.action, result: r.answer, confidence: r.confidence };
    }

    const { provider, model, llm } = await this.llm.resolve({
      provider: assistant.provider,
      model: assistant.model,
    });
    const prompt =
      dto.action === 'summarize'
        ? `Résume cette conversation en 3 puces : demande du client, ce qui a été fait, prochaine étape.\n\n${history.map((m) => `${m.role === 'customer' ? 'Client' : 'Équipe'} : ${m.content}`).join('\n')}`
        : `${INSTRUCTIONS[dto.action](dto.targetLanguage ?? 'anglais')}\n\n${dto.text ?? ''}`;
    if (dto.action !== 'summarize' && !dto.text)
      throw new AppException(ERRORS.nest.validation, 'text is required for this action');

    const started = Date.now();
    const res = (await llm.invoke(prompt)) as AIMessage;
    const result =
      typeof res.content === 'string'
        ? res.content
        : res.content.map((c) => ('text' in c ? c.text : '')).join('');
    await this.usage.record({
      tenantId: user.tenantId,
      conversationId,
      provider,
      model,
      feature: dto.action === 'summarize' ? 'summary' : 'copilot',
      inputTokens: res.usage_metadata?.input_tokens ?? 0,
      outputTokens: res.usage_metadata?.output_tokens ?? 0,
      latencyMs: Date.now() - started,
      success: true,
    });
    if (dto.action === 'summarize')
      await this.db.conversation.update({
        where: { id: conversationId },
        data: { summary: result },
      });
    return { action: dto.action, result, confidence: null };
  }

  private async history(conversationId: string) {
    const rows = await this.db.message.findMany({
      where: { conversationId, isInternalNote: false, body: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return rows
      .reverse()
      .map((m) => ({
        role: m.senderType === 'CONTACT' ? ('customer' as const) : ('team' as const),
        content: m.body ?? '',
      }));
  }
}
