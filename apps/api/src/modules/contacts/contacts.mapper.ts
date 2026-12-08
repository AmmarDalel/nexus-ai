/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Contact, ContactIdentity, ContactNote } from 'src/utils/types';
import type { ContactDetailDto, ContactItemDto, ContactNoteDto } from './dto/responses/contact.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

type ContactWithRelations = Contact & {
  identities: ContactIdentity[];
  _count: { conversations: number };
};

export const mapContactToItemDto = (c: ContactWithRelations): ContactItemDto => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  tags: c.tags,
  identities: c.identities.map((i) => ({
    channel: i.channel,
    externalId: i.externalId,
    handle: i.handle,
  })),
  conversations: c._count.conversations,
  updatedAt: c.updatedAt.toISOString(),
});

export const mapNoteToDto = (n: ContactNote): ContactNoteDto => ({
  id: n.id,
  authorId: n.authorId,
  body: n.body,
  createdAt: n.createdAt.toISOString(),
});

export const mapContactToDetailDto = (
  c: ContactWithRelations & { notes: ContactNote[] },
): ContactDetailDto => ({
  ...mapContactToItemDto(c),
  notes: c.notes.map(mapNoteToDto),
});
