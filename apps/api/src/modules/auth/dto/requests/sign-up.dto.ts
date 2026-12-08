/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { IsStrongPassword } from 'src/utils/validators/is-strong-password.validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class SignUpBodyDto {
  /** Nom complet */
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsEmail() email: string;
  @IsStrongPassword() password: string;
  /** Nom de l'entreprise (crée l'espace de travail) */
  @IsString() @MinLength(2) @MaxLength(80) workspaceName: string;
}
