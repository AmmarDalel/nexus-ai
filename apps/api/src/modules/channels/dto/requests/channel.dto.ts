/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { CHANNELS, type Channel } from '@nexus/shared';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class CreateWebChatBodyDto {
  @IsOptional() @IsString() @MaxLength(60) displayName?: string;
}

export class WidgetMessageBodyDto {
  /** Identifiant anonyme du visiteur, généré par le widget */
  @IsString() @MinLength(8) @MaxLength(64) visitorId: string;
  @IsOptional() @IsString() @MaxLength(80) name?: string;
  @IsString() @MinLength(1) @MaxLength(2000) text: string;
}

export class MetaAuthorizeQueryDto {
  @ApiProperty({ enum: CHANNELS }) @IsIn(CHANNELS) channel: Channel;
}

export class MetaCallbackBodyDto {
  @IsString() code: string;
  @IsString() state: string;
}
