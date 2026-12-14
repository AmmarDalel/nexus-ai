/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  Spinner,
  buttonVariants,
  cn
} from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type ConfirmShellProps = {
  icon: LucideIcon;
  /** Red look: the action takes an access away. */
  danger: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * Asks before an action on someone's access. The safe choice holds the initial focus, so Enter
 * or Escape never suspends or removes anyone by accident; the dialog stays while the request runs.
 */
export function ConfirmShell({
  icon: Icon,
  danger,
  title,
  description,
  confirmLabel,
  pending,
  onConfirm,
  onClose
}: ConfirmShellProps) {
  const { t } = useTranslation();

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !pending) onClose();
      }}
    >
      <AlertDialogContent>
        <div className="grid justify-items-center gap-2 px-7 pt-7 pb-2 text-center">
          <span
            aria-hidden
            className={cn(
              'mb-2 grid size-12 place-items-center rounded-[14px] ring-6',
              danger
                ? 'bg-destructive/10 text-destructive ring-destructive/5'
                : 'bg-primary/10 text-primary ring-primary/5'
            )}
          >
            <Icon className="size-[22px]" />
          </span>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>{description}</div>
          </AlertDialogDescription>
        </div>

        <div className="grid grid-cols-2 gap-2.5 px-7 pt-5 pb-6">
          <AlertDialogCancel
            disabled={pending}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-10 w-full rounded-xl font-semibold'
            )}
          >
            {t('team.confirm.keep')}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            aria-busy={pending}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
            className={cn(
              buttonVariants(),
              'h-10 w-full rounded-xl font-semibold disabled:opacity-75',
              danger &&
                'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30'
            )}
          >
            {pending && <Spinner aria-hidden />}
            {pending ? t('team.confirm.pending') : confirmLabel}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
