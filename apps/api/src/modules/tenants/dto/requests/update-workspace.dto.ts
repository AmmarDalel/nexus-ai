/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsEmail, IsIn, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class UpdateWorkspaceBodyDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80) name?: string;
  @IsOptional() @IsString() @MaxLength(80) sector?: string;
  @IsOptional() @IsString() timezone?: string;
  @IsOptional() @IsIn(['fr', 'en', 'ar']) locale?: string;
  @IsOptional() @IsUrl() website?: string;
  @IsOptional() @IsEmail() supportEmail?: string;
}
