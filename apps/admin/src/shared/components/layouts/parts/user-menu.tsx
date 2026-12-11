/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Spinner,
  initials
} from '@shared/components/ui';
import { sessionEndReason } from '@shared/hooks/use-session-guard';
import { signOut } from '@shared/helpers/session.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Signed-in platform admin, and the way out. */
export function UserMenu() {
  const { t } = useTranslation();
  const admin = useStore((s) => s.admin);
  const [leaving, setLeaving] = useState(false);

  if (!admin) return null;

  const leave = async () => {
    setLeaving(true);
    sessionEndReason.set('signed-out');
    await signOut();
    showSuccessNotification(t('auth.signedOut'));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label={t('nav.account')}
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initials(admin.name)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="grid gap-0.5 font-normal">
          <span className="truncate text-sm font-semibold">{admin.name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {admin.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={leaving}
          onSelect={(event) => {
            event.preventDefault();
            void leave();
          }}
        >
          {leaving ? <Spinner aria-hidden /> : <LogOut />}
          {t('nav.signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
