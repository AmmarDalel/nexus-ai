/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export const WORKFLOW_TRIGGERS = [
  'conversation.created',
  'message.received',
  'conversation.resolved',
] as const;
export const CONDITION_FIELDS = [
  'channel',
  'text_contains',
  'contact_tag',
  'is_new_conversation',
] as const;
export const ACTION_TYPES = [
  'assign',
  'set_priority',
  'set_status',
  'set_ai_mode',
  'add_contact_tag',
] as const;

export class WorkflowConditionDto {
  @ApiProperty({ enum: CONDITION_FIELDS })
  @IsIn(CONDITION_FIELDS)
  field: (typeof CONDITION_FIELDS)[number];
  @IsString() value: string;
}

export class WorkflowActionDto {
  @ApiProperty({ enum: ACTION_TYPES }) @IsIn(ACTION_TYPES) type: (typeof ACTION_TYPES)[number];
  /** membershipId, priorité, statut, mode IA ou tag selon le type */
  @IsString() value: string;
}

export class CreateWorkflowBodyDto {
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @ApiProperty({ enum: WORKFLOW_TRIGGERS })
  @IsIn(WORKFLOW_TRIGGERS)
  trigger: (typeof WORKFLOW_TRIGGERS)[number];
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => WorkflowConditionDto)
  conditions: WorkflowConditionDto[];
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => WorkflowActionDto)
  actions: WorkflowActionDto[];
  @IsOptional() @IsBoolean() enabled?: boolean;
}

export class UpdateWorkflowBodyDto extends PartialType(CreateWorkflowBodyDto) {}
