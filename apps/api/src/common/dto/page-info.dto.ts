import { ApiProperty } from '@nestjs/swagger';

export class PageInfoDto {
  @ApiProperty() currentPage: number;
  @ApiProperty() totalCount: number;
  @ApiProperty() totalPages: number;
  @ApiProperty() hasNextPage: boolean;
  @ApiProperty() hasPreviousPage: boolean;
}
