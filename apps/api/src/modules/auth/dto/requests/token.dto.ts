import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

/** Single-use token taken from an emailed link. */
export class TokenRequestDto {
  @ApiProperty()
  @IsString()
  @Length(20, 128)
  token: string;
}
