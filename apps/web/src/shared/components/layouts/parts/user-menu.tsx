/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useRef, useState } from 'react';
import { Building2, ChevronDown, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@shared/components/ui';
import { MemberAvatar } from '@shared/components/member/member-avatar';
import { useStore } from '@shared/store';
import { SignOutDialog } from './sign-out-dialog';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Signed-in member in the top bar: who, with which role, in which workspace, and the way out (confirmed first). */
export function UserMenu() {
  const { t } = useTranslation();
  const session = useStore((s) => s.session);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  if (!session) return null;
  const { user, workspace, role } = session;
  const roleLabel = t(`auth.roles.${role}`);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            ref={trigger}
            type="button"
            aria-label={t('nav.accountMenu', { name: user.name })}
            className="group flex h-[52px] items-center gap-3 rounded-[14px] ps-2 pe-2 text-start transition-colors outline-none hover:bg-card/70 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-card/70"
          >
            <MemberAvatar
              id={user.id}
              name={user.name}
              online
              className="size-[42px] text-sm shadow-[0_4px_10px_-4px_rgb(9_30_26/0.25)] ring-2 ring-card"
            />
            <span className="hidden min-w-0 leading-tight lg:grid">
              <span className="max-w-44 truncate text-sm font-semibold text-foreground">
                {user.name}
              </span>
              <span className="truncate text-[12.5px] text-muted-foreground">
                {roleLabel}
              </span>
            </span>
            <ChevronDown
              aria-hidden
              className="size-4 text-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
            />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="w-64"
          // Opening the sign-out dialog: the focus must stay in it, not go back to the trigger.
          onCloseAutoFocus={(event) => {
            if (confirmingSignOut) event.preventDefault();
          }}
        >
          <DropdownMenuLabel className="flex items-center gap-3 font-normal">
            <MemberAvatar id={user.id} name={user.name} />
            <span className="grid min-w-0 leading-tight">
              <span className="truncate text-sm font-semibold">
                {user.name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
            <Building2 aria-hidden className="size-4 shrink-0" />
            <span className="truncate">
              {workspace.name} · {roleLabel}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setConfirmingSignOut(true)}
          >
            <LogOut />
            {t('nav.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog
        open={confirmingSignOut}
        onOpenChange={setConfirmingSignOut}
        workspaceName={workspace.name}
        returnFocusTo={trigger}
      />
    </>
  );
}
