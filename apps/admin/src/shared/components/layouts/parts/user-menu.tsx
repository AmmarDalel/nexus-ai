/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  AvatarFallback,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  initials
} from '@shared/components/ui';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type UserMenuProps = {
  name: string;
  email: string;
  subtitle?: string;
  children?: ReactNode;
};

export function UserMenu({ name, email, subtitle, children }: UserMenuProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signOut = useStore((s) => s.signOut);

  const onSignOut = async () => {
    await signOut();
    navigate({ to: '/auth' });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-xl p-1 pr-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-primary/20">
        <Avatar className="size-8">
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-[13px] font-semibold">{name}</span>
          {subtitle && (
            <span className="block text-[11.5px] text-muted-foreground">
              {subtitle}
            </span>
          )}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <span className="block text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {children}
        <DropdownMenuItem onSelect={onSignOut} variant="destructive">
          <LogOut /> {t('common.signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
