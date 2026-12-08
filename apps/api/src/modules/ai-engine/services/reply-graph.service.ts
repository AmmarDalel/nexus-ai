/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { AIMessage } from '@langchain/core/messages';
import { Annotation, END, START, StateGraph } from '@langchain/langgraph';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { RetrievalService } from 'src/modules/knowledge-base/services/retrieval.service';
import { AiUsageService } from './ai-usage.service';
import { LlmProviderService } from './llm-provider.service';

/* -------------------------------------------------------------------------- */
/*                       Graphe de réponse (LangGraph)                        */
/* -------------------------------------------------------------------------- */

// retrieve (RAG pgvector) → generate (réponse + confiance) → decide (répondre, proposer ou transférer)

export type ReplyDecision = 'reply' | 'suggest' | 'handoff';

export interface ReplyInput {
  tenantId: string;
  conversationId: string;
  question: string;
  history: Array<{ role: 'customer' | 'team'; content: string }>;
  assistant: {
    name: string;
    language: string;
    provider: string;
    model: string;
    systemPrompt: string;
    confidenceThreshold: number;
  };
  autoReply: boolean;
}

const ReplyState = Annotation.Root({
  input: Annotation<ReplyInput>,
  context: Annotation<string[]>,
  answer: Annotation<string>,
  confidence: Annotation<number>,
  needsHuman: Annotation<boolean>,
  reason: Annotation<string>,
  decision: Annotation<ReplyDecision>,
});
type State = typeof ReplyState.State;

const answerSchema = z.object({
  answer: z.string().describe('Réponse au client, dans sa langue, concise et chaleureuse'),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe('Confiance que la réponse est correcte et complète'),
  needsHuman: z
    .boolean()
    .describe(
      'true si la demande exige un humain (réclamation, remboursement, colère, donnée absente)',
    ),
  reason: z.string().describe('Justification courte, pour l’équipe'),
});

@Injectable()
export class ReplyGraphService {
  private readonly graph;

  constructor(
    private readonly retrieval: RetrievalService,
    private readonly llm: LlmProviderService,
    private readonly usage: AiUsageService,
  ) {
    this.graph = new StateGraph(ReplyState)
      .addNode('retrieve', (s: State) => this.retrieve(s))
      .addNode('generate', (s: State) => this.generate(s))
      .addNode('decide', (s: State) => this.decide(s))
      .addEdge(START, 'retrieve')
      .addEdge('retrieve', 'generate')
      .addEdge('generate', 'decide')
      .addEdge('decide', END)
      .compile();
  }

  async run(input: ReplyInput) {
    const out = await this.graph.invoke({ input });
    return {
      answer: out.answer,
      confidence: out.confidence,
      decision: out.decision,
      reason: out.reason,
      sources: out.context.length,
    };
  }

  private async retrieve(s: State): Promise<Partial<State>> {
    const hits = await this.retrieval.search(s.input.tenantId, s.input.question, 5).catch(() => []);
    return { context: hits.filter((h) => h.score > 0.25).map((h) => `[${h.title}] ${h.content}`) };
  }

  private async generate(s: State): Promise<Partial<State>> {
    const { input } = s;
    const { provider, model, llm } = await this.llm.resolve({
      provider: input.assistant.provider,
      model: input.assistant.model,
    });
    const system = [
      `Tu es ${input.assistant.name}, l'assistant du service client.`,
      input.assistant.language === 'auto'
        ? 'Réponds dans la langue du client.'
        : `Réponds en ${input.assistant.language}.`,
      'Appuie-toi uniquement sur la base de connaissances ci-dessous ; si elle ne couvre pas la question, baisse ta confiance et demande un humain.',
      input.assistant.systemPrompt,
      '--- Base de connaissances ---',
      s.context.length ? s.context.join('\n\n') : '(aucun passage pertinent)',
    ].join('\n');
    const transcript = input.history
      .map((m) => `${m.role === 'customer' ? 'Client' : 'Équipe'} : ${m.content}`)
      .join('\n');

    const started = Date.now();
    const structured = llm.withStructuredOutput(answerSchema, { includeRaw: true });
    const { raw, parsed } = await structured.invoke([
      { role: 'system', content: system },
      { role: 'user', content: `${transcript}\n\nDernier message du client : ${input.question}` },
    ]);
    const meta = (raw as AIMessage).usage_metadata;
    await this.usage.record({
      tenantId: input.tenantId,
      conversationId: input.conversationId,
      provider,
      model,
      feature: 'auto-reply',
      inputTokens: meta?.input_tokens ?? 0,
      outputTokens: meta?.output_tokens ?? 0,
      latencyMs: Date.now() - started,
      success: true,
    });
    const out = answerSchema.parse(parsed);
    return {
      answer: out.answer,
      confidence: out.confidence,
      needsHuman: out.needsHuman,
      reason: out.reason,
    };
  }

  private decide(s: State): Partial<State> {
    if (s.needsHuman) return { decision: 'handoff' };
    if (s.input.autoReply && s.confidence >= s.input.assistant.confidenceThreshold)
      return { decision: 'reply' };
    return { decision: 'suggest' };
  }
}
