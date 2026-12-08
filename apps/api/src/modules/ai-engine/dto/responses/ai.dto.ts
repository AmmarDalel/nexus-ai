/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class AssistantDto {
  name: string;
  language: string;
  provider: string;
  model: string;
  autoReply: boolean;
  confidenceThreshold: number;
  systemPrompt: string;
  handoffMessage: string;
  updatedAt: string;
}

export class CopilotResultDto {
  action: string;
  result: string;
  confidence: number | null;
}

export class AiProviderDto {
  provider: string;
  enabled: boolean;
  defaultModel: string;
  fallback: string | null;
  /** Une clé est enregistrée (ou fournie par l'environnement) */
  hasApiKey: boolean;
  updatedAt: string;
}
