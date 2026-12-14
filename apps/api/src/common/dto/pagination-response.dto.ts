/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Type } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { PageInfoResponseDto } from './page-info.dto';

/* -------------------------------------------------------------------------- */
/*                                  Factory                                   */
/* -------------------------------------------------------------------------- */

/** Usage: class ContactsPageResponseDto extends PaginatedResponseDto(ContactResponseDto) {} */
export function PaginatedResponseDto<T>(ItemDto: Type<T>) {
  class Paginated {
    @ApiProperty({ type: PageInfoResponseDto })
    pageInfo: PageInfoResponseDto;

    @ApiProperty({ type: [ItemDto] })
    nodes: T[];
  }
  Object.defineProperty(Paginated, 'name', { value: `Paginated${ItemDto.name}` });
  return Paginated;
}
