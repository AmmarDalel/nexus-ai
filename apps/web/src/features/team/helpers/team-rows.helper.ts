/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { PendingInvitationItem, WorkspaceMemberItem } from '@nexus/shared';
import { TEAM_PAGE_SIZE } from '../constants';
import type { TeamSearch } from './team-search.helper';

/* -------------------------------------------------------------------------- */
/*                                    Rows                                    */
/* -------------------------------------------------------------------------- */

/** A line of the team list: a member, or someone invited who has not joined yet. */
export type TeamRow =
  | { kind: 'member'; id: string; member: WorkspaceMemberItem }
  | { kind: 'invitation'; id: string; invitation: PendingInvitationItem };

export const memberRow = (member: WorkspaceMemberItem): TeamRow => ({
  kind: 'member',
  id: member.id,
  member
});

export const invitationRow = (invitation: PendingInvitationItem): TeamRow => ({
  kind: 'invitation',
  id: invitation.id,
  invitation
});

/** Key of a row among members and invitations (their ids live in different tables). */
export const rowKey = (row: TeamRow) => `${row.kind}:${row.id}`;

/** Invitations matching the filters. The API returns them all: there are only a few at a time. */
export function filterInvitations(
  invitations: readonly PendingInvitationItem[],
  { q, role, status }: TeamSearch
): PendingInvitationItem[] {
  if (status === 'ACTIVE' || status === 'SUSPENDED') return [];
  const query = q?.toLocaleLowerCase();
  return invitations.filter(
    (i) =>
      (!role || i.role === role) &&
      (!query || i.email.toLocaleLowerCase().includes(query))
  );
}

export type TeamPage = {
  rows: TeamRow[];
  total: number;
  totalPages: number;
  /** 1-based position of the first and last rows shown (0 when empty). */
  from: number;
  to: number;
};

/**
 * One list, cut in pages: the members first, in the order of the API, then the invitations.
 * Members fill the positions [0, memberCount) and are paginated by the API with the same page
 * size, so `members` is exactly their share of the page; the invitations fill the rest.
 */
export function buildTeamPage({
  page,
  members,
  memberCount,
  invitations
}: {
  page: number;
  members: readonly WorkspaceMemberItem[];
  memberCount: number;
  invitations: readonly PendingInvitationItem[];
}): TeamPage {
  const total = memberCount + invitations.length;
  const totalPages = Math.max(1, Math.ceil(total / TEAM_PAGE_SIZE));
  const start = (page - 1) * TEAM_PAGE_SIZE;
  const end = start + TEAM_PAGE_SIZE;

  const invited = invitations.slice(
    Math.max(0, start - memberCount),
    Math.max(0, end - memberCount)
  );
  const rows = [...members.map(memberRow), ...invited.map(invitationRow)];

  return {
    rows,
    total,
    totalPages,
    from: rows.length ? start + 1 : 0,
    to: rows.length ? start + rows.length : 0
  };
}
