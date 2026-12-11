/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { CalendarDays, Clock, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MemberAvatar } from '@shared/components/member/member-avatar';
import { formatDate } from '@shared/helpers/format.helper';
import {
  rowActivity,
  rowDetail,
  rowName,
  rowRole,
  rowSeed,
  rowStatus
} from '../../helpers/team-row-display.helper';
import { rowKey, type TeamRow } from '../../helpers/team-rows.helper';
import type { TeamAccess } from '../../hooks/use-team-access';
import type { TeamActions } from '../../hooks/use-team-actions';
import { RoleBadge, StatusBadge, YouBadge } from '../ui/badges';
import { RowActionsMenu } from './row-actions-menu';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type MembersGridProps = {
  rows: TeamRow[];
  access: TeamAccess;
  actions: TeamActions;
};

export function MembersGrid({ rows, access, actions }: MembersGridProps) {
  const { t } = useTranslation();

  return (
    <ul className="grid gap-3.5 px-[18px] pt-1 pb-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {rows.map((row) => {
        const member = row.kind === 'member' ? row.member : null;
        const name = rowName(row);
        return (
          <li
            key={rowKey(row)}
            className="group/card relative flex flex-col rounded-[12px] border bg-card p-4 transition-[border-color,box-shadow] has-[a:hover]:border-foreground/15 has-[a:hover]:shadow-[0_10px_24px_-18px_rgb(9_50_44/0.35)]"
          >
            <div className="flex items-center gap-3">
              <MemberAvatar
                id={rowSeed(row)}
                name={name}
                tone="tinted"
                className="size-[38px] text-[12.5px]"
              />
              <div className="grid min-w-0 flex-1">
                <span className="flex min-w-0 items-center gap-1.5">
                  {member ? (
                    // Stretched over the card: the whole card opens the member page.
                    <Link
                      to="/team/members/$memberId"
                      params={{ memberId: member.id }}
                      className="truncate text-[14px] font-semibold outline-none after:absolute after:inset-0 after:rounded-[12px] focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                    >
                      {name}
                    </Link>
                  ) : (
                    <span className="truncate text-[14px] font-semibold">
                      <bdi>{name}</bdi>
                    </span>
                  )}
                  {member && access.isSelf(member.userId) && <YouBadge />}
                </span>
                <span className="truncate text-[12.5px] text-muted-foreground">
                  <bdi>{rowDetail(row, t)}</bdi>
                </span>
              </div>
              {/* Above the stretched link, so the menu stays clickable. */}
              <RowActionsMenu
                row={row}
                access={access}
                actions={actions}
                variant="ghost"
                className="relative z-10 opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100"
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-3">
              <RoleBadge role={rowRole(row)} />
              <StatusBadge status={rowStatus(row)} />
            </div>

            <p className="mt-3 flex items-center justify-between gap-3 border-t pt-3 text-[12px] text-muted-foreground [&_svg]:size-[13px] [&_svg]:shrink-0">
              <span className="flex min-w-0 items-center gap-1.5">
                {row.kind === 'member' ? (
                  <>
                    <CalendarDays aria-hidden />
                    <span className="truncate">
                      {t('team.grid.since', {
                        date: formatDate(row.member.joinedAt)
                      })}
                    </span>
                  </>
                ) : (
                  <>
                    <Mail aria-hidden />
                    <span className="truncate">
                      {row.invitation.isExpired
                        ? t('team.activity.expired')
                        : t('team.grid.expires', {
                            date: formatDate(row.invitation.expiresAt)
                          })}
                    </span>
                  </>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <Clock aria-hidden />
                {rowActivity(row, t)}
              </span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
