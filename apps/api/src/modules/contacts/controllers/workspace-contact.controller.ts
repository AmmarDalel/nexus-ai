/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_CONTACT_ROUTES as R } from 'src/utils/constants/routes/contact.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import {
  AddContactNoteBodyDto,
  GetContactsQueryDto,
  MergeContactsBodyDto,
  UpdateContactBodyDto,
} from '../dto/requests/contact.dto';
import {
  ContactDetailDto,
  ContactNoteDto,
  GetContactsResponseDto,
} from '../dto/responses/contact.dto';
import { ContactsService } from '../services/contacts.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Contacts')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('contacts:manage')
export class WorkspaceContactController {
  constructor(private readonly contacts: ContactsService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: GetContactsResponseDto })
  findAll(@CurrentUser() user: AuthUser, @Query() query: GetContactsQueryDto) {
    return this.contacts.findAll(user, query);
  }

  @Post(R.MERGE.path)
  @HttpCode(R.MERGE.status)
  @ResponseMessage(R.MERGE.responseMessage)
  @SwaggerResponse({ ...R.MERGE, type: ContactDetailDto })
  merge(
    @CurrentUser() user: AuthUser,
    @Body() dto: MergeContactsBodyDto,
  ): Promise<ContactDetailDto> {
    return this.contacts.merge(user, dto.sourceId, dto.targetId);
  }

  @Get(R.FIND_ONE.path)
  @HttpCode(R.FIND_ONE.status)
  @ResponseMessage(R.FIND_ONE.responseMessage)
  @SwaggerResponse({ ...R.FIND_ONE, type: ContactDetailDto })
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<ContactDetailDto> {
    return this.contacts.findOne(user, id);
  }

  @Patch(R.UPDATE.path)
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: ContactDetailDto })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateContactBodyDto,
  ): Promise<ContactDetailDto> {
    return this.contacts.update(user, id, dto);
  }

  @Post(R.ADD_NOTE.path)
  @HttpCode(R.ADD_NOTE.status)
  @ResponseMessage(R.ADD_NOTE.responseMessage)
  @SwaggerResponse({ ...R.ADD_NOTE, type: ContactNoteDto })
  addNote(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: AddContactNoteBodyDto,
  ): Promise<ContactNoteDto> {
    return this.contacts.addNote(user, id, dto.body);
  }
}
