import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';
import { NormalizeEmail } from 'src/utils/validators/normalize-email.transform';

export class EmailRequestDto {
  @ApiProperty({ example: 'ines@academie-lumen.fr' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string;
}
