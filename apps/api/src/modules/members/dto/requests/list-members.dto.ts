import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  MEMBER_STATUSES,
  type MemberStatus,
  WORKSPACE_ROLES,
  type WorkspaceRole,
} from '@nexus/shared';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationRequestDto } from 'src/common/dto/pagination-query.dto';

export class ListMembersRequestDto extends PaginationRequestDto {
  @ApiPropertyOptional({ description: 'Searches the name and the email' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ enum: WORKSPACE_ROLES })
  @IsOptional()
  @IsIn(WORKSPACE_ROLES)
  role?: WorkspaceRole;

  @ApiPropertyOptional({ enum: MEMBER_STATUSES })
  @IsOptional()
  @IsIn(MEMBER_STATUSES)
  status?: MemberStatus;
}
