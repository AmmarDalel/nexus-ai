import { ApiProperty } from '@nestjs/swagger';
import { WORKSPACE_ROLES, type WorkspaceRole } from '@nexus/shared';
import { IsEmail, IsIn, MaxLength } from 'class-validator';
import { NormalizeEmail } from 'src/utils/validators/normalize-email.transform';

export class InviteMemberRequestDto {
  @ApiProperty({ example: 'yanis@academie-lumen.fr' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ enum: WORKSPACE_ROLES })
  @IsIn(WORKSPACE_ROLES)
  role: WorkspaceRole;
}
