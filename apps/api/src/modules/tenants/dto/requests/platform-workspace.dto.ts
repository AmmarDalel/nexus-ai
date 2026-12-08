/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { Plan, TenantStatus } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class GetPlatformWorkspacesQueryDto extends PaginationQueryDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(TenantStatus) status?: TenantStatus;
  @IsOptional() @IsEnum(Plan) plan?: Plan;
}

export class CreateWorkspaceBodyDto {
  @IsString() @MinLength(2) name: string;
  /** Identifiant unique : minuscules, chiffres et tirets */
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug: string;
  @IsEmail() ownerEmail: string;
  @IsEnum(Plan) plan: Plan;
  /** Durée de l'essai en jours (0 = abonnement immédiat) */
  @Type(() => Number) @IsInt() @IsIn([0, 14, 30]) trialDays: number;
  @IsOptional() @IsBoolean() sendInvitation?: boolean;
}

export class ChangePlanBodyDto {
  @IsEnum(Plan) plan: Plan;
}

export class SuspendWorkspaceBodyDto {
  @IsString() @MinLength(3) reason: string;
  @IsOptional() @IsBoolean() notifyOwner?: boolean;
}

export class DeactivateWorkspaceBodyDto {
  @IsString() @MinLength(3) reason: string;
  /** Doit être identique au slug de l'espace */
  @IsString() confirmSlug: string;
}

export class ExceptionalAccessBodyDto {
  /** Référence du ticket de support, ex. SUP-4821 */
  @Matches(/^SUP-\d{3,}$/i) ticketRef: string;
  @IsString() @MinLength(20) justification: string;
  @Type(() => Number) @IsIn([30, 60, 240]) durationMinutes: number;
  @IsOptional() @IsIn(['READ_ONLY', 'READ_CONFIG']) scope?: 'READ_ONLY' | 'READ_CONFIG';
}
