/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { MouseEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn
} from '@shared/components/ui';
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
import type { TeamSelection } from '../../hooks/use-team-selection';
import { RoleBadge, StatusBadge } from '../ui/badges';
import { MemberIdentity } from '../ui/member-identity';
import { RowActionsMenu } from './row-actions-menu';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type MembersTableProps = {
  rows: TeamRow[];
  access: TeamAccess;
  actions: TeamActions;
  selection: TeamSelection;
  /** Whether a row can be checked (the signed-in member may act on it). */
  selectable: (row: TeamRow) => boolean;
};

/** Clicks on a control of the row (checkbox, menu, link) are theirs, not the row's. */
const fromControl = (event: MouseEvent) =>
  (event.target as HTMLElement).closest(
    'a, button, input, label, [role="menuitem"]'
  ) !== null;

const headClass =
  'h-11 text-[12.5px] font-medium tracking-normal normal-case text-foreground';

export function MembersTable({
  rows,
  access,
  actions,
  selection,
  selectable
}: MembersTableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const checkable = rows.filter(selectable);
  const checkedCount = checkable.filter(selection.isSelected).length;
  const allChecked = checkable.length > 0 && checkedCount === checkable.length;

  return (
    <Table className="min-w-[820px]">
      <caption className="sr-only">{t('team.table.caption')}</caption>
      <TableHeader className="bg-muted/50 [&_tr]:border-0">
        <TableRow className="hover:bg-transparent">
          <TableHead className={cn(headClass, 'w-12 ps-[18px] pe-3.5')}>
            <Checkbox
              aria-label={t('team.selection.all')}
              checked={allChecked}
              indeterminate={checkedCount > 0 && !allChecked}
              disabled={checkable.length === 0}
              onChange={() => selection.set(checkable, !allChecked)}
            />
          </TableHead>
          <TableHead className={cn(headClass, 'ps-0')}>
            {t('team.table.member')}
          </TableHead>
          <TableHead className={headClass}>{t('team.table.role')}</TableHead>
          <TableHead className={headClass}>{t('team.table.status')}</TableHead>
          <TableHead className={headClass}>
            {t('team.table.lastActivity')}
          </TableHead>
          <TableHead className={cn(headClass, 'pe-[18px] text-end')}>
            {t('team.table.actions')}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const member = row.kind === 'member' ? row.member : null;
          const name = rowName(row);
          const checked = selection.isSelected(row);
          return (
            <TableRow
              key={rowKey(row)}
              data-state={checked ? 'selected' : undefined}
              className={cn(
                'h-[62px] border-border/70 data-[state=selected]:bg-primary/[0.05]',
                member && 'cursor-pointer'
              )}
              onClick={(event) => {
                if (!member || fromControl(event)) return;
                void navigate({
                  to: '/team/members/$memberId',
                  params: { memberId: member.id }
                });
              }}
            >
              <TableCell className="ps-[18px] pe-3.5">
                <Checkbox
                  aria-label={t('team.selection.row', { name })}
                  checked={checked}
                  disabled={!selectable(row)}
                  onChange={(event) =>
                    selection.set([row], event.target.checked)
                  }
                />
              </TableCell>
              <TableCell className="ps-0">
                <MemberIdentity
                  seed={rowSeed(row)}
                  name={name}
                  detail={rowDetail(row, t)}
                  isSelf={member ? access.isSelf(member.userId) : false}
                  renderName={
                    member
                      ? (label) => (
                          // The keyboard path to the member page (the row click is a shortcut).
                          <Link
                            to="/team/members/$memberId"
                            params={{ memberId: member.id }}
                            className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            {label}
                          </Link>
                        )
                      : undefined
                  }
                />
              </TableCell>
              <TableCell>
                <RoleBadge role={rowRole(row)} />
              </TableCell>
              <TableCell>
                <StatusBadge status={rowStatus(row)} />
              </TableCell>
              <TableCell className="text-[13.5px] whitespace-nowrap text-muted-foreground">
                {rowActivity(row, t)}
              </TableCell>
              <TableCell className="pe-[18px]">
                <div className="flex justify-end">
                  <RowActionsMenu row={row} access={access} actions={actions} />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
