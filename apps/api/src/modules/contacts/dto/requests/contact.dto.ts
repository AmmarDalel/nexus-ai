/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class GetContactsQueryDto extends PaginationQueryDto {
  /** Nom, email ou téléphone */
  @IsOptional() @IsString() search?: string;
}

export class UpdateContactBodyDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(120) name?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString({ each: true }) tags?: string[];
}

export class AddContactNoteBodyDto {
  @IsString() @MinLength(1) @MaxLength(2000) body: string;
}

/** Fusion explicite, jamais automatique (cf. spécifications). */
export class MergeContactsBodyDto {
  @IsString() sourceId: string;
  @IsString() targetId: string;
}
