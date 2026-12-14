import { ApiProperty } from '@nestjs/swagger';

export class PageInfoResponseDto {
  @ApiProperty() currentPage: number;
  @ApiProperty() totalCount: number;
  @ApiProperty() totalPages: number;
  @ApiProperty() hasNextPage: boolean;
  @ApiProperty() hasPreviousPage: boolean;
}
