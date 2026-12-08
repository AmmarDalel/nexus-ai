/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from 'src/modules/database/database.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Prix indicatifs en micro-dollars par million de jetons (entrée, sortie), à ajuster dans la console. */
const PRICING: Array<{ match: RegExp; input: number; output: number }> = [
  { match: /haiku/, input: 1_000_000, output: 5_000_000 },
  { match: /sonnet/, input: 3_000_000, output: 15_000_000 },
  { match: /opus/, input: 15_000_000, output: 75_000_000 },
  { match: /gpt-5-mini|mini/, input: 250_000, output: 2_000_000 },
  { match: /gpt/, input: 1_250_000, output: 10_000_000 },
];

export interface UsageRecord {
  tenantId: string;
  conversationId?: string;
  provider: string;
  model: string;
  feature: 'auto-reply' | 'copilot' | 'summary' | 'embedding';
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  success: boolean;
}

@Injectable()
export class AiUsageService {
  private readonly logger = new Logger(AiUsageService.name);

  constructor(private readonly db: DatabaseService) {}

  async record(r: UsageRecord): Promise<void> {
    const p = PRICING.find((x) => x.match.test(r.model)) ?? { input: 0, output: 0 };
    const costMicros = Math.round(
      (r.inputTokens * p.input + r.outputTokens * p.output) / 1_000_000,
    );
    try {
      await this.db.aIUsage.create({ data: { ...r, costMicros } });
    } catch (e) {
      this.logger.warn(`Usage IA non enregistré : ${(e as Error).message}`);
    }
  }
}
