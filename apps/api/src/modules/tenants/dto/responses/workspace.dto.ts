/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponseDto } from 'src/common/dto/pagination-response.dto';
import { Plan, TenantStatus } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class WorkspaceDto {
  id: string;
  name: string;
  slug: string;
  sector: string | null;
  timezone: string;
  locale: string;
  logoUrl: string | null;
  website: string | null;
  supportEmail: string | null;
  @ApiProperty({ enum: Plan }) plan: Plan;
  @ApiProperty({ enum: TenantStatus }) status: TenantStatus;
  trialEndsAt: string | null;
  createdAt: string;
}

export class PlatformWorkspaceOwnerDto {
  name: string;
  email: string;
}

export class PlatformWorkspaceItemDto {
  id: string;
  name: string;
  slug: string;
  @ApiProperty({ enum: Plan }) plan: Plan;
  @ApiProperty({ enum: TenantStatus }) status: TenantStatus;
  owner: PlatformWorkspaceOwnerDto | null;
  members: number;
  createdAt: string;
}

export class PlatformWorkspaceDetailDto extends PlatformWorkspaceItemDto {
  suspendReason: string | null;
  trialEndsAt: string | null;
  channels: number;
  conversations30d: number;
  aiCostMicros30d: number;
}

export class GetPlatformWorkspacesResponseDto extends PaginatedResponseDto(
  PlatformWorkspaceItemDto,
) {}
