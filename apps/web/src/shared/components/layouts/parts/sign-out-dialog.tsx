/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type RefObject } from 'react';
import { LogOut } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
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
import { sessionEndReason } from '@shared/hooks/use-session-guard';
import { signOut } from '@shared/helpers/session.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type SignOutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName: string;
  /** Where the focus goes back when the dialog closes (it was opened from a menu that is gone). */
  returnFocusTo?: RefObject<HTMLElement | null>;
};

const footerButtonClass = 'h-10 w-full rounded-xl font-semibold';

/**
 * Asks before ending the session. "Stay signed in" holds the initial focus, so Enter or Escape
 * never signs out by accident. Once confirmed, the dialog stays until the session guard leaves
 * the page.
 */
export function SignOutDialog({
  open,
  onOpenChange,
  workspaceName,
  returnFocusTo
}: SignOutDialogProps) {
  const { t } = useTranslation();
  const [leaving, setLeaving] = useState(false);

  const leave = async () => {
    setLeaving(true);
    sessionEndReason.set('signed-out');
    await signOut();
    showSuccessNotification(t('auth.signedOut'));
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!leaving) onOpenChange(next);
      }}
    >
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          if (!returnFocusTo?.current) return;
          event.preventDefault();
          returnFocusTo.current.focus();
        }}
      >
        <div className="grid justify-items-center gap-2 px-7 pt-7 pb-2 text-center">
          <span
            aria-hidden
            className="mb-2 grid size-12 place-items-center rounded-[14px] bg-destructive/10 text-destructive ring-6 ring-destructive/5"
          >
            <LogOut className="size-[22px]" />
          </span>
          <AlertDialogTitle>{t('signOutDialog.title')}</AlertDialogTitle>
          <AlertDialogDescription>
            <Trans
              i18nKey="signOutDialog.description"
              values={{ workspace: workspaceName }}
              components={{
                b: <b className="font-semibold text-foreground" />
              }}
            />
          </AlertDialogDescription>
        </div>

        <div className="grid grid-cols-2 gap-2.5 px-7 pt-5 pb-6">
          <AlertDialogCancel
            disabled={leaving}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              footerButtonClass
            )}
          >
            {t('signOutDialog.cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={leaving}
            aria-busy={leaving}
            onClick={(event) => {
              // Keep the dialog open while the request runs.
              event.preventDefault();
              void leave();
            }}
            className={cn(
              buttonVariants(),
              footerButtonClass,
              'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30 disabled:opacity-75'
            )}
          >
            {leaving && <Spinner aria-hidden />}
            {leaving ? t('signOutDialog.pending') : t('signOutDialog.confirm')}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
