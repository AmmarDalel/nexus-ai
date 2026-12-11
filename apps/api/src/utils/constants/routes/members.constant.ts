/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpStatus } from '@nestjs/common';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constant';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

const AUTHENTICATED = [ERRORS.nest.unauthorized, ERRORS.nest.accessDenied] as const;
const MANAGE_MEMBER = [
  ...AUTHENTICATED,
  ERRORS.member.memberNotFound,
  ERRORS.member.cannotManageSelf,
  ERRORS.member.roleNotManageable,
] as const;
const MANAGE_INVITATION = [
  ...AUTHENTICATED,
  ERRORS.member.invitationNotFound,
  ERRORS.member.roleNotManageable,
] as const;

export const WORKSPACE_MEMBER_ROUTES = {
  BASE: 'workspace/members',
  LIST: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.LIST,
    description: 'List the members of the workspace',
    errors: [ERRORS.nest.validation, ...AUTHENTICATED],
  },
  SUMMARY: {
    path: 'summary',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.SUMMARY,
    description: 'Head count of the workspace: by status, by role, pending invitations',
    errors: AUTHENTICATED,
  },
  DETAIL: {
    path: ':memberId',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.DETAIL,
    description: 'One member of the workspace',
    errors: [ERRORS.nest.validation, ...AUTHENTICATED, ERRORS.member.memberNotFound],
  },
  ACTIVITY: {
    path: ':memberId/activity',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.ACTIVITY,
    description: 'Recent activity of a member: sign-ins and changes to their access',
    errors: [ERRORS.nest.validation, ...AUTHENTICATED, ERRORS.member.memberNotFound],
  },
  CHANGE_ROLE: {
    path: ':memberId/role',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.CHANGE_ROLE,
    description: 'Change the role of a member',
    errors: [ERRORS.nest.validation, ...MANAGE_MEMBER],
  },
  SUSPEND: {
    path: ':memberId/suspend',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.SUSPEND,
    description: 'Suspend a member (signs them out of every device)',
    errors: MANAGE_MEMBER,
  },
  REACTIVATE: {
    path: ':memberId/reactivate',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.REACTIVATE,
    description: 'Reactivate a suspended member',
    errors: MANAGE_MEMBER,
  },
  REMOVE: {
    path: ':memberId',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.members.REMOVE,
    description: 'Remove a member and their account',
    errors: MANAGE_MEMBER,
  },
} as const;

export const WORKSPACE_INVITATION_ROUTES = {
  BASE: 'workspace/invitations',
  LIST: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.invitations.LIST,
    description: 'List the pending invitations',
    errors: AUTHENTICATED,
  },
  CREATE: {
    path: '',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.invitations.CREATE,
    description: 'Invite someone by email',
    errors: [
      ERRORS.nest.validation,
      ...AUTHENTICATED,
      ERRORS.member.roleNotManageable,
      ERRORS.member.emailAlreadyMember,
      ERRORS.member.invitationLimitReached,
    ],
  },
  RESEND: {
    path: ':invitationId/resend',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.invitations.RESEND,
    description: 'Send the invitation again with a new link',
    errors: MANAGE_INVITATION,
  },
  REVOKE: {
    path: ':invitationId',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.invitations.REVOKE,
    description: 'Revoke a pending invitation',
    errors: MANAGE_INVITATION,
  },
} as const;

export const INVITATION_ROUTES = {
  BASE: 'invitations',
  PREVIEW: {
    path: 'preview',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.invitations.PREVIEW,
    description: 'Workspace and role behind an invitation link',
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.invalidOrExpiredLink,
      ERRORS.member.emailAlreadyRegistered,
    ],
  },
  ACCEPT: {
    path: 'accept',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.invitations.ACCEPT,
    description: 'Create the account from an invitation and sign in',
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.invalidOrExpiredLink,
      ERRORS.member.emailAlreadyRegistered,
    ],
  },
} as const;
