/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsEmail, IsIn, IsOptional, IsString } from 'class-validator';
import { ASSIGNABLE_ROLES, type AssignableRole } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class InviteMembersBodyDto {
  @IsEmail({}, { each: true }) @ArrayMinSize(1) @ArrayMaxSize(20) emails: string[];
  /** Le rôle Owner ne s'attribue pas : il se transfère */
  @ApiProperty({ enum: ASSIGNABLE_ROLES }) @IsIn(ASSIGNABLE_ROLES) role: AssignableRole;
  @IsOptional() @IsString() teamId?: string;
}

export class UpdateMemberBodyDto {
  @ApiProperty({ enum: ASSIGNABLE_ROLES, required: false })
  @IsOptional()
  @IsIn(ASSIGNABLE_ROLES)
  role?: AssignableRole;
  @ApiProperty({ enum: ['ACTIVE', 'SUSPENDED'], required: false })
  @IsOptional()
  @IsIn(['ACTIVE', 'SUSPENDED'])
  status?: 'ACTIVE' | 'SUSPENDED';
  @IsOptional() @IsString() teamId?: string;
}
