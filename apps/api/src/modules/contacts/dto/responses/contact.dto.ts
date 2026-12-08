/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponseDto } from 'src/common/dto/pagination-response.dto';
import { Channel } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class ContactIdentityDto {
  @ApiProperty({ enum: Channel }) channel: Channel;
  externalId: string;
  handle: string | null;
}

export class ContactItemDto {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  tags: string[];
  @ApiProperty({ type: [ContactIdentityDto] }) identities: ContactIdentityDto[];
  conversations: number;
  updatedAt: string;
}

export class ContactNoteDto {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export class ContactDetailDto extends ContactItemDto {
  @ApiProperty({ type: [ContactNoteDto] }) notes: ContactNoteDto[];
}

export class GetContactsResponseDto extends PaginatedResponseDto(ContactItemDto) {}
