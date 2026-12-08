/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export const AI_PROVIDERS = ['anthropic', 'openai'] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

export class UpdateAssistantBodyDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(40) name?: string;
  /** 'auto' = langue du client */
  @IsOptional() @IsString() language?: string;
  @ApiProperty({ enum: AI_PROVIDERS, required: false })
  @IsOptional()
  @IsIn(AI_PROVIDERS)
  provider?: AiProvider;
  @IsOptional() @IsString() model?: string;
  /** Réponse automatique (sinon : suggestions Copilot uniquement) */
  @IsOptional() @IsBoolean() autoReply?: boolean;
  /** En dessous de ce seuil, l'IA propose au lieu de répondre */
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(1) confidenceThreshold?: number;
  @IsOptional() @IsString() @MaxLength(8000) systemPrompt?: string;
  @IsOptional() @IsString() @MaxLength(500) handoffMessage?: string;
}

export const COPILOT_ACTIONS = [
  'suggest',
  'summarize',
  'rephrase',
  'fix',
  'formal',
  'translate',
] as const;
export type CopilotAction = (typeof COPILOT_ACTIONS)[number];

export class CopilotBodyDto {
  @ApiProperty({ enum: COPILOT_ACTIONS }) @IsIn(COPILOT_ACTIONS) action: CopilotAction;
  /** Brouillon à retravailler (rephrase, fix, formal, translate) */
  @IsOptional() @IsString() @MaxLength(4000) text?: string;
  @IsOptional() @IsString() targetLanguage?: string;
}

export class UpdateAiProviderBodyDto {
  @IsOptional() @IsBoolean() enabled?: boolean;
  @IsOptional() @IsString() defaultModel?: string;
  @ApiProperty({ enum: AI_PROVIDERS, required: false, nullable: true })
  @IsOptional()
  @IsIn(AI_PROVIDERS)
  fallback?: AiProvider;
  /** Clé chiffrée au repos ; jamais renvoyée par l'API */
  @IsOptional() @IsString() @MinLength(10) apiKey?: string;
}
