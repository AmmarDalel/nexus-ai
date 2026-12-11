/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { TFunction } from 'i18next';
import type { TeamStatus } from '../components/ui/badges';
import { formatElapsed } from './elapsed.helper';
import type { TeamRow } from './team-rows.helper';

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

export const rowStatus = (row: TeamRow): TeamStatus => {
  if (row.kind === 'member') return row.member.status;
  return row.invitation.isExpired ? 'EXPIRED' : 'INVITED';
};

/** "Il y a 2 min", "Jamais connecté", "Invité hier", "Lien expiré". */
export function rowActivity(row: TeamRow, t: TFunction): string {
  if (row.kind === 'member') {
    const { lastLoginAt } = row.member;
    return lastLoginAt
      ? formatElapsed(t, lastLoginAt)
      : t('team.activity.never');
  }
  if (row.invitation.isExpired) return t('team.activity.expired');
  return t('team.activity.invited', {
    when: formatElapsed(t, row.invitation.createdAt, true)
  });
}

/** Name shown for a row: invitees have no name yet, their address stands for it. */
export const rowName = (row: TeamRow) =>
  row.kind === 'member' ? row.member.name : row.invitation.email;

/** Second line: the member's address, or who sent the invitation. */
export function rowDetail(row: TeamRow, t: TFunction): string {
  if (row.kind === 'member') return row.member.email;
  const { invitedByName } = row.invitation;
  return invitedByName
    ? t('team.activity.invitedBy', { name: invitedByName })
    : t('team.status.INVITED');
}

export const rowRole = (row: TeamRow) =>
  row.kind === 'member' ? row.member.role : row.invitation.role;

/** Seed of the avatar color: stable for a person across screens. */
export const rowSeed = (row: TeamRow) =>
  row.kind === 'member' ? row.member.userId : row.invitation.id;
