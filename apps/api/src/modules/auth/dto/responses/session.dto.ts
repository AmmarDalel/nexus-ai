/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { PERMISSIONS, type Permission } from '@nexus/shared';
import { Plan, TenantStatus, WorkspaceRole } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class SessionUserDto {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

export class SessionTenantDto {
  id: string;
  name: string;
  slug: string;
  @ApiProperty({ enum: Plan }) plan: Plan;
  @ApiProperty({ enum: TenantStatus }) status: TenantStatus;
}

export class WorkspaceSessionDto {
  user: SessionUserDto;
  tenant: SessionTenantDto;
  @ApiProperty({ enum: WorkspaceRole }) role: WorkspaceRole;
  @ApiProperty({ enum: PERMISSIONS, isArray: true }) permissions: Permission[];
}

export class SignInResponseDto {
  @ApiProperty({ enum: ['AUTHENTICATED', 'LOGIN_LINK_SENT'] }) status:
    'AUTHENTICATED' | 'LOGIN_LINK_SENT';
  accessToken?: string;
  session?: WorkspaceSessionDto;
  maskedEmail?: string;
  expiresInSeconds?: number;
}

export class AuthenticatedResponseDto {
  @ApiProperty({ enum: ['AUTHENTICATED'] }) status: 'AUTHENTICATED';
  accessToken: string;
  session: WorkspaceSessionDto;
}

export class AccessTokenResponseDto {
  accessToken: string;
}

export class MaskedEmailResponseDto {
  maskedEmail: string;
}

export class InvitationResponseDto {
  email: string;
  workspace: string;
  @ApiProperty({ enum: WorkspaceRole }) role: WorkspaceRole;
  roleLabel: string;
  hasAccount: boolean;
}

export class PlatformSessionDto {
  admin: SessionUserDto;
}

export class PlatformAuthenticatedResponseDto {
  accessToken: string;
  session: PlatformSessionDto;
}
