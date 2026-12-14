import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, Matches } from 'class-validator';

export class VerifyPlatformCodeRequestDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  challengeId: string;

  @ApiProperty({ example: '482913' })
  @Matches(/^\d{6}$/, { message: 'code must be 6 digits' })
  code: string;
}
