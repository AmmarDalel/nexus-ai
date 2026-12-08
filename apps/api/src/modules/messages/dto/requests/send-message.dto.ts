/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class SendMessageBodyDto {
  @IsString() @MinLength(1) @MaxLength(4000) body: string;
  /** Note interne : visible par l'équipe uniquement, jamais envoyée au client */
  @IsOptional() @IsBoolean() isInternalNote?: boolean;
}
