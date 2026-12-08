/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Type } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { PageInfoDto } from './page-info.dto';

/* -------------------------------------------------------------------------- */
/*                                  Factory                                   */
/* -------------------------------------------------------------------------- */

/** Usage: class GetContactsResponseDto extends PaginatedResponseDto(ContactItemDto) {} */
export function PaginatedResponseDto<T>(ItemDto: Type<T>) {
  class Paginated {
    @ApiProperty({ type: PageInfoDto })
    pageInfo: PageInfoDto;

    @ApiProperty({ type: [ItemDto] })
    nodes: T[];
  }
  Object.defineProperty(Paginated, 'name', { value: `Paginated${ItemDto.name}` });
  return Paginated;
}
