/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { PaginatedResponseDto } from 'src/common/dto/pagination-response.dto';
import { WorkspaceMemberResponseDto } from './workspace-member.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class WorkspaceMembersPageResponseDto extends PaginatedResponseDto(
  WorkspaceMemberResponseDto,
) {}
